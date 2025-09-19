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
    phone VARCHAR(20),
    avatar VARCHAR(500),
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
('trucnguyen', '123456', 'truc@example.com', 'Nguyen Trung Truc');
INSERT INTO users (username, password, email, full_name, phone, avatar) VALUES ('testuser@example.com', '$2a$12$hashedpassword', 'testuser@example.com', 'Test User', '0123456789', NULL);
INSERT INTO products (name, brand, price, description, image_url, stock) VALUES ('Test Keyboard', 'TestBrand', 1500000, 'A test keyboard for testing', 'https://example.com/test-keyboard.jpg', 10);
INSERT INTO orders (user_id, total, status) VALUES (1, 1500000, 'pending');
INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (1, 1, 1, 1500000);
INSERT INTO users (username, password, email, full_name, phone, avatar) VALUES ('truc2@gmail.com', '$2a$12$XtqeSKHsuxyARJUvXUeI4.fbaIyhCRTWsD5MW07S0Fxq72WjO4k1G', 'truc2@gmail.com', 'Nguyễn Trung Trực', NULL, NULL);
UPDATE users SET avatar = 'http://192.168.2.3:3000/uploads/avatars/avatars-8-1757826028501-577105284.jpg' WHERE id = 8;
INSERT INTO users (username, password, email, full_name, phone, avatar) VALUES ('truc1@gmail.com', '$2a$12$VV9vB6JTgyG741ptRK9IIOVQAyC87WBlgk6lwU.1OiOpg.3dpakri', 'truc1@gmail.com', 'Nguyễn Trung Trực', NULL, NULL);
INSERT INTO users (username, password, email, full_name, phone, avatar) VALUES ('testphone@example.com', '$2a$12$M/Qa0esru5b1CI.Tr/GLzuJ6s6BkKmD5Nbi9HViYk35I5sx3bKPZi', 'testphone@example.com', 'Test User with Phone', '0123456789', NULL);
INSERT INTO users (username, password, email, full_name, phone, avatar) VALUES ('truc5@gmail.com', '$2a$12$ESfCmF0RUoPsJTUeyyHlTOWSQEQWRDc2490tpaAzugYKdv2992sle', 'truc5@gmail.com', 'Nguyễn Trung Trực', '0854736512', NULL);
