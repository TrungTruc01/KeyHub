# KeyHub Backend API

Backend API cho ứng dụng KeyHub được xây dựng với Node.js, Express và MySQL.

## 🚀 Cài đặt và Chạy

### 1. Cài đặt MySQL

#### Windows:
1. Tải MySQL Community Server từ [mysql.com](https://dev.mysql.com/downloads/mysql/)
2. Cài đặt và thiết lập root password
3. Khởi động MySQL service

#### macOS:
```bash
# Sử dụng Homebrew
brew install mysql
brew services start mysql
```

#### Ubuntu/Debian:
```bash
sudo apt update
sudo apt install mysql-server
sudo mysql_secure_installation
```

### 2. Tạo Database

1. Mở MySQL command line hoặc MySQL Workbench
2. Chạy script setup với file keyhub.sql có sẵn:
```bash
mysql -u root -p < scripts/keyhub.sql
```

Hoặc sử dụng script setup mới:
```bash
mysql -u root -p < scripts/setup-with-existing-db.sql
```

**Lưu ý**: File `keyhub.sql` đã có sẵn với:
- Database: `keyhub`
- Tables: users, products, cart, orders, order_items, wishlist
- Sample data: 4 sản phẩm bàn phím cơ và 2 users mẫu

### 3. Cấu hình Environment

1. Copy file `config.env` và đổi tên thành `.env`
2. Cập nhật thông tin database:

```env
# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=keyhub
DB_PORT=3306

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d

# Server Configuration
PORT=3000
NODE_ENV=development

# CORS Configuration
CORS_ORIGIN=http://localhost:8081
```

### 4. Cài đặt Dependencies

```bash
cd backend
npm install
```

### 5. Chạy Server

#### Development mode:
```bash
npm run dev
```

#### Production mode:
```bash
npm start
```

Server sẽ chạy tại: `http://localhost:3000`

## 📚 API Endpoints

### Authentication

#### POST `/api/auth/register`
Đăng ký tài khoản mới
```json
{
  "name": "Nguyễn Văn A",
  "email": "user@example.com",
  "phone": "0123456789",
  "password": "password123"
}
```

#### POST `/api/auth/login`
Đăng nhập
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

#### GET `/api/auth/me`
Lấy thông tin user hiện tại (cần token)

#### POST `/api/auth/logout`
Đăng xuất (cần token)

### Products

#### GET `/api/products`
Lấy danh sách sản phẩm
- Query params: `category`, `search`, `page`, `limit`

#### GET `/api/products/:id`
Lấy thông tin sản phẩm theo ID

#### GET `/api/products/categories/all`
Lấy danh sách categories

#### POST `/api/products/cart/add`
Thêm sản phẩm vào giỏ hàng (cần token)
```json
{
  "productId": 1,
  "quantity": 2
}
```

#### POST `/api/products/wishlist/add`
Thêm sản phẩm vào wishlist (cần token)
```json
{
  "productId": 1
}
```

## 🗄️ Database Schema

### Users Table
- `id` (INT, PRIMARY KEY)
- `username` (VARCHAR, UNIQUE)
- `email` (VARCHAR, UNIQUE)
- `full_name` (VARCHAR)
- `password` (VARCHAR, HASHED)
- `created_at` (TIMESTAMP)

### Products Table
- `id` (INT, PRIMARY KEY)
- `name` (VARCHAR)
- `brand` (VARCHAR) - Sử dụng làm category
- `price` (DECIMAL)
- `description` (TEXT)
- `image_url` (VARCHAR)
- `stock` (INT)
- `created_at` (TIMESTAMP)

### Cart Table
- `id` (INT, PRIMARY KEY)
- `user_id` (INT, FOREIGN KEY)
- `product_id` (INT, FOREIGN KEY)
- `quantity` (INT)
- `created_at`, `updated_at` (TIMESTAMP)

### Wishlist Table
- `id` (INT, PRIMARY KEY)
- `user_id` (INT, FOREIGN KEY)
- `product_id` (INT, FOREIGN KEY)
- `created_at` (TIMESTAMP)

## 🔧 Troubleshooting

### Lỗi kết nối database:
1. Kiểm tra MySQL service đang chạy
2. Kiểm tra thông tin database trong `.env`
3. Kiểm tra firewall/port 3306

### Lỗi CORS:
1. Cập nhật `CORS_ORIGIN` trong `.env`
2. Kiểm tra URL của React Native app

### Lỗi JWT:
1. Kiểm tra `JWT_SECRET` trong `.env`
2. Đảm bảo token được gửi đúng format: `Bearer <token>`

## 📱 Kết nối với React Native

Cập nhật `AuthContext` để gọi API thực thay vì mock data:

```javascript
const API_BASE_URL = 'http://localhost:3000/api';

// Thay thế mock login bằng API call
const login = async (email, password) => {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });
  
  const data = await response.json();
  // Handle response...
};
```

## 🛡️ Security Features

- Password hashing với bcrypt
- JWT authentication
- Rate limiting
- CORS protection
- Helmet security headers
- Input validation
- SQL injection protection

## 📊 Sample Data

Database đã được setup với sample data từ file `keyhub.sql`:
- **4 products**: Bàn phím cơ từ các thương hiệu Keychron, Akko, Leopold, Ducky
- **2 users**: admin và trucnguyen (password: 123456)
- **Categories**: Sử dụng brand làm category (Keychron, Akko, Leopold, Ducky)
- Sẵn sàng để test API endpoints
