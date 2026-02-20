#!/usr/bin/env python3
import requests
import sys
import json
import uuid
from datetime import datetime, timedelta

class VehicleBookingAPITester:
    def __init__(self, base_url="https://html-css-js-build-6.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.test_user = None
        self.admin_user = None
        self.test_vehicle_id = None
        self.test_booking_id = None

    def log_test(self, name, passed, details=""):
        """Log test results"""
        self.tests_run += 1
        if passed:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED")
        else:
            print(f"❌ {name} - FAILED: {details}")

    def run_test(self, name, method, endpoint, expected_status, data=None, description=""):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=10)
            elif method == 'PATCH':
                response = requests.patch(url, json=data, headers=headers, timeout=10)

            passed = response.status_code == expected_status
            if passed:
                self.log_test(f"{name} ({method} {endpoint})", True)
                try:
                    return True, response.json()
                except:
                    return True, {}
            else:
                self.log_test(f"{name} ({method} {endpoint})", False, 
                            f"Expected {expected_status}, got {response.status_code}. Response: {response.text[:200]}")
                return False, {}

        except Exception as e:
            self.log_test(f"{name} ({method} {endpoint})", False, f"Exception: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        return self.run_test("API Root", "GET", "", 200)

    def test_seed_data(self):
        """Test seeding initial data"""
        return self.run_test("Seed Data", "POST", "seed", 200)

    def test_get_vehicles(self):
        """Test getting all vehicles"""
        success, data = self.run_test("Get All Vehicles", "GET", "vehicles", 200)
        if success and len(data) > 0:
            self.test_vehicle_id = data[0]['id']
            print(f"   Found {len(data)} vehicles. Using vehicle ID: {self.test_vehicle_id}")
        return success, data

    def test_get_vehicle_by_id(self):
        """Test getting specific vehicle"""
        if not self.test_vehicle_id:
            self.log_test("Get Vehicle By ID", False, "No vehicle ID available")
            return False, {}
        return self.run_test("Get Vehicle By ID", "GET", f"vehicles/{self.test_vehicle_id}", 200)

    def test_vehicle_filters(self):
        """Test vehicle filtering"""
        tests = [
            ("Filter by Type", "vehicles?type=car"),
            ("Filter by Transmission", "vehicles?transmission=automatic"),
            ("Filter by Price Range", "vehicles?min_price=100&max_price=500"),
            ("Filter by Status", "vehicles?status=available")
        ]
        
        all_passed = True
        for test_name, endpoint in tests:
            success, data = self.run_test(test_name, "GET", endpoint, 200)
            if not success:
                all_passed = False
        return all_passed

    def test_user_registration(self):
        """Test user registration"""
        test_email = f"test_{uuid.uuid4().hex[:8]}@example.com"
        user_data = {
            "name": "Test User",
            "email": test_email,
            "password": "testpassword123"
        }
        
        success, data = self.run_test("User Registration", "POST", "auth/register", 200, user_data)
        if success:
            self.test_user = data
            print(f"   Created user: {data.get('email')} with ID: {data.get('id')}")
        return success, data

    def test_user_login(self):
        """Test user login"""
        if not self.test_user:
            self.log_test("User Login", False, "No test user available")
            return False, {}
            
        login_data = {
            "email": self.test_user['email'],
            "password": "testpassword123"
        }
        
        return self.run_test("User Login", "POST", "auth/login", 200, login_data)

    def test_admin_login(self):
        """Test admin login"""
        admin_data = {
            "email": "admin@velocita.com",
            "password": "admin123"
        }
        
        success, data = self.run_test("Admin Login", "POST", "auth/login", 200, admin_data)
        if success:
            self.admin_user = data
            print(f"   Admin login successful: {data.get('email')}, Role: {data.get('role')}")
        return success, data

    def test_get_user(self):
        """Test getting user by ID"""
        if not self.test_user:
            self.log_test("Get User By ID", False, "No test user available")
            return False, {}
            
        return self.run_test("Get User By ID", "GET", f"users/{self.test_user['id']}", 200)

    def test_create_booking(self):
        """Test creating a booking"""
        if not self.test_user:
            self.log_test("Create Booking", False, "No test user available")
            return False, {}
            
        # Find an available vehicle first
        try:
            response = requests.get(f"{self.base_url}/vehicles?status=available", timeout=10)
            if response.status_code == 200:
                available_vehicles = response.json()
                if available_vehicles:
                    self.test_vehicle_id = available_vehicles[0]['id']
                    print(f"   Using available vehicle ID: {self.test_vehicle_id}")
                else:
                    self.log_test("Create Booking", False, "No available vehicles found")
                    return False, {}
        except Exception as e:
            self.log_test("Create Booking", False, f"Failed to find available vehicle: {e}")
            return False, {}
            
        today = datetime.now()
        tomorrow = today + timedelta(days=1)
        day_after = today + timedelta(days=3)
        
        booking_data = {
            "user_id": self.test_user['id'],
            "vehicle_id": self.test_vehicle_id,
            "start_date": tomorrow.strftime("%Y-%m-%d"),
            "end_date": day_after.strftime("%Y-%m-%d")
        }
        
        success, data = self.run_test("Create Booking", "POST", "bookings", 200, booking_data)
        if success:
            self.test_booking_id = data.get('id')
            print(f"   Created booking ID: {self.test_booking_id}")
        return success, data

    def test_get_user_bookings(self):
        """Test getting user bookings"""
        if not self.test_user:
            self.log_test("Get User Bookings", False, "No test user available")
            return False, {}
            
        return self.run_test("Get User Bookings", "GET", f"bookings/user/{self.test_user['id']}", 200)

    def test_get_all_bookings(self):
        """Test getting all bookings (admin function)"""
        return self.run_test("Get All Bookings", "GET", "bookings", 200)

    def test_cancel_booking(self):
        """Test canceling a booking"""
        if not self.test_booking_id:
            self.log_test("Cancel Booking", False, "No test booking available")
            return False, {}
            
        return self.run_test("Cancel Booking", "PATCH", f"bookings/{self.test_booking_id}/cancel", 200)

    def test_stats_endpoint(self):
        """Test getting stats"""
        success, data = self.run_test("Get Stats", "GET", "stats", 200)
        if success:
            print(f"   Stats: {data.get('total_vehicles')} vehicles, {data.get('total_bookings')} bookings")
        return success, data

    def test_create_vehicle(self):
        """Test creating a new vehicle (admin function)"""
        vehicle_data = {
            "name": "Test Car",
            "type": "car", 
            "brand": "Test Brand",
            "price_per_day": 100.0,
            "seats": 4,
            "transmission": "automatic",
            "fuel_type": "petrol",
            "image_url": "https://example.com/test-car.jpg",
            "description": "A test vehicle",
            "features": ["Test Feature 1", "Test Feature 2"]
        }
        
        success, data = self.run_test("Create Vehicle", "POST", "vehicles", 200, vehicle_data)
        if success:
            created_vehicle_id = data.get('id')
            print(f"   Created vehicle ID: {created_vehicle_id}")
            # Clean up by deleting the test vehicle
            requests.delete(f"{self.base_url}/vehicles/{created_vehicle_id}")
            print(f"   Cleaned up test vehicle")
        return success, data

    def test_update_vehicle_status(self):
        """Test updating vehicle status"""
        if not self.test_vehicle_id:
            self.log_test("Update Vehicle Status", False, "No test vehicle available")
            return False, {}
            
        return self.run_test("Update Vehicle Status", "PATCH", 
                           f"vehicles/{self.test_vehicle_id}/status?status=maintenance", 200)

    def test_invalid_endpoints(self):
        """Test error handling for invalid endpoints"""
        tests = [
            ("Invalid Vehicle ID", "GET", "vehicles/invalid-id", 404, None),
            ("Invalid User ID", "GET", "users/invalid-id", 404, None),
            ("Invalid Booking ID", "PATCH", "bookings/invalid-id/cancel", 404, None),
            ("Duplicate Email Registration", "POST", "auth/register", 400, {
                "name": "Test User",
                "email": self.test_user['email'] if self.test_user else "test@test.com",
                "password": "password"
            }),
            ("Invalid Login", "POST", "auth/login", 401, {
                "email": "invalid@test.com",
                "password": "wrongpassword"
            })
        ]
        
        all_passed = True
        for test_name, method, endpoint, expected_status, data in tests:
            success, _ = self.run_test(test_name, method, endpoint, expected_status, data)
            if not success:
                all_passed = False
        return all_passed

    def run_all_tests(self):
        """Run all tests in sequence"""
        print("🚀 Starting Velocita Vehicle Booking API Tests")
        print("=" * 60)
        
        # Basic API tests
        print("\n📡 Basic API Tests")
        self.test_root_endpoint()
        self.test_seed_data()
        
        # Vehicle tests
        print("\n🚗 Vehicle Management Tests")  
        self.test_get_vehicles()
        self.test_get_vehicle_by_id()
        self.test_vehicle_filters()
        self.test_create_vehicle()
        self.test_update_vehicle_status()
        
        # User tests
        print("\n👤 User Management Tests")
        self.test_user_registration()
        self.test_user_login() 
        self.test_admin_login()
        self.test_get_user()
        
        # Booking tests
        print("\n📅 Booking Management Tests")
        self.test_create_booking()
        self.test_get_user_bookings()
        self.test_get_all_bookings()
        self.test_cancel_booking()
        
        # Stats and admin tests
        print("\n📊 Admin & Stats Tests")
        self.test_stats_endpoint()
        
        # Error handling tests
        print("\n❌ Error Handling Tests")
        self.test_invalid_endpoints()
        
        # Final results
        print("\n" + "=" * 60)
        print(f"🎯 Tests completed: {self.tests_passed}/{self.tests_run} passed")
        print(f"📈 Success rate: {(self.tests_passed/self.tests_run)*100:.1f}%")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return 0
        else:
            print(f"⚠️  {self.tests_run - self.tests_passed} tests failed")
            return 1

def main():
    tester = VehicleBookingAPITester()
    return tester.run_all_tests()

if __name__ == "__main__":
    sys.exit(main())