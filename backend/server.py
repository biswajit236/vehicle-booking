from fastapi import FastAPI, APIRouter, HTTPException, Query
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# ============== MODELS ==============

class Vehicle(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    type: str  # car, bike, van
    brand: str
    price_per_day: float
    seats: int
    transmission: str  # automatic, manual
    fuel_type: str  # petrol, diesel, electric, hybrid
    image_url: str
    description: str
    features: List[str]
    status: str = "available"  # available, booked, maintenance
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class VehicleCreate(BaseModel):
    name: str
    type: str
    brand: str
    price_per_day: float
    seats: int
    transmission: str
    fuel_type: str
    image_url: str
    description: str
    features: List[str]

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    name: str
    password: str
    role: str = "user"  # user, admin
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserCreate(BaseModel):
    email: str
    name: str
    password: str

class UserLogin(BaseModel):
    email: str
    password: str

class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    role: str

class Booking(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    vehicle_id: str
    vehicle_name: str
    vehicle_image: str
    start_date: str
    end_date: str
    total_days: int
    total_price: float
    status: str = "confirmed"  # confirmed, completed, cancelled
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class BookingCreate(BaseModel):
    user_id: str
    vehicle_id: str
    start_date: str
    end_date: str

# ============== VEHICLE ROUTES ==============

@api_router.get("/")
async def root():
    return {"message": "Velocita Vehicle Booking API"}

@api_router.get("/vehicles", response_model=List[Vehicle])
async def get_vehicles(
    type: Optional[str] = Query(None),
    min_price: Optional[float] = Query(None),
    max_price: Optional[float] = Query(None),
    transmission: Optional[str] = Query(None),
    status: Optional[str] = Query(None)
):
    query = {}
    if type:
        query["type"] = type
    if transmission:
        query["transmission"] = transmission
    if status:
        query["status"] = status
    if min_price is not None or max_price is not None:
        query["price_per_day"] = {}
        if min_price is not None:
            query["price_per_day"]["$gte"] = min_price
        if max_price is not None:
            query["price_per_day"]["$lte"] = max_price
        if not query["price_per_day"]:
            del query["price_per_day"]
    
    vehicles = await db.vehicles.find(query, {"_id": 0}).to_list(1000)
    for v in vehicles:
        if isinstance(v.get('created_at'), str):
            v['created_at'] = datetime.fromisoformat(v['created_at'].replace('Z', '+00:00'))
    return vehicles

@api_router.get("/vehicles/{vehicle_id}", response_model=Vehicle)
async def get_vehicle(vehicle_id: str):
    vehicle = await db.vehicles.find_one({"id": vehicle_id}, {"_id": 0})
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    if isinstance(vehicle.get('created_at'), str):
        vehicle['created_at'] = datetime.fromisoformat(vehicle['created_at'].replace('Z', '+00:00'))
    return vehicle

@api_router.post("/vehicles", response_model=Vehicle)
async def create_vehicle(vehicle_data: VehicleCreate):
    vehicle = Vehicle(**vehicle_data.model_dump())
    doc = vehicle.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.vehicles.insert_one(doc)
    return vehicle

@api_router.put("/vehicles/{vehicle_id}", response_model=Vehicle)
async def update_vehicle(vehicle_id: str, vehicle_data: VehicleCreate):
    existing = await db.vehicles.find_one({"id": vehicle_id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    
    update_data = vehicle_data.model_dump()
    await db.vehicles.update_one({"id": vehicle_id}, {"$set": update_data})
    
    updated = await db.vehicles.find_one({"id": vehicle_id}, {"_id": 0})
    if isinstance(updated.get('created_at'), str):
        updated['created_at'] = datetime.fromisoformat(updated['created_at'].replace('Z', '+00:00'))
    return updated

@api_router.delete("/vehicles/{vehicle_id}")
async def delete_vehicle(vehicle_id: str):
    result = await db.vehicles.delete_one({"id": vehicle_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    return {"message": "Vehicle deleted successfully"}

@api_router.patch("/vehicles/{vehicle_id}/status")
async def update_vehicle_status(vehicle_id: str, status: str):
    result = await db.vehicles.update_one({"id": vehicle_id}, {"$set": {"status": status}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    return {"message": "Status updated successfully"}

# ============== USER ROUTES ==============

@api_router.post("/auth/register", response_model=UserResponse)
async def register_user(user_data: UserCreate):
    existing = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user = User(**user_data.model_dump())
    doc = user.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.users.insert_one(doc)
    return UserResponse(id=user.id, email=user.email, name=user.name, role=user.role)

@api_router.post("/auth/login", response_model=UserResponse)
async def login_user(login_data: UserLogin):
    user = await db.users.find_one({"email": login_data.email}, {"_id": 0})
    if not user or user['password'] != login_data.password:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    return UserResponse(id=user['id'], email=user['email'], name=user['name'], role=user['role'])

@api_router.get("/users/{user_id}", response_model=UserResponse)
async def get_user(user_id: str):
    user = await db.users.find_one({"id": user_id}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return UserResponse(id=user['id'], email=user['email'], name=user['name'], role=user['role'])

# ============== BOOKING ROUTES ==============

@api_router.post("/bookings", response_model=Booking)
async def create_booking(booking_data: BookingCreate):
    # Get vehicle info
    vehicle = await db.vehicles.find_one({"id": booking_data.vehicle_id}, {"_id": 0})
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    
    if vehicle['status'] != 'available':
        raise HTTPException(status_code=400, detail="Vehicle is not available")
    
    # Calculate days and price
    start = datetime.fromisoformat(booking_data.start_date)
    end = datetime.fromisoformat(booking_data.end_date)
    total_days = max(1, (end - start).days)
    total_price = total_days * vehicle['price_per_day']
    
    booking = Booking(
        user_id=booking_data.user_id,
        vehicle_id=booking_data.vehicle_id,
        vehicle_name=vehicle['name'],
        vehicle_image=vehicle['image_url'],
        start_date=booking_data.start_date,
        end_date=booking_data.end_date,
        total_days=total_days,
        total_price=total_price
    )
    
    doc = booking.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.bookings.insert_one(doc)
    
    # Update vehicle status
    await db.vehicles.update_one({"id": booking_data.vehicle_id}, {"$set": {"status": "booked"}})
    
    return booking

@api_router.get("/bookings/user/{user_id}", response_model=List[Booking])
async def get_user_bookings(user_id: str):
    bookings = await db.bookings.find({"user_id": user_id}, {"_id": 0}).to_list(1000)
    for b in bookings:
        if isinstance(b.get('created_at'), str):
            b['created_at'] = datetime.fromisoformat(b['created_at'].replace('Z', '+00:00'))
    return bookings

@api_router.get("/bookings", response_model=List[Booking])
async def get_all_bookings():
    bookings = await db.bookings.find({}, {"_id": 0}).to_list(1000)
    for b in bookings:
        if isinstance(b.get('created_at'), str):
            b['created_at'] = datetime.fromisoformat(b['created_at'].replace('Z', '+00:00'))
    return bookings

@api_router.patch("/bookings/{booking_id}/cancel")
async def cancel_booking(booking_id: str):
    booking = await db.bookings.find_one({"id": booking_id}, {"_id": 0})
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    
    await db.bookings.update_one({"id": booking_id}, {"$set": {"status": "cancelled"}})
    await db.vehicles.update_one({"id": booking['vehicle_id']}, {"$set": {"status": "available"}})
    
    return {"message": "Booking cancelled successfully"}

# ============== STATS ROUTES ==============

@api_router.get("/stats")
async def get_stats():
    total_vehicles = await db.vehicles.count_documents({})
    available_vehicles = await db.vehicles.count_documents({"status": "available"})
    total_bookings = await db.bookings.count_documents({})
    active_bookings = await db.bookings.count_documents({"status": "confirmed"})
    total_users = await db.users.count_documents({})
    
    # Calculate revenue
    bookings = await db.bookings.find({"status": {"$in": ["confirmed", "completed"]}}, {"_id": 0, "total_price": 1}).to_list(1000)
    total_revenue = sum(b.get('total_price', 0) for b in bookings)
    
    return {
        "total_vehicles": total_vehicles,
        "available_vehicles": available_vehicles,
        "total_bookings": total_bookings,
        "active_bookings": active_bookings,
        "total_users": total_users,
        "total_revenue": total_revenue
    }

# ============== SEED DATA ==============

@api_router.post("/seed")
async def seed_data():
    # Check if already seeded
    count = await db.vehicles.count_documents({})
    if count > 0:
        return {"message": "Data already seeded"}
    
    vehicles = [
        {
            "id": str(uuid.uuid4()),
            "name": "BMW M4 Competition",
            "type": "car",
            "brand": "BMW",
            "price_per_day": 299,
            "seats": 4,
            "transmission": "automatic",
            "fuel_type": "petrol",
            "image_url": "https://images.unsplash.com/photo-1690747945386-334cf5d5ec56?w=800",
            "description": "The BMW M4 Competition delivers thrilling performance with its twin-turbocharged inline-6 engine, producing 503 horsepower.",
            "features": ["GPS Navigation", "Leather Seats", "Sunroof", "Bluetooth", "Backup Camera"],
            "status": "available",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Mercedes-Benz S-Class",
            "type": "car",
            "brand": "Mercedes",
            "price_per_day": 349,
            "seats": 5,
            "transmission": "automatic",
            "fuel_type": "hybrid",
            "image_url": "https://images.unsplash.com/photo-1676288176820-a5a954d81e6e?w=800",
            "description": "Experience ultimate luxury with the Mercedes S-Class, featuring advanced technology and supreme comfort.",
            "features": ["Massage Seats", "Ambient Lighting", "Air Suspension", "Burmester Audio", "Head-Up Display"],
            "status": "available",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Ducati Monster 937",
            "type": "bike",
            "brand": "Ducati",
            "price_per_day": 149,
            "seats": 2,
            "transmission": "manual",
            "fuel_type": "petrol",
            "image_url": "https://images.pexels.com/photos/7952439/pexels-photo-7952439.jpeg?w=800",
            "description": "The iconic Ducati Monster delivers naked bike excitement with its 937cc engine and aggressive styling.",
            "features": ["ABS", "Traction Control", "Quick Shifter", "TFT Display", "LED Lights"],
            "status": "available",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Mercedes Sprinter Van",
            "type": "van",
            "brand": "Mercedes",
            "price_per_day": 199,
            "seats": 12,
            "transmission": "automatic",
            "fuel_type": "diesel",
            "image_url": "https://images.pexels.com/photos/19871522/pexels-photo-19871522.jpeg?w=800",
            "description": "Spacious Mercedes Sprinter perfect for group travel or cargo transport with premium comfort.",
            "features": ["Climate Control", "Cruise Control", "Parking Sensors", "USB Charging", "Cargo Space"],
            "status": "available",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Porsche 911 Carrera",
            "type": "car",
            "brand": "Porsche",
            "price_per_day": 449,
            "seats": 2,
            "transmission": "automatic",
            "fuel_type": "petrol",
            "image_url": "https://images.unsplash.com/photo-1569781195388-04bfbc91506d?w=800",
            "description": "The legendary Porsche 911 offers timeless design and exhilarating performance on every drive.",
            "features": ["Sport Chrono", "PASM Suspension", "Bose Audio", "Sport Exhaust", "Launch Control"],
            "status": "available",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Kawasaki Ninja ZX-10R",
            "type": "bike",
            "brand": "Kawasaki",
            "price_per_day": 179,
            "seats": 2,
            "transmission": "manual",
            "fuel_type": "petrol",
            "image_url": "https://images.pexels.com/photos/10645534/pexels-photo-10645534.jpeg?w=800",
            "description": "Track-ready superbike with race-derived technology and aggressive aerodynamics.",
            "features": ["KTRC", "KLCM", "KIBS", "Ohlins Suspension", "Titanium Exhaust"],
            "status": "available",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
    ]
    
    await db.vehicles.insert_many(vehicles)
    
    # Create admin user
    admin = {
        "id": str(uuid.uuid4()),
        "email": "admin@velocita.com",
        "name": "Admin",
        "password": "admin123",
        "role": "admin",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.users.insert_one(admin)
    
    return {"message": "Data seeded successfully"}

# Include the router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
