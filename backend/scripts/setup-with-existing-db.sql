-- Setup script for existing keyhub.sql database
-- This script will import the existing keyhub.sql file

-- First, make sure you have the keyhub.sql file in the scripts directory
-- Then run this command in MySQL:

-- mysql -u root -p < scripts/keyhub.sql

-- Or if you want to run it manually, copy the contents of keyhub.sql here:

-- Tạo database
CREATE DATABASE IF NOT EXISTS keyhub CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE keyhub;

-- Bảng users
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(100) UNIQUE,
    full_name VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Bảng products
CREATE TABLE products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    brand VARCHAR(50),
    price DECIMAL(12,2) NOT NULL,
    description TEXT,
    image_url VARCHAR(255),
    stock INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Bảng cart
CREATE TABLE cart (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    product_id INT,
    quantity INT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
);

-- Bảng orders
CREATE TABLE orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    total DECIMAL(12,2) NOT NULL,
    status ENUM('pending', 'shipping', 'completed', 'canceled') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Bảng order_items
CREATE TABLE order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT,
    product_id INT,
    quantity INT,
    price DECIMAL(12,2),
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
);

-- Bảng wishlist
CREATE TABLE wishlist (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    product_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
);

-- Thêm dữ liệu mẫu cho products
INSERT INTO products (name, brand, price, description, image_url, stock) VALUES
('Keychron K2 V2', 'Keychron', 1890000, 'Bàn phím cơ Bluetooth, hot-swappable, 84 phím.', 'https://product.hstatic.net/1000026716/product/keychron-k2-v2.jpg', 20),
('Akko 3098B Multi-mode', 'Akko', 2590000, 'Layout 98 phím, switch Akko CS, hỗ trợ Bluetooth/2.4G.', 'https://product.hstatic.net/1000026716/product/akko-3098b.jpg', 15),
('Leopold FC660M', 'Leopold', 3100000, 'Bàn phím cơ 66 phím, chất lượng build cao, switch Cherry MX.', 'https://product.hstatic.net/1000026716/product/leopold-fc660m.jpg', 10),
('Ducky One 2 Mini', 'Ducky', 2390000, 'Bàn phím cơ 60%, switch Cherry MX, keycap PBT.', 'https://product.hstatic.net/1000026716/product/ducky-one-2-mini.jpg', 25);

-- Thêm dữ liệu mẫu cho users
INSERT INTO users (username, password, email, full_name) VALUES
('admin', '123456', 'admin@keyhub.com', 'Admin User'),
('trucnguyen', '123456', 'truc@gmail.com', 'Nguyen Trung Truc');

-- Show tables to verify
SHOW TABLES;

-- Show sample data
SELECT 'Users:' as info;
SELECT * FROM users;

SELECT 'Products:' as info;
SELECT * FROM products;
