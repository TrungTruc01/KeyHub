const mysql = require('mysql2/promise');
require('dotenv').config({ path: './config.env' });

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'keyhub',
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  acquireTimeout: 60000,
  timeout: 60000,
  reconnect: true
};

// Create connection pool
const pool = mysql.createPool(dbConfig);

// Test database connection
const testConnection = async () => {
  try {
    const connection = await pool.getConnection();
    console.log('✅ Database connected successfully');
    connection.release();
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    process.exit(1);
  }
};

// Initialize database tables
const initializeDatabase = async () => {
  try {
    const connection = await pool.getConnection();
    
    // Check if tables exist (they should already exist from keyhub.sql)
    const [tables] = await connection.execute('SHOW TABLES');
    
    if (tables.length === 0) {
      console.log('⚠️  No tables found. Please run the keyhub.sql script first.');
      console.log('   Command: mysql -u root -p < scripts/keyhub.sql');
      connection.release();
      return;
    }
    
    console.log('✅ Database tables found:', tables.map(t => Object.values(t)[0]));
    
    // Check if we have sample data
    const [productCount] = await connection.execute('SELECT COUNT(*) as count FROM products');
    const [userCount] = await connection.execute('SELECT COUNT(*) as count FROM users');
    
    console.log(`📊 Found ${productCount[0].count} products and ${userCount[0].count} users`);
    
    connection.release();
    console.log('✅ Database initialization completed');
  } catch (error) {
    console.error('❌ Database initialization failed:', error.message);
  }
};

// Insert sample data
const insertSampleData = async (connection) => {
  try {
    // Check if data already exists
    const [categories] = await connection.execute('SELECT COUNT(*) as count FROM categories');
    if (categories[0].count > 0) {
      console.log('📊 Sample data already exists');
      return;
    }

    // Insert categories
    await connection.execute(`
      INSERT INTO categories (name, icon, product_count) VALUES
      ('Laptop', '💻', 0),
      ('Điện thoại', '📱', 0),
      ('Phụ kiện', '🎧', 0),
      ('Gaming', '🎮', 0),
      ('Đồng hồ', '⌚', 0)
    `);

    // Insert products
    await connection.execute(`
      INSERT INTO products (name, description, price, original_price, image_url, category_id, rating, stock) VALUES
      ('MacBook Pro M3', 'Laptop Apple MacBook Pro 14 inch với chip M3', 45000000, 50000000, 'https://example.com/macbook.jpg', 1, 4.8, 10),
      ('iPhone 15 Pro', 'Điện thoại iPhone 15 Pro 128GB', 28000000, 30000000, 'https://example.com/iphone.jpg', 2, 4.9, 25),
      ('AirPods Pro', 'Tai nghe không dây Apple AirPods Pro', 5500000, 6000000, 'https://example.com/airpods.jpg', 3, 4.7, 50),
      ('PlayStation 5', 'Máy chơi game PlayStation 5', 12000000, 13000000, 'https://example.com/ps5.jpg', 4, 4.9, 15),
      ('Apple Watch Series 9', 'Đồng hồ thông minh Apple Watch Series 9', 8500000, 9000000, 'https://example.com/watch.jpg', 5, 4.6, 30)
    `);

    // Update category product counts
    await connection.execute(`
      UPDATE categories c 
      SET product_count = (
        SELECT COUNT(*) 
        FROM products p 
        WHERE p.category_id = c.id
      )
    `);

    console.log('📊 Sample data inserted successfully');
  } catch (error) {
    console.error('❌ Sample data insertion failed:', error.message);
  }
};

module.exports = {
  pool,
  testConnection,
  initializeDatabase
};
