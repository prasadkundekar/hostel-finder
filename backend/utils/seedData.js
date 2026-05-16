import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import User from '../models/User.js';
import Hostel from '../models/Hostel.js';
import Review from '../models/Review.js';
import Booking from '../models/Booking.js';
import Favorite from '../models/Favorite.js';
import Notification from '../models/Notification.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Hostel.deleteMany({});
    await Review.deleteMany({});
    await Booking.deleteMany({});
    await Favorite.deleteMany({});
    await Notification.deleteMany({});
    console.log('Cleared existing data');

    // Create users
    const users = await User.create([
      { name: 'Admin User', email: 'admin@hostelfinder.com', password: 'admin123', role: 'admin', phone: '9876543210' },
      { name: 'Rahul Sharma', email: 'rahul@test.com', password: 'test123', role: 'student', phone: '9876543211' },
      { name: 'Priya Patel', email: 'priya@test.com', password: 'test123', role: 'student', phone: '9876543212' },
      { name: 'Amit Kumar', email: 'amit@test.com', password: 'test123', role: 'owner', phone: '9876543213' },
      { name: 'Sneha Gupta', email: 'sneha@test.com', password: 'test123', role: 'student', phone: '9876543214' },
      { name: 'Vikram Singh', email: 'vikram@test.com', password: 'test123', role: 'owner', phone: '9876543215' },
    ]);
    console.log(`Created ${users.length} users`);

    const owner1 = users[3]._id;
    const owner2 = users[5]._id;

    // Create hostels
    const hostelsData = [
      {
        name: 'Sunrise Student Living',
        description: 'Premium student accommodation with modern amenities, spacious rooms, and a vibrant community atmosphere. Located near major universities with excellent connectivity.',
        type: 'coed',
        owner: owner1,
        address: { street: '45 MG Road', city: 'Pune', state: 'Maharashtra', pincode: '411001', coordinates: { lat: 18.5204, lng: 73.8567 } },
        images: ['https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800', 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800', 'https://images.unsplash.com/photo-1590490360182-c33d955e1742?w=800'],
        amenities: ['wifi', 'ac', 'food', 'laundry', 'gym', 'cctv', 'power_backup', 'hot_water', 'study_room'],
        roomTypes: [
          { type: 'single', price: 12000, capacity: 1, available: 5 },
          { type: 'double', price: 8000, capacity: 2, available: 10 },
          { type: 'triple', price: 6000, capacity: 3, available: 8 },
        ],
        rules: ['No smoking', 'No alcohol', 'Gate closes at 10 PM', 'Visitors allowed till 7 PM'],
        nearbyColleges: [{ name: 'MIT Pune', distance: '2 km' }, { name: 'Symbiosis', distance: '3.5 km' }],
        totalBeds: 50, occupiedBeds: 35, isVerified: true, isFeatured: true, status: 'active',
        contactPhone: '9876543213', contactEmail: 'sunrise@hostels.com',
      },
      {
        name: 'Urban Nest Hostel',
        description: 'A cozy and affordable hostel for boys with all essential amenities. Perfect for students looking for a home away from home with great food and study environment.',
        type: 'boys',
        owner: owner2,
        address: { street: '12 Koregaon Park', city: 'Pune', state: 'Maharashtra', pincode: '411036', coordinates: { lat: 18.5362, lng: 73.8936 } },
        images: ['https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=800', 'https://images.unsplash.com/photo-1564078516393-cf04bd966897?w=800'],
        amenities: ['wifi', 'food', 'laundry', 'cctv', 'power_backup', 'water_purifier', 'hot_water'],
        roomTypes: [
          { type: 'double', price: 7000, capacity: 2, available: 15 },
          { type: 'triple', price: 5500, capacity: 3, available: 10 },
          { type: 'dormitory', price: 4000, capacity: 6, available: 20 },
        ],
        rules: ['No smoking', 'No alcohol', 'Maintain cleanliness'],
        nearbyColleges: [{ name: 'COEP', distance: '1.5 km' }, { name: 'Ferguson College', distance: '2 km' }],
        totalBeds: 80, occupiedBeds: 55, isVerified: true, isFeatured: true, status: 'active',
        contactPhone: '9876543215', contactEmail: 'urbannest@hostels.com',
      },
      {
        name: 'Bloom Girls Hostel',
        description: 'Safe, secure, and luxurious accommodation exclusively for girls. Features modern interiors, nutritious meals, and 24/7 security for complete peace of mind.',
        type: 'girls',
        owner: owner1,
        address: { street: '78 Baner Road', city: 'Pune', state: 'Maharashtra', pincode: '411045', coordinates: { lat: 18.5590, lng: 73.7868 } },
        images: ['https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800', 'https://images.unsplash.com/photo-1631049421450-348ccd7f8949?w=800'],
        amenities: ['wifi', 'ac', 'food', 'laundry', 'cctv', 'power_backup', 'hot_water', 'attached_bathroom', 'water_purifier'],
        roomTypes: [
          { type: 'single', price: 14000, capacity: 1, available: 3 },
          { type: 'double', price: 9000, capacity: 2, available: 12 },
        ],
        rules: ['No male visitors', 'Gate closes at 9 PM', 'No loud music after 10 PM'],
        nearbyColleges: [{ name: 'Pune University', distance: '3 km' }],
        totalBeds: 30, occupiedBeds: 22, isVerified: true, isFeatured: true, status: 'active',
        contactPhone: '9876543213', contactEmail: 'bloom@hostels.com',
      },
      {
        name: 'Metro Hub Living',
        description: 'Centrally located premium hostel with metro connectivity. Offers world-class amenities including gym, library, and recreational facilities.',
        type: 'coed',
        owner: owner2,
        address: { street: '23 FC Road', city: 'Pune', state: 'Maharashtra', pincode: '411004', coordinates: { lat: 18.5281, lng: 73.8418 } },
        images: ['https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800', 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800'],
        amenities: ['wifi', 'ac', 'food', 'gym', 'library', 'cctv', 'power_backup', 'parking', 'tv', 'study_room'],
        roomTypes: [
          { type: 'single', price: 15000, capacity: 1, available: 4 },
          { type: 'double', price: 10000, capacity: 2, available: 8 },
          { type: 'triple', price: 7500, capacity: 3, available: 6 },
        ],
        rules: ['ID required for entry', 'No pets', 'Quiet hours 10 PM - 7 AM'],
        nearbyColleges: [{ name: 'BMCC', distance: '0.5 km' }, { name: 'SP College', distance: '1 km' }],
        totalBeds: 40, occupiedBeds: 28, isVerified: true, isFeatured: true, status: 'active',
        contactPhone: '9876543215', contactEmail: 'metrohub@hostels.com',
      },
      {
        name: 'Green Valley Hostel',
        description: 'Eco-friendly hostel surrounded by greenery. Perfect for students who love nature while staying close to the city. Organic food and serene study environment.',
        type: 'boys',
        owner: owner1,
        address: { street: '56 Hinjewadi', city: 'Pune', state: 'Maharashtra', pincode: '411057', coordinates: { lat: 18.5912, lng: 73.7388 } },
        images: ['https://images.unsplash.com/photo-1586105251261-72a756497a11?w=800'],
        amenities: ['wifi', 'food', 'parking', 'cctv', 'power_backup', 'water_purifier', 'study_room'],
        roomTypes: [
          { type: 'double', price: 6500, capacity: 2, available: 12 },
          { type: 'triple', price: 5000, capacity: 3, available: 15 },
          { type: 'dormitory', price: 3500, capacity: 6, available: 20 },
        ],
        rules: ['Eco-friendly practices mandatory', 'No plastic', 'Maintain garden areas'],
        nearbyColleges: [{ name: 'PICT', distance: '4 km' }],
        totalBeds: 100, occupiedBeds: 65, isVerified: true, isFeatured: false, status: 'active',
        contactPhone: '9876543213', contactEmail: 'greenvalley@hostels.com',
      },
      {
        name: 'Skyline Premium PG',
        description: 'Ultra-premium paying guest accommodation with rooftop lounge, gaming zone, and coworking space. The ultimate student living experience.',
        type: 'coed',
        owner: owner2,
        address: { street: '89 Viman Nagar', city: 'Pune', state: 'Maharashtra', pincode: '411014', coordinates: { lat: 18.5679, lng: 73.9143 } },
        images: ['https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800', 'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=800'],
        amenities: ['wifi', 'ac', 'food', 'laundry', 'gym', 'cctv', 'power_backup', 'hot_water', 'tv', 'refrigerator', 'attached_bathroom', 'study_room', 'parking'],
        roomTypes: [
          { type: 'single', price: 18000, capacity: 1, available: 2 },
          { type: 'double', price: 12000, capacity: 2, available: 6 },
        ],
        rules: ['Premium members only', 'Maintain decorum', 'No smoking indoors'],
        nearbyColleges: [{ name: 'JSPM', distance: '2 km' }, { name: 'DY Patil', distance: '5 km' }],
        totalBeds: 20, occupiedBeds: 14, isVerified: true, isFeatured: true, status: 'active',
        contactPhone: '9876543215', contactEmail: 'skyline@hostels.com',
      },
      {
        name: 'Campus Corner Hostel',
        description: 'Budget-friendly hostel right at the campus doorstep. Basic yet comfortable accommodation with homely food and friendly staff.',
        type: 'boys',
        owner: owner1,
        address: { street: '34 Kothrud', city: 'Pune', state: 'Maharashtra', pincode: '411038', coordinates: { lat: 18.5074, lng: 73.8077 } },
        images: ['https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800'],
        amenities: ['wifi', 'food', 'cctv', 'power_backup', 'water_purifier'],
        roomTypes: [
          { type: 'triple', price: 4500, capacity: 3, available: 20 },
          { type: 'dormitory', price: 3000, capacity: 8, available: 30 },
        ],
        rules: ['Students only', 'Carry college ID'],
        nearbyColleges: [{ name: 'COEP', distance: '1 km' }, { name: 'MIT WPU', distance: '2 km' }],
        totalBeds: 120, occupiedBeds: 90, isVerified: true, isFeatured: false, status: 'active',
        contactPhone: '9876543213', contactEmail: 'campus@hostels.com',
      },
      {
        name: 'Royal Residency Girls',
        description: 'Elegant girls hostel with premium furnishings, attached bathrooms, and a dedicated warden. Safety and comfort are our top priorities.',
        type: 'girls',
        owner: owner2,
        address: { street: '67 Aundh', city: 'Pune', state: 'Maharashtra', pincode: '411007', coordinates: { lat: 18.5580, lng: 73.8073 } },
        images: ['https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800', 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800'],
        amenities: ['wifi', 'ac', 'food', 'laundry', 'cctv', 'power_backup', 'hot_water', 'attached_bathroom', 'medical'],
        roomTypes: [
          { type: 'single', price: 16000, capacity: 1, available: 4 },
          { type: 'double', price: 11000, capacity: 2, available: 8 },
        ],
        rules: ['Girls only', 'No male visitors', 'Curfew at 9:30 PM'],
        nearbyColleges: [{ name: 'IISER Pune', distance: '3 km' }, { name: 'Symbiosis', distance: '4 km' }],
        totalBeds: 25, occupiedBeds: 18, isVerified: true, isFeatured: true, status: 'active',
        contactPhone: '9876543215', contactEmail: 'royal@hostels.com',
      },
    ];

    const hostels = await Hostel.create(hostelsData);
    console.log(`Created ${hostels.length} hostels`);

    // Create reviews
    const reviewsData = [
      { user: users[1]._id, hostel: hostels[0]._id, rating: 5, title: 'Amazing place!', comment: 'Best hostel experience ever. The rooms are clean, staff is friendly, and the food is great. Highly recommend!' },
      { user: users[2]._id, hostel: hostels[0]._id, rating: 4, title: 'Great amenities', comment: 'Very good hostel with modern amenities. WiFi is fast and gym is well-maintained. Only wish the food had more variety.' },
      { user: users[4]._id, hostel: hostels[0]._id, rating: 5, title: 'Home away from home', comment: 'Feels like home. The community is wonderful and the study room is perfect for exam preparations.' },
      { user: users[1]._id, hostel: hostels[1]._id, rating: 4, title: 'Value for money', comment: 'Affordable and decent. Good location near colleges. The food is homely and satisfying.' },
      { user: users[4]._id, hostel: hostels[1]._id, rating: 3, title: 'Decent but could improve', comment: 'Location is great but rooms need renovation. Overall an okay experience for the price.' },
      { user: users[2]._id, hostel: hostels[2]._id, rating: 5, title: 'Safest hostel for girls', comment: 'Excellent security and very clean. The warden is caring and the food is nutritious. Parents can be worry-free.' },
      { user: users[4]._id, hostel: hostels[2]._id, rating: 4, title: 'Premium experience', comment: 'Luxury living at reasonable prices. AC rooms are a blessing in summer. Would definitely recommend.' },
      { user: users[1]._id, hostel: hostels[3]._id, rating: 5, title: 'Best location in Pune', comment: 'Right on FC Road with everything accessible. The gym and library are fantastic additions.' },
      { user: users[2]._id, hostel: hostels[5]._id, rating: 5, title: 'Ultra premium!', comment: 'The rooftop lounge is incredible. Best hostel I have ever stayed in. Worth every penny.' },
      { user: users[1]._id, hostel: hostels[7]._id, rating: 4, title: 'Safe and elegant', comment: 'Beautiful interiors and very secure. The attached bathrooms are a huge plus. Great for girls.' },
    ];

    await Review.create(reviewsData);
    console.log(`Created ${reviewsData.length} reviews`);

    // Create bookings
    const bookingsData = [
      { user: users[1]._id, hostel: hostels[0]._id, roomType: 'double', checkIn: new Date('2025-01-15'), checkOut: new Date('2025-06-15'), guests: 1, totalPrice: 40000, status: 'confirmed', paymentStatus: 'paid' },
      { user: users[2]._id, hostel: hostels[2]._id, roomType: 'single', checkIn: new Date('2025-02-01'), checkOut: new Date('2025-07-01'), guests: 1, totalPrice: 70000, status: 'confirmed', paymentStatus: 'paid' },
      { user: users[4]._id, hostel: hostels[1]._id, roomType: 'dormitory', checkIn: new Date('2025-03-01'), checkOut: new Date('2025-08-01'), guests: 1, totalPrice: 20000, status: 'completed', paymentStatus: 'paid' },
      { user: users[1]._id, hostel: hostels[3]._id, roomType: 'single', checkIn: new Date('2025-07-01'), checkOut: new Date('2025-12-01'), guests: 1, totalPrice: 75000, status: 'pending', paymentStatus: 'pending' },
    ];

    await Booking.create(bookingsData);
    console.log(`Created ${bookingsData.length} bookings`);

    console.log('\nSeed completed successfully!');
    console.log('\nTest Accounts:');
    console.log('Admin:   admin@hostelfinder.com / admin123');
    console.log('Student: rahul@test.com / test123');
    console.log('Student: priya@test.com / test123');
    console.log('Owner:   amit@test.com / test123');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedData();
