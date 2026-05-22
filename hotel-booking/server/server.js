const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const app = express();

// Middleware - CORS configuration
app.use(cors({
  origin: ['http://localhost:4200', 'http://localhost:3000'],
  credentials: true
}));
app.use(express.json());
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure uploads directory exists
const uploadsDir = 'uploads/images';
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/images/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'), false);
    }
  }
});

app.use('/uploads', express.static('uploads'));

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'hotel-admin-secret-key-2024';

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/hotel-booking';

// Base URL for image normalization
const BASE_URL = 'http://localhost:3000';

// ==================== SCHEMAS ====================

// Room Schema
const roomSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ['Standard', 'Deluxe', 'Suite', 'Presidential'], required: true },
  price: { type: Number, required: true },
  capacity: { type: Number, required: true },
  size: { type: Number, required: true },
  image: { type: String, required: true },
  images: [{ type: String }],
  description: { type: String, required: true },
  amenities: [{ type: String }],
  rating: { type: Number, default: 4.0 },
  isAvailable: { type: Boolean, default: true }
}, { timestamps: true });

// Booking Schema
const bookingSchema = new mongoose.Schema({
  roomId: { type: Number, required: true },
  roomName: { type: String, required: true },
  guestName: { type: String, required: true },
  guestEmail: { type: String, required: true },
  guestPhone: { type: String, required: true },
  checkIn: { type: Date, required: true },
  checkOut: { type: Date, required: true },
  guests: { type: Number, required: true },
  totalPrice: { type: Number, required: true },
  status: { 
    type: String, 
    enum: ['pending', 'confirmed', 'cancelled', 'completed'], 
    default: 'pending' 
  },
  paymentStatus: { 
    type: String, 
    enum: ['pending', 'completed', 'refunded'], 
    default: 'pending' 
  },
  specialRequests: { type: String }
}, { timestamps: true });

// User Schema
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  phone: { type: String },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

// Stats Schema
const statsSchema = new mongoose.Schema({
  totalBookings: { type: Number, default: 0 },
  totalRevenue: { type: Number, default: 0 },
  totalRooms: { type: Number, default: 0 },
  occupiedRooms: { type: Number, default: 0 }
}, { timestamps: true });

// ==================== MODELS ====================

const Room = mongoose.model('Room', roomSchema);
const Booking = mongoose.model('Booking', bookingSchema);
const User = mongoose.model('User', userSchema);
const Stats = mongoose.model('Stats', statsSchema);

// ==================== SEED FUNCTION ====================

const seedDatabase = async () => {
  try {
    const existingRooms = await Room.countDocuments();
    if (existingRooms > 0) {
      console.log('Database already has rooms');
      return;
    }
    
    const rooms = [
      {
        name: 'Standard Room',
        type: 'Standard',
        price: 99,
        capacity: 2,
        size: 25,
        image: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800',
        images: [
          'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800',
          'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800'
        ],
        description: 'A comfortable standard room with all essential amenities for a pleasant stay.',
        amenities: ['WiFi', 'Air Conditioning', 'TV', 'Mini Bar'],
        rating: 4.2
      },
      {
        name: 'Deluxe Room',
        type: 'Deluxe',
        price: 149,
        capacity: 2,
        size: 35,
        image: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800',
        images: [
          'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800',
          'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800'
        ],
        description: 'Elevated comfort with extra space and premium amenities.',
        amenities: ['WiFi', 'Air Conditioning', 'TV', 'Mini Bar', 'Ocean View', 'Room Service'],
        rating: 4.5
      },
      {
        name: 'Family Suite',
        type: 'Suite',
        price: 199,
        capacity: 4,
        size: 55,
        image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800',
        images: [
          'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800',
          'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800'
        ],
        description: 'Spacious suite perfect for families with separate living area.',
        amenities: ['WiFi', 'Air Conditioning', 'TV', 'Mini Bar', 'Ocean View', 'Balcony', 'Spa Access'],
        rating: 4.7
      },
      {
        name: 'Executive Suite',
        type: 'Suite',
        price: 299,
        capacity: 2,
        size: 65,
        image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800',
        images: [
          'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800',
          'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800'
        ],
        description: 'The ultimate in luxury accommodation with private balcony.',
        amenities: ['WiFi', 'Air Conditioning', 'TV', 'Mini Bar', 'Ocean View', 'Balcony', 'Spa Access', 'Private Pool', 'King Bed'],
        rating: 4.9
      },
      {
        name: 'Presidential Suite',
        type: 'Presidential',
        price: 499,
        capacity: 6,
        size: 120,
        image: 'https://images.unsplash.com/photo-1897089878714-4a638336e613?w=800',
        images: [
          'https://images.unsplash.com/photo-1897089878714-4a638336e613?w=800',
          'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800'
        ],
        description: 'The pinnacle of luxury living with panoramic views and butler service.',
        amenities: ['WiFi', 'Air Conditioning', 'TV', 'Mini Bar', 'Ocean View', 'Balcony', 'Spa Access', 'Private Pool', 'King Bed', 'Room Service'],
        rating: 5.0
      }
    ];
    
    await Room.insertMany(rooms);
    
    // Initialize stats
    await Stats.create({
      totalRooms: rooms.length,
      totalBookings: 0,
      totalRevenue: 0,
      occupiedRooms: 0
    });
    
    // Create default admin user
    const existingAdmin = await User.findOne({ role: 'admin' });
    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await User.create({
        name: 'Admin',
        email: 'admin@hotel.com',
        password: hashedPassword,
        role: 'admin',
        isActive: true
      });
      console.log('Default admin user created: admin@hotel.com / admin123');
    }
    
    console.log('Database seeded successfully with', rooms.length, 'rooms');
  } catch (error) {
    console.error('Seed error:', error.message);
  }
};

// ==================== MONGODB CONNECTION ====================

// MongoDB Connection with retry logic
const connectDB = async () => {
  try {
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });
    console.log('✓ MongoDB Connected');
    
    // Seed initial data after successful connection
    await seedDatabase();
  } catch (err) {
    console.error('MongoDB Connection Error:', err.message);
    console.log('Retrying MongoDB connection in 5 seconds...');
    setTimeout(connectDB, 5000);
  }
};

// Handle MongoDB connection events
mongoose.connection.on('disconnected', () => {
  console.log('MongoDB disconnected. Attempting to reconnect...');
  connectDB();
});

mongoose.connection.on('error', (err) => {
  console.error('MongoDB Error:', err.message);
});

// Start the server
connectDB();

// ==================== MIDDLEWARE ====================

// Admin Authentication Middleware
const adminAuth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'No token, authorization denied' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    
    if (decoded.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admin only.' });
    }

    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Token is not valid' });
  }
};

// ==================== ROUTES ====================

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

// ==================== ADMIN AUTH ROUTES ====================

// Admin Login
app.post('/api/admin/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check for admin user
    let admin = await User.findOne({ email, role: 'admin' });
    
    // If no admin exists, create default admin
    if (!admin) {
      const hashedPassword = await bcrypt.hash(password || 'admin123', 10);
      admin = new User({
        name: 'Admin',
        email: email || 'admin@hotel.com',
        password: hashedPassword,
        role: 'admin',
        isActive: true
      });
      await admin.save();
    } else {
      // Verify password
      const isMatch = await bcrypt.compare(password || 'admin123', admin.password);
      if (!isMatch) {
        return res.status(400).json({ message: 'Invalid credentials' });
      }
    }

    // Generate JWT
    const token = jwt.sign(
      { id: admin._id, email: admin.email, role: admin.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== ROOM ROUTES ====================

const normalizeImageUrl = (img) => {
  const placeholder = '/assets/images/placeholder-room.svg';
  if (!img) return placeholder;

  const trimmed = img.trim();
  if (!trimmed) return placeholder;

  // If it's an absolute URL, return as-is (for external services like Unsplash)
  if (trimmed.startsWith('http')) {
    return trimmed;
  }

  // Relative paths should resolve to local file
  const normalized = trimmed.startsWith('/') ? trimmed : '/' + trimmed;
  const fsPath = path.join(__dirname, normalized);

  if (fs.existsSync(fsPath)) {
    return `${BASE_URL}${normalized}`;
  }

  return placeholder;
};

// Get all rooms (public)
app.get('/api/rooms', async (req, res) => {
  try {
    const rooms = await Room.find().sort({ createdAt: -1 });
    const normalized = rooms.map((room) => {
      const image = normalizeImageUrl(room.image);
      const images = (room.images && room.images.length > 0)
        ? room.images.map(normalizeImageUrl)
        : [image];
      return { ...room.toObject(), image, images };
    });
    res.json(normalized);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single room
app.get('/api/rooms/:id', async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) return res.status(404).json({ message: 'Room not found' });

    const image = normalizeImageUrl(room.image);
    const images = (room.images && room.images.length > 0)
      ? room.images.map(normalizeImageUrl)
      : [image];

    res.json({ ...room.toObject(), image, images });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create room with image upload or URL (admin only)
app.post('/api/rooms', adminAuth, upload.single('image'), async (req, res) => {
  try {
    let imagePath = '/assets/images/placeholder-room.svg';
    
    if (req.file) {
      imagePath = `/uploads/images/${req.file.filename}`;
    } else if (req.body.image) {
      imagePath = req.body.image;
    }
    
    const roomData = {
      ...req.body,
      image: imagePath,
      amenities: req.body['amenities[]'] ? req.body['amenities[]'] : []
    };
    
    const room = new Room(roomData);
    await room.save();
    res.status(201).json(room);
  } catch (error) {
    console.error('Create room error:', error);
    res.status(400).json({ error: error.message });
  }
});

// Update room with optional image upload or URL (admin only)
app.put('/api/rooms/:id', adminAuth, upload.single('image'), async (req, res) => {
  try {
    let imagePath = req.body.image;
    
    if (req.file) {
      imagePath = `/uploads/images/${req.file.filename}`;
    }
    
    const updateData = {
      ...req.body,
      image: imagePath,
      amenities: req.body['amenities[]'] ? req.body['amenities[]'] : []
    };
    
    const room = await Room.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true });
    if (!room) return res.status(404).json({ message: 'Room not found' });
    res.json(room);
  } catch (error) {
    console.error('Update room error:', error);
    res.status(400).json({ error: error.message });
  }
});

// Delete room (admin only)
app.delete('/api/rooms/:id', adminAuth, async (req, res) => {
  try {
    const room = await Room.findByIdAndDelete(req.params.id);
    if (!room) return res.status(404).json({ message: 'Room not found' });
    res.json({ message: 'Room deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== BOOKING ROUTES ====================

// Get all bookings (admin only)
app.get('/api/bookings', adminAuth, async (req, res) => {
  try {
    const bookings = await Booking.find().sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single booking
app.get('/api/bookings/:id', async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    res.json(booking);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get bookings by user email
app.get('/api/bookings/user/:email', async (req, res) => {
  try {
    const bookings = await Booking.find({ guestEmail: req.params.email }).sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create booking (public)
app.post('/api/bookings', async (req, res) => {
  try {
    const { roomId, roomName, guestPhone, checkIn, checkOut, guests, totalPrice, guestEmail, guestName, specialRequests } = req.body;
    
    // Validate required fields
    if (!roomId || !roomName || !guestPhone || !checkIn || !checkOut || guests === undefined || !totalPrice || !guestName || !guestEmail) {
      return res.status(400).json({ 
        error: 'Missing required fields',
        required: ['roomId', 'roomName', 'guestName', 'guestEmail', 'guestPhone', 'checkIn', 'checkOut', 'guests', 'totalPrice']
      });
    }

    // Validate dates
    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    
    if (isNaN(checkInDate.getTime())) {
      return res.status(400).json({ error: 'Invalid check-in date format' });
    }
    if (isNaN(checkOutDate.getTime())) {
      return res.status(400).json({ error: 'Invalid check-out date format' });
    }
    if (checkOutDate <= checkInDate) {
      return res.status(400).json({ error: 'Check-out date must be after check-in date' });
    }

    // Create booking with properly formatted dates
    const booking = new Booking({
      roomId,
      roomName,
      guestPhone,
      checkIn: checkInDate,
      checkOut: checkOutDate,
      guests: parseInt(guests),
      totalPrice: parseFloat(totalPrice),
      guestEmail: guestEmail || '',
      guestName: guestName || '',
      specialRequests: specialRequests || '',
      status: 'pending',
      paymentStatus: 'pending'
    });

    await booking.save();
    
    // Update stats
    await Stats.findOneAndUpdate({}, {
      $inc: { totalBookings: 1, totalRevenue: booking.totalPrice }
    }, { upsert: true });
    
    res.status(201).json(booking);
  } catch (error) {
    console.error('Booking creation error:', error);
    res.status(400).json({ 
      error: error.message || 'Failed to create booking',
      details: error.errors ? Object.keys(error.errors).map(key => `${key}: ${error.errors[key].message}`) : []
    });
  }
});

// Update booking status (admin only)
app.patch('/api/bookings/:id/status', adminAuth, async (req, res) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findByIdAndUpdate(
      req.params.id, 
      { status }, 
      { new: true }
    );
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    res.json(booking);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Update booking status (public - for users to update their own bookings)
app.patch('/api/bookings/:id/status/user', async (req, res) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findByIdAndUpdate(
      req.params.id, 
      { status }, 
      { new: true }
    );
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    res.json(booking);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Update payment status (admin only)
app.patch('/api/bookings/:id/payment', adminAuth, async (req, res) => {
  try {
    const { paymentStatus } = req.body;
    const booking = await Booking.findByIdAndUpdate(
      req.params.id, 
      { paymentStatus }, 
      { new: true }
    );
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    res.json(booking);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Update payment status (public - for users to process payments)
app.patch('/api/bookings/:id/payment/user', async (req, res) => {
  try {
    const { paymentStatus } = req.body;
    const booking = await Booking.findByIdAndUpdate(
      req.params.id, 
      { paymentStatus }, 
      { new: true }
    );
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    res.json(booking);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Delete booking (admin only)
app.delete('/api/bookings/:id', adminAuth, async (req, res) => {
  try {
    const booking = await Booking.findByIdAndDelete(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    res.json({ message: 'Booking deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== USER AUTH ROUTES ====================

// User Registration
app.post('/api/auth/register', async (req, res) => {
  try {
    const { firstName, lastName, email, phone, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user
    const user = new User({
      name: `${firstName} ${lastName}`,
      email,
      phone,
      password: hashedPassword,
      role: 'user',
      isActive: true,
      createdAt: new Date()
    });

    await user.save();
    console.log('User registered in MongoDB:', email);

    // Generate JWT
    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'Registration successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Registration error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// User Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email, role: 'user' });
    if (!user) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(400).json({ message: 'Your account has been deactivated' });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    // Generate JWT
    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== STATS ROUTES ====================

// Get dashboard stats (admin only)
app.get('/api/admin/stats', adminAuth, async (req, res) => {
  try {
    let stats = await Stats.findOne();
    if (!stats) {
      stats = new Stats();
      await stats.save();
    }
    
    // Calculate real-time stats
    const totalRooms = await Room.countDocuments();
    const activeBookings = await Booking.countDocuments({ 
      status: { $in: ['pending', 'confirmed'] } 
    });
    const confirmedBookings = await Booking.find({ status: 'confirmed' });
    const monthlyRevenue = confirmedBookings.reduce((sum, b) => sum + b.totalPrice, 0);
    
    const dashboardData = {
      totalRooms,
      activeBookings,
      totalBookings: stats.totalBookings,
      totalRevenue: stats.totalRevenue,
      monthlyRevenue,
      pendingBookings: await Booking.countDocuments({ status: 'pending' }),
      completedBookings: await Booking.countDocuments({ status: 'completed' }),
      cancelledBookings: await Booking.countDocuments({ status: 'cancelled' }),
      confirmedBookings: await Booking.countDocuments({ status: 'confirmed' })
    };
    
    res.json(dashboardData);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== USER ROUTES ====================

// Get all users (admin only)
app.get('/api/users', adminAuth, async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update user status (admin only)
app.patch('/api/users/:id/status', adminAuth, async (req, res) => {
  try {
    const { isActive } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id, 
      { isActive }, 
      { new: true }
    );
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// ==================== SEED API ROUTE ====================

// Seed initial rooms if empty (manual trigger)
app.post('/api/seed', async (req, res) => {
  try {
    const existingRooms = await Room.countDocuments();
    if (existingRooms > 0) {
      return res.json({ message: 'Database already has rooms' });
    }
    
    const rooms = [
      {
        name: 'Standard Room',
        type: 'Standard',
        price: 99,
        capacity: 2,
        size: 25,
        image: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800',
        images: [
          'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800',
          'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800'
        ],
        description: 'A comfortable standard room with all essential amenities for a pleasant stay.',
        amenities: ['WiFi', 'Air Conditioning', 'TV', 'Mini Bar'],
        rating: 4.2
      },
      {
        name: 'Deluxe Room',
        type: 'Deluxe',
        price: 149,
        capacity: 2,
        size: 35,
        image: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800',
        images: [
          'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800',
          'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800'
        ],
        description: 'Elevated comfort with extra space and premium amenities.',
        amenities: ['WiFi', 'Air Conditioning', 'TV', 'Mini Bar', 'Ocean View', 'Room Service'],
        rating: 4.5
      },
      {
        name: 'Family Suite',
        type: 'Suite',
        price: 199,
        capacity: 4,
        size: 55,
        image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800',
        images: [
          'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800',
          'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800'
        ],
        description: 'Spacious suite perfect for families with separate living area.',
        amenities: ['WiFi', 'Air Conditioning', 'TV', 'Mini Bar', 'Ocean View', 'Balcony', 'Spa Access'],
        rating: 4.7
      },
      {
        name: 'Executive Suite',
        type: 'Suite',
        price: 299,
        capacity: 2,
        size: 65,
        image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800',
        images: [
          'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800',
          'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800'
        ],
        description: 'The ultimate in luxury accommodation with private balcony.',
        amenities: ['WiFi', 'Air Conditioning', 'TV', 'Mini Bar', 'Ocean View', 'Balcony', 'Spa Access', 'Private Pool', 'King Bed'],
        rating: 4.9
      },
      {
        name: 'Presidential Suite',
        type: 'Presidential',
        price: 499,
        capacity: 6,
        size: 120,
        image: 'https://images.unsplash.com/photo-1897089878714-4a638336e613?w=800',
        images: [
          'https://images.unsplash.com/photo-1897089878714-4a638336e613?w=800',
          'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800'
        ],
        description: 'The pinnacle of luxury living with panoramic views and butler service.',
        amenities: ['WiFi', 'Air Conditioning', 'TV', 'Mini Bar', 'Ocean View', 'Balcony', 'Spa Access', 'Private Pool', 'King Bed', 'Room Service'],
        rating: 5.0
      }
    ];
    
    await Room.insertMany(rooms);
    
    // Initialize stats
    await Stats.create({
      totalRooms: rooms.length,
      totalBookings: 0,
      totalRevenue: 0,
      occupiedRooms: 0
    });
    
    res.json({ message: 'Database seeded successfully', rooms: rooms.length });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== SERVER ====================

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`✓ Server running on port ${PORT}`);
  console.log(`  API: http://localhost:${PORT}/api`);
});

