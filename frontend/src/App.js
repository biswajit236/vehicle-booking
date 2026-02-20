import { useEffect, useState, createContext, useContext } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, Link, useNavigate, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { Toaster, toast } from "sonner";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { 
  Car, Bike, Truck, Search, Calendar as CalendarIcon, MapPin, 
  User, LogOut, Menu, X, Star, Fuel, Settings2, Users, 
  ChevronRight, ArrowRight, Shield, Clock, CreditCard,
  LayoutDashboard, PlusCircle, List, BarChart3, ChevronDown
} from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Auth Context
const AuthContext = createContext(null);

const useAuth = () => useContext(AuthContext);

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("velocita_user");
    return saved ? JSON.parse(saved) : null;
  });

  const login = (userData) => {
    setUser(userData);
    localStorage.setItem("velocita_user", JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("velocita_user");
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// Animation variants
const fadeUp = {
  initial: { opacity: 0, y: 40 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] }
};

const stagger = {
  animate: { transition: { staggerChildren: 0.1 } }
};

// Navbar Component
const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <motion.nav 
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-4xl px-4"
    >
      <div className="nav-glass rounded-full px-6 h-16 flex items-center justify-between shadow-lg">
        <Link to="/" className="flex items-center gap-2" data-testid="logo-link">
          <div className="w-8 h-8 rounded-full bg-[#002FA7] flex items-center justify-center">
            <Car className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-xl tracking-tight text-slate-900" style={{ fontFamily: 'Space Grotesk' }}>
            Velocita
          </span>
        </Link>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-8">
          <Link to="/vehicles" className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors" data-testid="nav-vehicles">
            Vehicles
          </Link>
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900" data-testid="user-menu-trigger">
                  <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center">
                    <User className="w-4 h-4" />
                  </div>
                  <span>{user.name}</span>
                  <ChevronDown className="w-4 h-4" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onClick={() => navigate('/dashboard')} data-testid="nav-dashboard">
                  <LayoutDashboard className="w-4 h-4 mr-2" />
                  Dashboard
                </DropdownMenuItem>
                {user.role === 'admin' && (
                  <DropdownMenuItem onClick={() => navigate('/admin')} data-testid="nav-admin">
                    <Settings2 className="w-4 h-4 mr-2" />
                    Admin Panel
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={() => { logout(); navigate('/'); }} data-testid="logout-btn">
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="flex items-center gap-3">
              <Link to="/login" data-testid="nav-login">
                <Button variant="ghost" className="rounded-full">Sign In</Button>
              </Link>
              <Link to="/register" data-testid="nav-register">
                <Button className="rounded-full bg-[#002FA7] hover:bg-[#001f6e]">Get Started</Button>
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button 
          className="md:hidden p-2"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          data-testid="mobile-menu-btn"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="md:hidden absolute top-20 left-4 right-4 bg-white rounded-2xl shadow-xl p-6 space-y-4"
          >
            <Link to="/vehicles" className="block text-lg font-medium" onClick={() => setMobileMenuOpen(false)}>
              Vehicles
            </Link>
            {user ? (
              <>
                <Link to="/dashboard" className="block text-lg font-medium" onClick={() => setMobileMenuOpen(false)}>
                  Dashboard
                </Link>
                {user.role === 'admin' && (
                  <Link to="/admin" className="block text-lg font-medium" onClick={() => setMobileMenuOpen(false)}>
                    Admin Panel
                  </Link>
                )}
                <button onClick={() => { logout(); setMobileMenuOpen(false); navigate('/'); }} className="text-lg font-medium text-red-600">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="block text-lg font-medium" onClick={() => setMobileMenuOpen(false)}>
                  Sign In
                </Link>
                <Link to="/register" className="block text-lg font-medium text-[#002FA7]" onClick={() => setMobileMenuOpen(false)}>
                  Get Started
                </Link>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
};

// Hero Section
const HeroSection = () => {
  const navigate = useNavigate();

  return (
    <section className="relative min-h-screen flex items-center hero-mesh pt-24" data-testid="hero-section">
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-24 grid lg:grid-cols-12 gap-12 items-center">
        <motion.div 
          className="lg:col-span-7 space-y-8"
          initial="initial"
          animate="animate"
          variants={stagger}
        >
          <motion.div variants={fadeUp}>
            <Badge className="mb-4 bg-[#CCFF00] text-black hover:bg-[#b8e600] rounded-full px-4 py-1">
              New Fleet 2026
            </Badge>
          </motion.div>
          
          <motion.h1 
            variants={fadeUp}
            className="text-5xl md:text-7xl font-bold tracking-tighter leading-[0.9] text-slate-900"
            style={{ fontFamily: 'Space Grotesk' }}
          >
            Drive Your
            <br />
            <span className="text-[#002FA7]">Perfect Vehicle</span>
          </motion.h1>
          
          <motion.p 
            variants={fadeUp}
            className="text-lg md:text-xl leading-relaxed text-slate-500 max-w-xl"
          >
            Experience premium vehicle rentals with our curated fleet of cars, bikes, and vans. 
            Swiss precision meets automotive excellence.
          </motion.p>
          
          <motion.div variants={fadeUp} className="flex flex-wrap gap-4">
            <Button 
              onClick={() => navigate('/vehicles')}
              className="btn-primary bg-[#002FA7] hover:bg-[#001f6e] text-white"
              data-testid="hero-browse-btn"
            >
              Browse Vehicles
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
            <Button 
              variant="outline"
              onClick={() => navigate('/register')}
              className="rounded-full px-8 py-4 font-medium border-slate-200 hover:bg-slate-100"
              data-testid="hero-register-btn"
            >
              Create Account
            </Button>
          </motion.div>

          <motion.div variants={fadeUp} className="flex gap-8 pt-8">
            {[
              { icon: Shield, label: "Fully Insured" },
              { icon: Clock, label: "24/7 Support" },
              { icon: CreditCard, label: "Easy Payment" }
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-2 text-slate-600">
                <item.icon className="w-5 h-5 text-[#002FA7]" />
                <span className="text-sm font-medium">{item.label}</span>
              </div>
            ))}
          </motion.div>
        </motion.div>

        <motion.div 
          className="lg:col-span-5"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.3 }}
        >
          <div className="relative">
            <div className="absolute -inset-4 bg-gradient-to-r from-[#002FA7]/20 to-[#CCFF00]/20 rounded-3xl blur-2xl" />
            <img 
              src="https://images.unsplash.com/photo-1569781195388-04bfbc91506d?w=800"
              alt="Luxury Sports Car"
              className="relative rounded-3xl shadow-2xl w-full animate-float"
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
};

// Vehicle Categories
const VehicleCategories = () => {
  const navigate = useNavigate();
  const categories = [
    { type: "car", icon: Car, label: "Cars", count: "12+ Options" },
    { type: "bike", icon: Bike, label: "Bikes", count: "8+ Options" },
    { type: "van", icon: Truck, label: "Vans", count: "6+ Options" }
  ];

  return (
    <section className="py-24 md:py-32 bg-white" data-testid="categories-section">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900 mb-4" style={{ fontFamily: 'Space Grotesk' }}>
            Choose Your Ride
          </h2>
          <p className="text-lg text-slate-500 max-w-2xl mx-auto">
            From sleek sports cars to rugged bikes and spacious vans - find the perfect vehicle for your journey.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8">
          {categories.map((cat, i) => (
            <motion.div
              key={cat.type}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              onClick={() => navigate(`/vehicles?type=${cat.type}`)}
              className="group cursor-pointer"
              data-testid={`category-${cat.type}`}
            >
              <Card className="border-slate-100 hover:border-[#002FA7] transition-all duration-500 hover:shadow-xl overflow-hidden">
                <CardContent className="p-8 text-center">
                  <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-slate-50 flex items-center justify-center group-hover:bg-[#002FA7] transition-colors duration-500">
                    <cat.icon className="w-10 h-10 text-slate-400 group-hover:text-white transition-colors duration-500" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900 mb-2" style={{ fontFamily: 'Space Grotesk' }}>
                    {cat.label}
                  </h3>
                  <p className="text-slate-500">{cat.count}</p>
                  <div className="mt-6 flex items-center justify-center gap-2 text-[#002FA7] font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                    Explore <ChevronRight className="w-4 h-4" />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

// Featured Vehicles
const FeaturedVehicles = () => {
  const [vehicles, setVehicles] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchVehicles = async () => {
      try {
        await axios.post(`${API}/seed`);
        const res = await axios.get(`${API}/vehicles?status=available`);
        setVehicles(res.data.slice(0, 3));
      } catch (e) {
        console.error(e);
      }
    };
    fetchVehicles();
  }, []);

  const typeIcon = {
    car: Car,
    bike: Bike,
    van: Truck
  };

  return (
    <section className="py-24 md:py-32 bg-slate-50" data-testid="featured-section">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex justify-between items-end mb-16"
        >
          <div>
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900 mb-4" style={{ fontFamily: 'Space Grotesk' }}>
              Featured Fleet
            </h2>
            <p className="text-lg text-slate-500">Handpicked premium vehicles for exceptional experiences.</p>
          </div>
          <Link to="/vehicles" className="hidden md:flex items-center gap-2 text-[#002FA7] font-medium hover:gap-3 transition-all" data-testid="view-all-link">
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {vehicles.map((vehicle, i) => {
            const TypeIcon = typeIcon[vehicle.type] || Car;
            return (
              <motion.div
                key={vehicle.id}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                data-testid={`vehicle-card-${i}`}
              >
                <Card className="vehicle-card group cursor-pointer" onClick={() => navigate(`/vehicles/${vehicle.id}`)}>
                  <div className="aspect-[4/3] overflow-hidden">
                    <img 
                      src={vehicle.image_url} 
                      alt={vehicle.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <CardContent className="p-6">
                    <div className="flex items-center gap-2 mb-3">
                      <TypeIcon className="w-4 h-4 text-slate-400" />
                      <span className="text-sm font-medium text-slate-500 uppercase tracking-wider">{vehicle.brand}</span>
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2" style={{ fontFamily: 'Space Grotesk' }}>
                      {vehicle.name}
                    </h3>
                    <div className="flex items-center gap-4 text-sm text-slate-500 mb-4">
                      <span className="flex items-center gap-1">
                        <Users className="w-4 h-4" /> {vehicle.seats}
                      </span>
                      <span className="flex items-center gap-1">
                        <Settings2 className="w-4 h-4" /> {vehicle.transmission}
                      </span>
                      <span className="flex items-center gap-1">
                        <Fuel className="w-4 h-4" /> {vehicle.fuel_type}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                      <div>
                        <span className="text-2xl font-bold text-[#002FA7]">${vehicle.price_per_day}</span>
                        <span className="text-slate-500 text-sm">/day</span>
                      </div>
                      <Button size="sm" className="rounded-full bg-slate-900 hover:bg-slate-800">
                        Book Now
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-12 text-center md:hidden">
          <Link to="/vehicles">
            <Button variant="outline" className="rounded-full">View All Vehicles</Button>
          </Link>
        </div>
      </div>
    </section>
  );
};

// Home Page
const Home = () => {
  return (
    <div>
      <HeroSection />
      <VehicleCategories />
      <FeaturedVehicles />
    </div>
  );
};

// Vehicles List Page
const VehiclesList = () => {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    type: "",
    transmission: "",
    minPrice: "",
    maxPrice: ""
  });
  const navigate = useNavigate();

  useEffect(() => {
    fetchVehicles();
  }, [filters]);

  const fetchVehicles = async () => {
    try {
      const params = new URLSearchParams();
      if (filters.type) params.append("type", filters.type);
      if (filters.transmission) params.append("transmission", filters.transmission);
      if (filters.minPrice) params.append("min_price", filters.minPrice);
      if (filters.maxPrice) params.append("max_price", filters.maxPrice);
      params.append("status", "available");
      
      const res = await axios.get(`${API}/vehicles?${params.toString()}`);
      setVehicles(res.data);
    } catch (e) {
      toast.error("Failed to load vehicles");
    } finally {
      setLoading(false);
    }
  };

  const typeIcon = { car: Car, bike: Bike, van: Truck };

  return (
    <div className="min-h-screen bg-slate-50 pt-32 pb-24" data-testid="vehicles-page">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900 mb-4" style={{ fontFamily: 'Space Grotesk' }}>
            Our Fleet
          </h1>
          <p className="text-lg text-slate-500">Browse our complete collection of premium vehicles.</p>
        </motion.div>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Filters Sidebar */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-1"
          >
            <Card className="filter-sidebar">
              <CardHeader>
                <CardTitle className="text-lg">Filters</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <label className="text-sm font-medium text-slate-700 mb-2 block">Vehicle Type</label>
                  <Select value={filters.type} onValueChange={(v) => setFilters({...filters, type: v})}>
                    <SelectTrigger data-testid="filter-type">
                      <SelectValue placeholder="All Types" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="car">Cars</SelectItem>
                      <SelectItem value="bike">Bikes</SelectItem>
                      <SelectItem value="van">Vans</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700 mb-2 block">Transmission</label>
                  <Select value={filters.transmission} onValueChange={(v) => setFilters({...filters, transmission: v})}>
                    <SelectTrigger data-testid="filter-transmission">
                      <SelectValue placeholder="Any" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="any">Any</SelectItem>
                      <SelectItem value="automatic">Automatic</SelectItem>
                      <SelectItem value="manual">Manual</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700 mb-2 block">Price Range</label>
                  <div className="flex gap-2">
                    <Input 
                      type="number" 
                      placeholder="Min" 
                      value={filters.minPrice}
                      onChange={(e) => setFilters({...filters, minPrice: e.target.value})}
                      className="input-custom"
                      data-testid="filter-min-price"
                    />
                    <Input 
                      type="number" 
                      placeholder="Max" 
                      value={filters.maxPrice}
                      onChange={(e) => setFilters({...filters, maxPrice: e.target.value})}
                      className="input-custom"
                      data-testid="filter-max-price"
                    />
                  </div>
                </div>

                <Button 
                  variant="outline" 
                  className="w-full rounded-xl"
                  onClick={() => setFilters({ type: "", transmission: "", minPrice: "", maxPrice: "" })}
                  data-testid="clear-filters-btn"
                >
                  Clear Filters
                </Button>
              </CardContent>
            </Card>
          </motion.div>

          {/* Vehicle Grid */}
          <div className="lg:col-span-3">
            {loading ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1,2,3].map(i => (
                  <div key={i} className="bg-white rounded-2xl h-80 animate-pulse" />
                ))}
              </div>
            ) : vehicles.length === 0 ? (
              <div className="text-center py-16">
                <Car className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-slate-700 mb-2">No vehicles found</h3>
                <p className="text-slate-500">Try adjusting your filters</p>
              </div>
            ) : (
              <motion.div 
                className="grid md:grid-cols-2 xl:grid-cols-3 gap-6"
                variants={stagger}
                initial="initial"
                animate="animate"
              >
                {vehicles.map((vehicle, i) => {
                  const TypeIcon = typeIcon[vehicle.type] || Car;
                  return (
                    <motion.div key={vehicle.id} variants={fadeUp} data-testid={`vehicle-list-card-${i}`}>
                      <Card 
                        className="vehicle-card cursor-pointer"
                        onClick={() => navigate(`/vehicles/${vehicle.id}`)}
                      >
                        <div className="aspect-[4/3] overflow-hidden">
                          <img src={vehicle.image_url} alt={vehicle.name} className="w-full h-full object-cover" />
                        </div>
                        <CardContent className="p-5">
                          <div className="flex items-center gap-2 mb-2">
                            <TypeIcon className="w-4 h-4 text-slate-400" />
                            <span className="text-xs font-medium text-slate-500 uppercase">{vehicle.brand}</span>
                          </div>
                          <h3 className="text-lg font-bold text-slate-900 mb-3" style={{ fontFamily: 'Space Grotesk' }}>
                            {vehicle.name}
                          </h3>
                          <div className="flex items-center gap-3 text-xs text-slate-500 mb-4">
                            <span><Users className="w-3 h-3 inline mr-1" />{vehicle.seats}</span>
                            <span><Settings2 className="w-3 h-3 inline mr-1" />{vehicle.transmission}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-xl font-bold text-[#002FA7]">${vehicle.price_per_day}<span className="text-sm text-slate-500 font-normal">/day</span></span>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Vehicle Detail Page
const VehicleDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    const fetchVehicle = async () => {
      try {
        const res = await axios.get(`${API}/vehicles/${id}`);
        setVehicle(res.data);
      } catch (e) {
        toast.error("Vehicle not found");
        navigate('/vehicles');
      } finally {
        setLoading(false);
      }
    };
    fetchVehicle();
  }, [id, navigate]);

  const calculateDays = () => {
    if (!startDate || !endDate) return 0;
    const days = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
    return Math.max(1, days);
  };

  const handleBooking = async () => {
    if (!user) {
      toast.error("Please login to book a vehicle");
      navigate('/login');
      return;
    }
    if (!startDate || !endDate) {
      toast.error("Please select dates");
      return;
    }

    setBooking(true);
    try {
      await axios.post(`${API}/bookings`, {
        user_id: user.id,
        vehicle_id: vehicle.id,
        start_date: startDate.toISOString().split('T')[0],
        end_date: endDate.toISOString().split('T')[0]
      });
      toast.success("Booking confirmed!");
      navigate('/dashboard');
    } catch (e) {
      toast.error(e.response?.data?.detail || "Booking failed");
    } finally {
      setBooking(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-[#002FA7] border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!vehicle) return null;

  const days = calculateDays();
  const totalPrice = days * vehicle.price_per_day;

  return (
    <div className="min-h-screen bg-slate-50 pt-32 pb-24" data-testid="vehicle-detail-page">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid lg:grid-cols-12 gap-12"
        >
          {/* Image Section */}
          <div className="lg:col-span-7">
            <div className="relative rounded-3xl overflow-hidden">
              <img 
                src={vehicle.image_url} 
                alt={vehicle.name}
                className="w-full aspect-[4/3] object-cover"
              />
              <Badge className="absolute top-4 left-4 bg-white/90 text-slate-900 backdrop-blur-sm">
                {vehicle.type.charAt(0).toUpperCase() + vehicle.type.slice(1)}
              </Badge>
            </div>

            <div className="mt-8">
              <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2" style={{ fontFamily: 'Space Grotesk' }} data-testid="vehicle-name">
                {vehicle.name}
              </h1>
              <p className="text-lg text-slate-500 mb-6">{vehicle.brand}</p>
              <p className="text-slate-600 leading-relaxed mb-8">{vehicle.description}</p>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                {[
                  { icon: Users, label: "Seats", value: vehicle.seats },
                  { icon: Settings2, label: "Transmission", value: vehicle.transmission },
                  { icon: Fuel, label: "Fuel", value: vehicle.fuel_type },
                  { icon: Star, label: "Rating", value: "4.9" }
                ].map((item, i) => (
                  <Card key={i} className="stat-card text-center">
                    <item.icon className="w-5 h-5 mx-auto mb-2 text-[#002FA7]" />
                    <p className="text-xs text-slate-500 uppercase tracking-wider">{item.label}</p>
                    <p className="text-lg font-bold text-slate-900 capitalize">{item.value}</p>
                  </Card>
                ))}
              </div>

              <h3 className="text-xl font-bold text-slate-900 mb-4" style={{ fontFamily: 'Space Grotesk' }}>Features</h3>
              <div className="flex flex-wrap gap-2">
                {vehicle.features.map((feature, i) => (
                  <Badge key={i} variant="secondary" className="rounded-full px-4 py-1.5">
                    {feature}
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          {/* Booking Section */}
          <div className="lg:col-span-5">
            <Card className="booking-form sticky top-32" data-testid="booking-form">
              <CardHeader>
                <CardTitle className="text-2xl" style={{ fontFamily: 'Space Grotesk' }}>Book This Vehicle</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-bold text-[#002FA7]">${vehicle.price_per_day}</span>
                  <span className="text-slate-500">/day</span>
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700 mb-2 block">Pick-up Date</label>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" className="w-full justify-start rounded-xl h-14" data-testid="pickup-date-btn">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {startDate ? startDate.toLocaleDateString() : "Select date"}
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Select Pick-up Date</DialogTitle>
                      </DialogHeader>
                      <Calendar
                        mode="single"
                        selected={startDate}
                        onSelect={setStartDate}
                        disabled={(date) => date < new Date()}
                        className="rounded-md"
                      />
                    </DialogContent>
                  </Dialog>
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700 mb-2 block">Return Date</label>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" className="w-full justify-start rounded-xl h-14" data-testid="return-date-btn">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {endDate ? endDate.toLocaleDateString() : "Select date"}
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Select Return Date</DialogTitle>
                      </DialogHeader>
                      <Calendar
                        mode="single"
                        selected={endDate}
                        onSelect={setEndDate}
                        disabled={(date) => date < (startDate || new Date())}
                        className="rounded-md"
                      />
                    </DialogContent>
                  </Dialog>
                </div>

                {days > 0 && (
                  <div className="bg-slate-50 rounded-xl p-4 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">${vehicle.price_per_day} x {days} days</span>
                      <span className="font-medium">${totalPrice}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">Service fee</span>
                      <span className="font-medium">$0</span>
                    </div>
                    <div className="border-t border-slate-200 pt-2 flex justify-between">
                      <span className="font-bold">Total</span>
                      <span className="font-bold text-[#002FA7]">${totalPrice}</span>
                    </div>
                  </div>
                )}

                <Button 
                  className="w-full btn-primary bg-[#002FA7] hover:bg-[#001f6e] text-white h-14"
                  onClick={handleBooking}
                  disabled={booking || !startDate || !endDate}
                  data-testid="book-now-btn"
                >
                  {booking ? "Processing..." : "Confirm Booking"}
                </Button>

                <p className="text-xs text-center text-slate-500">
                  Free cancellation up to 24 hours before pick-up
                </p>
              </CardContent>
            </Card>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

// Login Page
const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post(`${API}/auth/login`, { email, password });
      login(res.data);
      toast.success("Welcome back!");
      navigate(res.data.role === 'admin' ? '/admin' : '/dashboard');
    } catch (e) {
      toast.error(e.response?.data?.detail || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-6" data-testid="login-page">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <Card className="booking-form">
          <CardHeader className="text-center">
            <div className="w-12 h-12 rounded-full bg-[#002FA7] flex items-center justify-center mx-auto mb-4">
              <Car className="w-6 h-6 text-white" />
            </div>
            <CardTitle className="text-2xl" style={{ fontFamily: 'Space Grotesk' }}>Welcome Back</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-slate-700 mb-2 block">Email</label>
                <Input 
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="input-custom"
                  required
                  data-testid="login-email"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700 mb-2 block">Password</label>
                <Input 
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="input-custom"
                  required
                  data-testid="login-password"
                />
              </div>
              <Button 
                type="submit" 
                className="w-full btn-primary bg-[#002FA7] hover:bg-[#001f6e] text-white h-14"
                disabled={loading}
                data-testid="login-submit"
              >
                {loading ? "Signing in..." : "Sign In"}
              </Button>
            </form>
            <p className="text-center text-sm text-slate-500 mt-6">
              Don't have an account?{" "}
              <Link to="/register" className="text-[#002FA7] font-medium hover:underline">
                Sign up
              </Link>
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

// Register Page
const Register = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post(`${API}/auth/register`, { name, email, password });
      login(res.data);
      toast.success("Account created successfully!");
      navigate('/dashboard');
    } catch (e) {
      toast.error(e.response?.data?.detail || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-6" data-testid="register-page">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <Card className="booking-form">
          <CardHeader className="text-center">
            <div className="w-12 h-12 rounded-full bg-[#002FA7] flex items-center justify-center mx-auto mb-4">
              <Car className="w-6 h-6 text-white" />
            </div>
            <CardTitle className="text-2xl" style={{ fontFamily: 'Space Grotesk' }}>Create Account</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-slate-700 mb-2 block">Full Name</label>
                <Input 
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  className="input-custom"
                  required
                  data-testid="register-name"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700 mb-2 block">Email</label>
                <Input 
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="input-custom"
                  required
                  data-testid="register-email"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700 mb-2 block">Password</label>
                <Input 
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a password"
                  className="input-custom"
                  required
                  data-testid="register-password"
                />
              </div>
              <Button 
                type="submit" 
                className="w-full btn-primary bg-[#002FA7] hover:bg-[#001f6e] text-white h-14"
                disabled={loading}
                data-testid="register-submit"
              >
                {loading ? "Creating account..." : "Create Account"}
              </Button>
            </form>
            <p className="text-center text-sm text-slate-500 mt-6">
              Already have an account?{" "}
              <Link to="/login" className="text-[#002FA7] font-medium hover:underline">
                Sign in
              </Link>
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

// User Dashboard
const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchBookings();
  }, [user, navigate]);

  const fetchBookings = async () => {
    try {
      const res = await axios.get(`${API}/bookings/user/${user.id}`);
      setBookings(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const cancelBooking = async (bookingId) => {
    try {
      await axios.patch(`${API}/bookings/${bookingId}/cancel`);
      toast.success("Booking cancelled");
      fetchBookings();
    } catch (e) {
      toast.error("Failed to cancel booking");
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-50 pt-32 pb-24" data-testid="dashboard-page">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2" style={{ fontFamily: 'Space Grotesk' }}>
            Welcome, {user.name}
          </h1>
          <p className="text-lg text-slate-500 mb-8">Manage your bookings and account</p>

          <Tabs defaultValue="bookings" className="space-y-6">
            <TabsList className="bg-white rounded-full p-1">
              <TabsTrigger value="bookings" className="rounded-full" data-testid="tab-bookings">My Bookings</TabsTrigger>
              <TabsTrigger value="profile" className="rounded-full" data-testid="tab-profile">Profile</TabsTrigger>
            </TabsList>

            <TabsContent value="bookings">
              {loading ? (
                <div className="grid gap-4">
                  {[1,2].map(i => <div key={i} className="h-32 bg-white rounded-2xl animate-pulse" />)}
                </div>
              ) : bookings.length === 0 ? (
                <Card className="p-12 text-center">
                  <CalendarIcon className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-slate-700 mb-2">No bookings yet</h3>
                  <p className="text-slate-500 mb-6">Start exploring our fleet and book your first vehicle.</p>
                  <Button onClick={() => navigate('/vehicles')} className="rounded-full bg-[#002FA7]">
                    Browse Vehicles
                  </Button>
                </Card>
              ) : (
                <div className="space-y-4">
                  {bookings.map((booking, i) => (
                    <Card key={booking.id} className="p-6" data-testid={`booking-card-${i}`}>
                      <div className="flex gap-6">
                        <img 
                          src={booking.vehicle_image} 
                          alt={booking.vehicle_name}
                          className="w-32 h-24 object-cover rounded-xl"
                        />
                        <div className="flex-1">
                          <div className="flex justify-between items-start">
                            <div>
                              <h3 className="text-lg font-bold text-slate-900" style={{ fontFamily: 'Space Grotesk' }}>
                                {booking.vehicle_name}
                              </h3>
                              <p className="text-sm text-slate-500">
                                {booking.start_date} - {booking.end_date} ({booking.total_days} days)
                              </p>
                            </div>
                            <Badge className={
                              booking.status === 'confirmed' ? 'badge-available' :
                              booking.status === 'cancelled' ? 'badge-maintenance' : 'badge-booked'
                            }>
                              {booking.status}
                            </Badge>
                          </div>
                          <div className="flex justify-between items-center mt-4">
                            <span className="text-xl font-bold text-[#002FA7]">${booking.total_price}</span>
                            {booking.status === 'confirmed' && (
                              <Button 
                                variant="outline" 
                                size="sm"
                                className="rounded-full text-red-600 border-red-200 hover:bg-red-50"
                                onClick={() => cancelBooking(booking.id)}
                                data-testid={`cancel-booking-${i}`}
                              >
                                Cancel Booking
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="profile">
              <Card className="p-8 max-w-md">
                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full bg-[#002FA7] flex items-center justify-center text-white text-2xl font-bold">
                      {user.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-slate-900">{user.name}</h3>
                      <p className="text-slate-500">{user.email}</p>
                    </div>
                  </div>
                  <div className="pt-4 border-t border-slate-100">
                    <p className="text-sm text-slate-500">Member since January 2026</p>
                  </div>
                </div>
              </Card>
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>
    </div>
  );
};

// Admin Panel
const AdminPanel = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("overview");
  const [stats, setStats] = useState(null);
  const [vehicles, setVehicles] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddVehicle, setShowAddVehicle] = useState(false);
  const [newVehicle, setNewVehicle] = useState({
    name: "", type: "car", brand: "", price_per_day: "", seats: "",
    transmission: "automatic", fuel_type: "petrol", image_url: "", 
    description: "", features: ""
  });

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/');
      return;
    }
    fetchData();
  }, [user, navigate]);

  const fetchData = async () => {
    try {
      const [statsRes, vehiclesRes, bookingsRes] = await Promise.all([
        axios.get(`${API}/stats`),
        axios.get(`${API}/vehicles`),
        axios.get(`${API}/bookings`)
      ]);
      setStats(statsRes.data);
      setVehicles(vehiclesRes.data);
      setBookings(bookingsRes.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const addVehicle = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/vehicles`, {
        ...newVehicle,
        price_per_day: parseFloat(newVehicle.price_per_day),
        seats: parseInt(newVehicle.seats),
        features: newVehicle.features.split(',').map(f => f.trim())
      });
      toast.success("Vehicle added successfully");
      setShowAddVehicle(false);
      setNewVehicle({
        name: "", type: "car", brand: "", price_per_day: "", seats: "",
        transmission: "automatic", fuel_type: "petrol", image_url: "", 
        description: "", features: ""
      });
      fetchData();
    } catch (e) {
      toast.error("Failed to add vehicle");
    }
  };

  const deleteVehicle = async (vehicleId) => {
    try {
      await axios.delete(`${API}/vehicles/${vehicleId}`);
      toast.success("Vehicle deleted");
      fetchData();
    } catch (e) {
      toast.error("Failed to delete vehicle");
    }
  };

  const updateVehicleStatus = async (vehicleId, status) => {
    try {
      await axios.patch(`${API}/vehicles/${vehicleId}/status?status=${status}`);
      toast.success("Status updated");
      fetchData();
    } catch (e) {
      toast.error("Failed to update status");
    }
  };

  if (!user || user.role !== 'admin') return null;

  return (
    <div className="min-h-screen bg-slate-50 pt-32 pb-24" data-testid="admin-page">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-slate-900" style={{ fontFamily: 'Space Grotesk' }}>
                Admin Dashboard
              </h1>
              <p className="text-lg text-slate-500">Manage your fleet and bookings</p>
            </div>
            <Button 
              onClick={() => setShowAddVehicle(true)} 
              className="rounded-full bg-[#002FA7]"
              data-testid="add-vehicle-btn"
            >
              <PlusCircle className="w-4 h-4 mr-2" />
              Add Vehicle
            </Button>
          </div>

          {/* Stats Grid */}
          {stats && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {[
                { label: "Total Vehicles", value: stats.total_vehicles, icon: Car },
                { label: "Available", value: stats.available_vehicles, icon: Shield },
                { label: "Total Bookings", value: stats.total_bookings, icon: CalendarIcon },
                { label: "Revenue", value: `$${stats.total_revenue.toLocaleString()}`, icon: CreditCard }
              ].map((stat, i) => (
                <Card key={i} className="stat-card" data-testid={`stat-card-${i}`}>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-[#002FA7]/10 flex items-center justify-center">
                      <stat.icon className="w-6 h-6 text-[#002FA7]" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">{stat.label}</p>
                      <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}

          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="bg-white rounded-full p-1 mb-6">
              <TabsTrigger value="overview" className="rounded-full" data-testid="admin-tab-overview">
                <BarChart3 className="w-4 h-4 mr-2" />Overview
              </TabsTrigger>
              <TabsTrigger value="vehicles" className="rounded-full" data-testid="admin-tab-vehicles">
                <Car className="w-4 h-4 mr-2" />Vehicles
              </TabsTrigger>
              <TabsTrigger value="bookings" className="rounded-full" data-testid="admin-tab-bookings">
                <List className="w-4 h-4 mr-2" />Bookings
              </TabsTrigger>
            </TabsList>

            <TabsContent value="overview">
              <div className="grid md:grid-cols-2 gap-6">
                <Card className="p-6">
                  <h3 className="text-lg font-bold mb-4" style={{ fontFamily: 'Space Grotesk' }}>Recent Bookings</h3>
                  <div className="space-y-4">
                    {bookings.slice(0, 5).map((booking, i) => (
                      <div key={booking.id} className="flex justify-between items-center py-2 border-b border-slate-100 last:border-0">
                        <div>
                          <p className="font-medium text-slate-900">{booking.vehicle_name}</p>
                          <p className="text-sm text-slate-500">{booking.start_date}</p>
                        </div>
                        <Badge className={
                          booking.status === 'confirmed' ? 'badge-available' : 'badge-booked'
                        }>{booking.status}</Badge>
                      </div>
                    ))}
                  </div>
                </Card>
                <Card className="p-6">
                  <h3 className="text-lg font-bold mb-4" style={{ fontFamily: 'Space Grotesk' }}>Fleet Status</h3>
                  <div className="space-y-4">
                    {['available', 'booked', 'maintenance'].map(status => {
                      const count = vehicles.filter(v => v.status === status).length;
                      return (
                        <div key={status} className="flex justify-between items-center">
                          <span className="capitalize text-slate-600">{status}</span>
                          <span className="font-bold text-slate-900">{count}</span>
                        </div>
                      );
                    })}
                  </div>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="vehicles">
              <Card className="overflow-hidden">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Vehicle</th>
                      <th>Type</th>
                      <th>Price/Day</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {vehicles.map((vehicle, i) => (
                      <tr key={vehicle.id} data-testid={`admin-vehicle-row-${i}`}>
                        <td>
                          <div className="flex items-center gap-3">
                            <img src={vehicle.image_url} alt="" className="w-12 h-12 rounded-lg object-cover" />
                            <div>
                              <p className="font-medium text-slate-900">{vehicle.name}</p>
                              <p className="text-xs text-slate-500">{vehicle.brand}</p>
                            </div>
                          </div>
                        </td>
                        <td className="capitalize">{vehicle.type}</td>
                        <td>${vehicle.price_per_day}</td>
                        <td>
                          <Select 
                            value={vehicle.status} 
                            onValueChange={(v) => updateVehicleStatus(vehicle.id, v)}
                          >
                            <SelectTrigger className="w-32">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="available">Available</SelectItem>
                              <SelectItem value="booked">Booked</SelectItem>
                              <SelectItem value="maintenance">Maintenance</SelectItem>
                            </SelectContent>
                          </Select>
                        </td>
                        <td>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            className="text-red-600 hover:bg-red-50"
                            onClick={() => deleteVehicle(vehicle.id)}
                            data-testid={`delete-vehicle-${i}`}
                          >
                            Delete
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Card>
            </TabsContent>

            <TabsContent value="bookings">
              <Card className="overflow-hidden">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Vehicle</th>
                      <th>Dates</th>
                      <th>Duration</th>
                      <th>Total</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((booking, i) => (
                      <tr key={booking.id} data-testid={`admin-booking-row-${i}`}>
                        <td>{booking.vehicle_name}</td>
                        <td>{booking.start_date} - {booking.end_date}</td>
                        <td>{booking.total_days} days</td>
                        <td className="font-medium">${booking.total_price}</td>
                        <td>
                          <Badge className={
                            booking.status === 'confirmed' ? 'badge-available' :
                            booking.status === 'cancelled' ? 'badge-maintenance' : 'badge-booked'
                          }>{booking.status}</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Add Vehicle Dialog */}
          <Dialog open={showAddVehicle} onOpenChange={setShowAddVehicle}>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Add New Vehicle</DialogTitle>
              </DialogHeader>
              <form onSubmit={addVehicle} className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-1 block">Name</label>
                    <Input 
                      value={newVehicle.name}
                      onChange={(e) => setNewVehicle({...newVehicle, name: e.target.value})}
                      required
                      data-testid="new-vehicle-name"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Brand</label>
                    <Input 
                      value={newVehicle.brand}
                      onChange={(e) => setNewVehicle({...newVehicle, brand: e.target.value})}
                      required
                      data-testid="new-vehicle-brand"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-1 block">Type</label>
                    <Select value={newVehicle.type} onValueChange={(v) => setNewVehicle({...newVehicle, type: v})}>
                      <SelectTrigger data-testid="new-vehicle-type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="car">Car</SelectItem>
                        <SelectItem value="bike">Bike</SelectItem>
                        <SelectItem value="van">Van</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Price/Day ($)</label>
                    <Input 
                      type="number"
                      value={newVehicle.price_per_day}
                      onChange={(e) => setNewVehicle({...newVehicle, price_per_day: e.target.value})}
                      required
                      data-testid="new-vehicle-price"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-1 block">Seats</label>
                    <Input 
                      type="number"
                      value={newVehicle.seats}
                      onChange={(e) => setNewVehicle({...newVehicle, seats: e.target.value})}
                      required
                      data-testid="new-vehicle-seats"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Transmission</label>
                    <Select value={newVehicle.transmission} onValueChange={(v) => setNewVehicle({...newVehicle, transmission: v})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="automatic">Automatic</SelectItem>
                        <SelectItem value="manual">Manual</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Image URL</label>
                  <Input 
                    value={newVehicle.image_url}
                    onChange={(e) => setNewVehicle({...newVehicle, image_url: e.target.value})}
                    required
                    data-testid="new-vehicle-image"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Description</label>
                  <Input 
                    value={newVehicle.description}
                    onChange={(e) => setNewVehicle({...newVehicle, description: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Features (comma separated)</label>
                  <Input 
                    value={newVehicle.features}
                    onChange={(e) => setNewVehicle({...newVehicle, features: e.target.value})}
                    placeholder="GPS, Bluetooth, Leather Seats"
                    required
                  />
                </div>
                <Button type="submit" className="w-full bg-[#002FA7]" data-testid="submit-new-vehicle">
                  Add Vehicle
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </motion.div>
      </div>
    </div>
  );
};

// Footer
const Footer = () => (
  <footer className="bg-slate-900 text-white py-16" data-testid="footer">
    <div className="max-w-7xl mx-auto px-6 md:px-12">
      <div className="grid md:grid-cols-4 gap-12">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center">
              <Car className="w-4 h-4 text-slate-900" />
            </div>
            <span className="font-bold text-xl" style={{ fontFamily: 'Space Grotesk' }}>Velocita</span>
          </div>
          <p className="text-slate-400 max-w-sm">
            Premium vehicle rentals with Swiss precision. Experience the freedom of the open road.
          </p>
        </div>
        <div>
          <h4 className="font-bold mb-4">Quick Links</h4>
          <ul className="space-y-2 text-slate-400">
            <li><Link to="/vehicles" className="hover:text-white transition-colors">Vehicles</Link></li>
            <li><Link to="/login" className="hover:text-white transition-colors">Sign In</Link></li>
            <li><Link to="/register" className="hover:text-white transition-colors">Register</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold mb-4">Contact</h4>
          <ul className="space-y-2 text-slate-400">
            <li>hello@velocita.com</li>
            <li>+1 (555) 123-4567</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-800 mt-12 pt-8 text-center text-slate-500 text-sm">
        &copy; 2026 Velocita. All rights reserved.
      </div>
    </div>
  </footer>
);

// Main App
function App() {
  return (
    <AuthProvider>
      <div className="App">
        <Toaster position="top-right" richColors />
        <BrowserRouter>
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/vehicles" element={<VehiclesList />} />
            <Route path="/vehicles/:id" element={<VehicleDetail />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/admin" element={<AdminPanel />} />
          </Routes>
          <Footer />
        </BrowserRouter>
      </div>
    </AuthProvider>
  );
}

export default App;
