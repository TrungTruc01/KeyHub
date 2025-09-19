# 🎮 KeyHub - E-commerce App for Mechanical Keyboards

<div align="center">
  <img src="keyhub/assets/icon.png" alt="KeyHub Logo" width="120" height="120">
  
  **A modern React Native e-commerce application specializing in mechanical keyboards**
  
  [![React Native](https://img.shields.io/badge/React%20Native-0.81.4-blue.svg)](https://reactnative.dev/)
  [![Expo](https://img.shields.io/badge/Expo-~54.0.6-black.svg)](https://expo.dev/)
  [![Node.js](https://img.shields.io/badge/Node.js-Express-green.svg)](https://nodejs.org/)
  [![MySQL](https://img.shields.io/badge/MySQL-Database-orange.svg)](https://mysql.com/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-~5.9.2-blue.svg)](https://www.typescriptlang.org/)
  [![TailwindCSS](https://img.shields.io/badge/TailwindCSS-^3.4.17-38B2AC.svg)](https://tailwindcss.com/)
</div>

## 📱 Overview

KeyHub is a comprehensive e-commerce mobile application built with React Native and Expo, designed specifically for mechanical keyboard enthusiasts. The app features a modern UI, secure authentication, real-time product browsing, shopping cart functionality, and a robust backend API.

### ✨ Key Features

- 🔐 **Secure Authentication** - JWT-based login/register system
- 🛍️ **Product Catalog** - Browse mechanical keyboards with detailed information
- 🛒 **Shopping Cart** - Add/remove items with quantity management
- ❤️ **Wishlist** - Save favorite products for later
- 🔍 **Search & Filter** - Find products by category, brand, or keywords
- 📱 **Responsive Design** - Optimized for all screen sizes
- 🎨 **Modern UI** - Clean, intuitive interface with TailwindCSS
- 📊 **Order Management** - Track order status and history
- 🖼️ **Image Upload** - Profile pictures and product images
- 📍 **Location Services** - Get user location for delivery

## 🏗️ Architecture

### Frontend (React Native + Expo)
- **Framework**: React Native 0.81.4 with Expo SDK 54
- **Language**: TypeScript
- **Styling**: NativeWind (TailwindCSS for React Native)
- **Navigation**: React Navigation v7
- **State Management**: React Context API
- **HTTP Client**: Axios
- **Image Handling**: Expo Image Picker
- **Location**: Expo Location

### Backend (Node.js + Express)
- **Runtime**: Node.js with Express.js
- **Database**: MySQL with MySQL2 driver
- **Authentication**: JWT (JSON Web Tokens)
- **Security**: Helmet, CORS, Rate Limiting
- **File Upload**: Multer
- **Password Hashing**: bcryptjs

## 🚀 Quick Start

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- MySQL Server
- Expo CLI (`npm install -g @expo/cli`)
- iOS Simulator (for iOS development) or Android Studio (for Android)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/keyhub.git
   cd keyhub
   ```

2. **Install frontend dependencies**
   ```bash
   cd keyhub
   npm install
   ```

3. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   ```

4. **Setup MySQL Database**
   ```bash
   # Create database and import schema
   mysql -u root -p < backend/scripts/keyhub.sql
   ```

5. **Configure Environment Variables**
   ```bash
   # Copy and edit backend configuration
   cp backend/config.env backend/.env
   # Update database credentials and JWT secret
   ```

6. **Start the Backend Server**
   ```bash
   cd backend
   npm start
   # Server runs on http://localhost:3000
   ```

7. **Start the Mobile App**
   ```bash
   cd keyhub
   npm start
   # Scan QR code with Expo Go app or press 'i' for iOS simulator
   ```

## 📱 Screenshots

<div align="center">
  <img src="keyhub/assets/screenshots/home.png" alt="Home Screen" width="200">
  <img src="keyhub/assets/screenshots/products.png" alt="Products Screen" width="200">
  <img src="keyhub/assets/screenshots/cart.png" alt="Cart Screen" width="200">
  <img src="keyhub/assets/screenshots/profile.png" alt="Profile Screen" width="200">
</div>

## 🛠️ Project Structure

```
keyhub/
├── 📱 Frontend (React Native)
│   ├── src/
│   │   ├── components/          # Reusable UI components
│   │   ├── screens/            # App screens
│   │   ├── navigation/         # Navigation configuration
│   │   ├── context/           # React Context providers
│   │   ├── services/          # API services
│   │   ├── types/             # TypeScript type definitions
│   │   └── utils/             # Utility functions
│   ├── assets/                # Images, icons, fonts
│   └── App.tsx               # Main app component
│
├── 🖥️ Backend (Node.js)
│   ├── routes/               # API route handlers
│   ├── middleware/           # Custom middleware
│   ├── config/              # Database configuration
│   ├── scripts/             # Database scripts
│   └── uploads/             # File uploads directory
│
└── 📚 Documentation
    ├── README.md
    └── backend/README.md
```

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - User logout

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get product by ID
- `GET /api/products/categories/all` - Get all categories
- `POST /api/products/cart/add` - Add to cart
- `POST /api/products/wishlist/add` - Add to wishlist

### Orders
- `GET /api/orders` - Get user orders
- `POST /api/orders` - Create new order
- `PUT /api/orders/:id` - Update order status

### File Upload
- `POST /api/upload/avatar` - Upload profile picture
- `POST /api/upload/product` - Upload product image

## 🎨 UI Components

- **Header** - Navigation header with search and wishlist
- **BannerCarousel** - Promotional banner slider
- **CategoryCard** - Category selection cards
- **ProductCard** - Product display cards
- **CartItem** - Shopping cart item component

## 🔐 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Rate limiting (100 requests per 15 minutes)
- CORS protection
- Helmet security headers
- Input validation and sanitization
- SQL injection protection

## 📊 Database Schema

### Core Tables
- **users** - User accounts and profiles
- **products** - Product catalog
- **cart** - Shopping cart items
- **orders** - Order history
- **order_items** - Order line items
- **wishlist** - User wishlist items

## 🧪 Testing

```bash
# Test backend API
cd backend
npm test

# Test database connection
node scripts/test-api-login.js

# Test user registration
node scripts/test-register.js
```

## 📦 Build & Deploy

### Development Build
```bash
# Frontend
expo start --dev-client

# Backend
npm run dev
```

### Production Build
```bash
# Frontend
expo build:android
expo build:ios

# Backend
npm start
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👥 Team

- **Frontend Development** - React Native, TypeScript, UI/UX
- **Backend Development** - Node.js, Express, MySQL
- **Database Design** - MySQL schema and optimization
- **DevOps** - Deployment and CI/CD

## 🆘 Support

If you encounter any issues or have questions:

1. Check the [Issues](https://github.com/yourusername/keyhub/issues) page
2. Create a new issue with detailed description
3. Contact the development team

## 🔮 Future Enhancements

- [ ] Push notifications for order updates
- [ ] Real-time chat support
- [ ] Advanced search filters
- [ ] Product reviews and ratings
- [ ] Social login (Google, Facebook)
- [ ] Payment gateway integration
- [ ] Admin dashboard
- [ ] Multi-language support
- [ ] Dark mode theme
- [ ] Offline mode support

---

<div align="center">
  <p>Made with ❤️ by the KeyHub Team</p>
  <p>⭐ Star this repository if you found it helpful!</p>
</div>

# KeyHub
