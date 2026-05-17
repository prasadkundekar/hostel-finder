import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import connectDB, { mongoServer } from './config/db.js';
import errorHandler from './middleware/errorHandler.js';
import authRoutes from './routes/authRoutes.js';
import hostelRoutes from './routes/hostelRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';
import favoriteRoutes from './routes/favoriteRoutes.js';
import userRoutes from './routes/userRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';

dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();

// Connect to database
const connection = await connectDB();

// Auto-seed when using in-memory database (no persistent data)
if (mongoServer) {
  console.log('🌱 Auto-seeding in-memory database...');
  const { default: User } = await import('./models/User.js');
  const { default: Hostel } = await import('./models/Hostel.js');
  const { default: Review } = await import('./models/Review.js');
  const { default: Booking } = await import('./models/Booking.js');

  // Create users
  const users = await User.create([
    { name: 'Admin User', email: 'admin@hostelfinder.com', password: 'admin123', role: 'admin', phone: '9876543210' },
    { name: 'Rahul Sharma', email: 'rahul@test.com', password: 'test123', role: 'student', phone: '9876543211' },
    { name: 'Priya Patel', email: 'priya@test.com', password: 'test123', role: 'student', phone: '9876543212' },
    { name: 'Amit Kumar', email: 'amit@test.com', password: 'test123', role: 'owner', phone: '9876543213' },
    { name: 'Sneha Gupta', email: 'sneha@test.com', password: 'test123', role: 'student', phone: '9876543214' },
    { name: 'Vikram Singh', email: 'vikram@test.com', password: 'test123', role: 'owner', phone: '9876543215' },
  ]);

  const owner1 = users[3]._id;
  const owner2 = users[5]._id;

  const hostels = await Hostel.create([
    {
      name: 'Sunrise Student Living',
      description: 'Premium student accommodation with modern amenities, spacious rooms, and a vibrant community atmosphere. Located near major universities with excellent connectivity. Features include 24/7 security, high-speed WiFi, and nutritious meals prepared by experienced chefs.',
      type: 'coed', owner: owner1,
      address: { street: '45 MG Road, Shivajinagar', city: 'Pune', state: 'Maharashtra', pincode: '411001', coordinates: { lat: 18.5204, lng: 73.8567 } },
      images: ['https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800', 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800', 'https://images.unsplash.com/photo-1590490360182-c33d955e1742?w=800'],
      amenities: ['wifi', 'ac', 'food', 'laundry', 'gym', 'cctv', 'power_backup', 'hot_water', 'study_room'],
      roomTypes: [
        { type: 'single', price: 12000, capacity: 1, available: 5 },
        { type: 'double', price: 8000, capacity: 2, available: 10 },
        { type: 'triple', price: 6000, capacity: 3, available: 8 },
      ],
      rules: ['No smoking inside premises', 'No alcohol on premises', 'Gate closes at 10:00 PM', 'Visitors allowed till 7:00 PM only'],
      nearbyColleges: [{ name: 'MIT Pune', distance: '2 km' }, { name: 'Symbiosis Institute', distance: '3.5 km' }],
      totalBeds: 50, occupiedBeds: 35, isVerified: true, isFeatured: true, status: 'active',
      contactPhone: '9876543213', contactEmail: 'sunrise@hostelhub.com',
    },
    {
      name: 'Urban Nest Hostel',
      description: 'A cozy and affordable hostel for boys with all essential amenities. Perfect for students looking for a home away from home with great food and study environment. Our dedicated staff ensures a comfortable stay throughout your academic journey.',
      type: 'boys', owner: owner2,
      address: { street: '12 Koregaon Park', city: 'Pune', state: 'Maharashtra', pincode: '411036', coordinates: { lat: 18.5362, lng: 73.8936 } },
      images: ['https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=800', 'https://images.unsplash.com/photo-1564078516393-cf04bd966897?w=800'],
      amenities: ['wifi', 'food', 'laundry', 'cctv', 'power_backup', 'water_purifier', 'hot_water'],
      roomTypes: [
        { type: 'double', price: 7000, capacity: 2, available: 15 },
        { type: 'triple', price: 5500, capacity: 3, available: 10 },
        { type: 'dormitory', price: 4000, capacity: 6, available: 20 },
      ],
      rules: ['No smoking', 'No alcohol', 'Maintain cleanliness'],
      nearbyColleges: [{ name: 'COEP Technological University', distance: '1.5 km' }, { name: 'Ferguson College', distance: '2 km' }],
      totalBeds: 80, occupiedBeds: 55, isVerified: true, isFeatured: true, status: 'active',
      contactPhone: '9876543215', contactEmail: 'urbannest@hostelhub.com',
    },
    {
      name: 'Bloom Girls Hostel',
      description: 'Safe, secure, and luxurious accommodation exclusively for girls. Features modern interiors, nutritious meals, and 24/7 security with CCTV surveillance for complete peace of mind. Dedicated female warden available round the clock.',
      type: 'girls', owner: owner1,
      address: { street: '78 Baner Road', city: 'Pune', state: 'Maharashtra', pincode: '411045', coordinates: { lat: 18.5590, lng: 73.7868 } },
      images: ['https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800', 'https://images.unsplash.com/photo-1631049421450-348ccd7f8949?w=800'],
      amenities: ['wifi', 'ac', 'food', 'laundry', 'cctv', 'power_backup', 'hot_water', 'attached_bathroom', 'water_purifier'],
      roomTypes: [
        { type: 'single', price: 14000, capacity: 1, available: 3 },
        { type: 'double', price: 9000, capacity: 2, available: 12 },
      ],
      rules: ['No male visitors allowed', 'Gate closes at 9:00 PM', 'No loud music after 10:00 PM'],
      nearbyColleges: [{ name: 'Savitribai Phule Pune University', distance: '3 km' }],
      totalBeds: 30, occupiedBeds: 22, isVerified: true, isFeatured: true, status: 'active',
      contactPhone: '9876543213', contactEmail: 'bloom@hostelhub.com',
    },
    {
      name: 'Metro Hub Living',
      description: 'Centrally located premium hostel with excellent metro and bus connectivity. Offers world-class amenities including a fully-equipped gym, extensive library, recreational facilities, and coworking spaces for the modern student.',
      type: 'coed', owner: owner2,
      address: { street: '23 FC Road', city: 'Pune', state: 'Maharashtra', pincode: '411004', coordinates: { lat: 18.5281, lng: 73.8418 } },
      images: ['https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800', 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800'],
      amenities: ['wifi', 'ac', 'food', 'gym', 'library', 'cctv', 'power_backup', 'parking', 'tv', 'study_room'],
      roomTypes: [
        { type: 'single', price: 15000, capacity: 1, available: 4 },
        { type: 'double', price: 10000, capacity: 2, available: 8 },
        { type: 'triple', price: 7500, capacity: 3, available: 6 },
      ],
      rules: ['Valid ID required for entry', 'No pets allowed', 'Quiet hours: 10 PM - 7 AM'],
      nearbyColleges: [{ name: 'BMCC', distance: '0.5 km' }, { name: 'SP College', distance: '1 km' }],
      totalBeds: 40, occupiedBeds: 28, isVerified: true, isFeatured: true, status: 'active',
      contactPhone: '9876543215', contactEmail: 'metrohub@hostelhub.com',
    },
    {
      name: 'Green Valley Hostel',
      description: 'Eco-friendly hostel surrounded by lush greenery. Perfect for students who love nature while staying close to the city. Organic food, solar power, and a serene study environment make this hostel truly unique.',
      type: 'boys', owner: owner1,
      address: { street: '56 Hinjewadi Phase 2', city: 'Pune', state: 'Maharashtra', pincode: '411057', coordinates: { lat: 18.5912, lng: 73.7388 } },
      images: ['https://images.unsplash.com/photo-1586105251261-72a756497a11?w=800'],
      amenities: ['wifi', 'food', 'parking', 'cctv', 'power_backup', 'water_purifier', 'study_room'],
      roomTypes: [
        { type: 'double', price: 6500, capacity: 2, available: 12 },
        { type: 'triple', price: 5000, capacity: 3, available: 15 },
        { type: 'dormitory', price: 3500, capacity: 6, available: 20 },
      ],
      rules: ['Eco-friendly practices mandatory', 'No single-use plastic', 'Help maintain garden areas'],
      nearbyColleges: [{ name: 'PICT', distance: '4 km' }],
      totalBeds: 100, occupiedBeds: 65, isVerified: true, isFeatured: false, status: 'active',
      contactPhone: '9876543213', contactEmail: 'greenvalley@hostelhub.com',
    },
    {
      name: 'Skyline Premium PG',
      description: 'Ultra-premium paying guest accommodation with rooftop lounge, gaming zone, and coworking space. The ultimate student living experience with concierge services, weekly housekeeping, and gourmet dining options.',
      type: 'coed', owner: owner2,
      address: { street: '89 Viman Nagar', city: 'Pune', state: 'Maharashtra', pincode: '411014', coordinates: { lat: 18.5679, lng: 73.9143 } },
      images: ['https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800', 'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=800'],
      amenities: ['wifi', 'ac', 'food', 'laundry', 'gym', 'cctv', 'power_backup', 'hot_water', 'tv', 'refrigerator', 'attached_bathroom', 'study_room', 'parking'],
      roomTypes: [
        { type: 'single', price: 18000, capacity: 1, available: 2 },
        { type: 'double', price: 12000, capacity: 2, available: 6 },
      ],
      rules: ['Maintain decorum at all times', 'No smoking indoors', 'Guest registration required'],
      nearbyColleges: [{ name: 'JSPM Group of Institutes', distance: '2 km' }, { name: 'DY Patil University', distance: '5 km' }],
      totalBeds: 20, occupiedBeds: 14, isVerified: true, isFeatured: true, status: 'active',
      contactPhone: '9876543215', contactEmail: 'skyline@hostelhub.com',
    },
    {
      name: 'Campus Corner Hostel',
      description: 'Budget-friendly hostel right at the campus doorstep. Basic yet comfortable accommodation with homely food and friendly staff. Ideal for students who want affordable living without compromising on essentials.',
      type: 'boys', owner: owner1,
      address: { street: '34 Kothrud, Near Karve Road', city: 'Pune', state: 'Maharashtra', pincode: '411038', coordinates: { lat: 18.5074, lng: 73.8077 } },
      images: ['https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800'],
      amenities: ['wifi', 'food', 'cctv', 'power_backup', 'water_purifier'],
      roomTypes: [
        { type: 'triple', price: 4500, capacity: 3, available: 20 },
        { type: 'dormitory', price: 3000, capacity: 8, available: 30 },
      ],
      rules: ['Students only — valid college ID required', 'Maintain silence in study areas'],
      nearbyColleges: [{ name: 'COEP', distance: '1 km' }, { name: 'MIT WPU', distance: '2 km' }],
      totalBeds: 120, occupiedBeds: 90, isVerified: true, isFeatured: false, status: 'active',
      contactPhone: '9876543213', contactEmail: 'campus@hostelhub.com',
    },
    {
      name: 'Royal Residency Girls',
      description: 'Elegant girls hostel with premium furnishings, attached bathrooms, and a dedicated warden. Safety and comfort are our top priorities with biometric access, CCTV surveillance, and 24/7 medical assistance on call.',
      type: 'girls', owner: owner2,
      address: { street: '67 Aundh, ITI Road', city: 'Pune', state: 'Maharashtra', pincode: '411007', coordinates: { lat: 18.5580, lng: 73.8073 } },
      images: ['https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800', 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800'],
      amenities: ['wifi', 'ac', 'food', 'laundry', 'cctv', 'power_backup', 'hot_water', 'attached_bathroom', 'medical'],
      roomTypes: [
        { type: 'single', price: 16000, capacity: 1, available: 4 },
        { type: 'double', price: 11000, capacity: 2, available: 8 },
      ],
      rules: ['Girls only — no male visitors', 'Curfew at 9:30 PM', 'Biometric attendance mandatory'],
      nearbyColleges: [{ name: 'IISER Pune', distance: '3 km' }, { name: 'Symbiosis International', distance: '4 km' }],
      totalBeds: 25, occupiedBeds: 18, isVerified: true, isFeatured: true, status: 'active',
      contactPhone: '9876543215', contactEmail: 'royal@hostelhub.com',
    },
  ]);

  // Create reviews
  await Review.create([
    { user: users[1]._id, hostel: hostels[0]._id, rating: 5, title: 'Amazing place!', comment: 'Best hostel experience ever. The rooms are clean, staff is friendly, and the food is great. Highly recommend to all students!' },
    { user: users[2]._id, hostel: hostels[0]._id, rating: 4, title: 'Great amenities', comment: 'Very good hostel with modern amenities. WiFi is fast and gym is well-maintained. Only wish the food had more variety.' },
    { user: users[4]._id, hostel: hostels[0]._id, rating: 5, title: 'Home away from home', comment: 'Feels like home. The community is wonderful and the study room is perfect for exam preparations.' },
    { user: users[1]._id, hostel: hostels[1]._id, rating: 4, title: 'Value for money', comment: 'Affordable and decent. Good location near colleges. The food is homely and satisfying.' },
    { user: users[4]._id, hostel: hostels[1]._id, rating: 3, title: 'Decent but could improve', comment: 'Location is great but rooms need renovation. Overall an okay experience for the price.' },
    { user: users[2]._id, hostel: hostels[2]._id, rating: 5, title: 'Safest hostel for girls', comment: 'Excellent security and very clean. The warden is caring and the food is nutritious. Parents can be worry-free.' },
    { user: users[4]._id, hostel: hostels[2]._id, rating: 4, title: 'Premium experience', comment: 'Luxury living at reasonable prices. AC rooms are a blessing in summer. Would definitely recommend.' },
    { user: users[1]._id, hostel: hostels[3]._id, rating: 5, title: 'Best location in Pune', comment: 'Right on FC Road with everything accessible. The gym and library are fantastic additions.' },
    { user: users[2]._id, hostel: hostels[5]._id, rating: 5, title: 'Ultra premium!', comment: 'The rooftop lounge is incredible. Best hostel I have ever stayed in. Worth every penny.' },
    { user: users[1]._id, hostel: hostels[7]._id, rating: 4, title: 'Safe and elegant', comment: 'Beautiful interiors and very secure. The attached bathrooms are a huge plus. Great for girls.' },
  ]);

  // Create bookings
  await Booking.create([
    { user: users[1]._id, hostel: hostels[0]._id, roomType: 'double', checkIn: new Date('2025-01-15'), checkOut: new Date('2025-06-15'), guests: 1, totalPrice: 40000, status: 'confirmed', paymentStatus: 'paid' },
    { user: users[2]._id, hostel: hostels[2]._id, roomType: 'single', checkIn: new Date('2025-02-01'), checkOut: new Date('2025-07-01'), guests: 1, totalPrice: 70000, status: 'confirmed', paymentStatus: 'paid' },
    { user: users[4]._id, hostel: hostels[1]._id, roomType: 'dormitory', checkIn: new Date('2025-03-01'), checkOut: new Date('2025-08-01'), guests: 1, totalPrice: 20000, status: 'completed', paymentStatus: 'paid' },
    { user: users[1]._id, hostel: hostels[3]._id, roomType: 'single', checkIn: new Date('2025-07-01'), checkOut: new Date('2025-12-01'), guests: 1, totalPrice: 75000, status: 'pending', paymentStatus: 'pending' },
  ]);

  console.log('✅ Seed data loaded: 6 users, 8 hostels, 10 reviews, 4 bookings');
  console.log('📧 Demo accounts:');
  console.log('   Admin:   admin@hostelfinder.com / admin123');
  console.log('   Student: rahul@test.com / test123');
}

app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:3000'], credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth', authRoutes);
app.use('/api/hostels', hostelRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/favorites', favoriteRoutes);
app.use('/api/users', userRoutes);
app.use('/api/notifications', notificationRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Hostel Finder API is running' });
});

app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🚀 Hostel Finder API running on http://localhost:${PORT}`);
  console.log(`📋 Health check: http://localhost:${PORT}/api/health\n`);
});
