# 🏨 HostelHub — Student Hostel Finder Platform

A production-level, full-stack MERN hostel discovery and booking platform with premium UI/UX. Built to help students find, compare, and book verified hostels near their campus.

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)
![Node.js](https://img.shields.io/badge/Node.js-20-339933?logo=node.js)
![MongoDB](https://img.shields.io/badge/MongoDB-8-47A248?logo=mongodb)
![TailwindCSS](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss)

## ✨ Features

### Student Features
- 🔍 **Smart Search** — Search hostels by location, college, amenities, price, and ratings
- 🏠 **Hostel Details** — Image gallery, amenity grid, room types, reviews, nearby colleges
- 📅 **Booking System** — Full booking flow with date selection, price calculation, and confirmation
- ❤️ **Favorites** — Save and manage wishlisted hostels
- ⭐ **Reviews & Ratings** — Leave reviews with star ratings; auto-calculated averages
- 📊 **Student Dashboard** — Stats, recent bookings, notifications, quick actions
- 👤 **Profile Management** — Edit name, phone, avatar

### Admin Features
- 📈 **Analytics Dashboard** — Total hostels, users, bookings, revenue stats
- 🏘️ **Hostel Management** — Approve, reject, activate, deactivate hostels
- 👥 **User Management** — View all users, delete users
- 📋 **Booking Management** — View all bookings with status tracking

### UI/UX
- 🌙 **Dark/Light Mode** — Persistent theme toggle
- ✨ **Glassmorphism** — Frosted glass navbar and components
- 🎨 **Gradient Effects** — Animated gradient backgrounds and buttons
- 💫 **Framer Motion** — Page transitions, hover animations, scroll reveals
- 📱 **Fully Responsive** — Mobile-first design that works on all devices
- 🦴 **Skeleton Loaders** — Premium loading states
- 🔔 **Toast Notifications** — Elegant success/error feedback

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Tailwind CSS 4, Framer Motion |
| Backend | Node.js, Express.js, REST APIs |
| Database | MongoDB, Mongoose ODM |
| Auth | JWT, bcryptjs |
| UI Libraries | React Icons, React Hot Toast, React Router DOM |
| Maps | Leaflet + OpenStreetMap |

## 📁 Project Structure

```
hostel-finder/
├── frontend/          # React + Vite frontend
│   └── src/
│       ├── components/  # Reusable UI components
│       ├── pages/       # Route-level page components
│       ├── context/     # React Context (Auth, Theme)
│       ├── services/    # API service layer
│       └── index.css    # Global styles + Tailwind
│
├── backend/           # Node.js + Express backend
│   ├── config/        # Database configuration
│   ├── controllers/   # Route handlers
│   ├── middleware/     # Auth, validation, error handling
│   ├── models/        # Mongoose schemas
│   ├── routes/        # Express routes
│   └── utils/         # Helpers, seed data
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- npm or yarn

### Installation

1. **Clone the repo**
```bash
git clone https://github.com/yourusername/hostel-finder.git
cd hostel-finder
```

2. **Setup Backend**
```bash
cd backend
npm install
cp ../.env.example .env   # Edit with your MongoDB URI
npm run seed              # Seed database with sample data
npm run dev               # Starts on port 5000
```

3. **Setup Frontend**
```bash
cd frontend
npm install
npm run dev               # Starts on port 5173
```

4. **Open** http://localhost:5173

### Demo Accounts
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@hostelfinder.com | admin123 |
| Student | rahul@test.com | test123 |
| Owner | amit@test.com | test123 |

## 📡 API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/signup | — | Register |
| POST | /api/auth/login | — | Login |
| GET | /api/auth/me | ✅ | Current user |
| GET | /api/hostels | — | List hostels |
| GET | /api/hostels/featured | — | Featured hostels |
| GET | /api/hostels/:id | — | Hostel details |
| POST | /api/bookings | ✅ | Create booking |
| GET | /api/bookings/my | ✅ | My bookings |
| POST | /api/reviews/:hostelId | ✅ | Add review |
| POST | /api/favorites/:hostelId | ✅ | Toggle favorite |
| GET | /api/users | Admin | All users |

## 🏗 Architecture

- **MVC Pattern** — Models, Controllers, Routes separation
- **JWT Authentication** — Stateless auth with Bearer tokens
- **Role-Based Access** — Student, Owner, Admin roles
- **Centralized Error Handling** — Custom ApiError class + middleware
- **Input Validation** — express-validator on all endpoints
- **Mongoose Hooks** — Auto password hashing, rating calculation, slug generation

## 📄 License

MIT License — feel free to use for learning and portfolio purposes.

---

Built with ❤️ as a production-level portfolio project.
