const { pool } = require('../config/database');

const checkData = async () => {
  try {
    console.log('🔍 Checking database data...\n');
    
    // Check users
    const [users] = await pool.execute('SELECT * FROM users');
    console.log('👥 Users in database:');
    console.log(users);
    console.log(`Total users: ${users.length}\n`);
    
    // Check products
    const [products] = await pool.execute('SELECT * FROM products');
    console.log('📦 Products in database:');
    console.log(products);
    console.log(`Total products: ${products.length}\n`);
    
    // Check categories (brands)
    const [brands] = await pool.execute('SELECT DISTINCT brand FROM products WHERE brand IS NOT NULL');
    console.log('🏷️ Brands in database:');
    console.log(brands);
    console.log(`Total brands: ${brands.length}\n`);
    
    // Test API endpoint data
    console.log('🧪 Testing API endpoint data...');
    const [apiProducts] = await pool.execute(`
      SELECT p.*, p.brand as category_name
      FROM products p
      ORDER BY p.created_at DESC
    `);
    console.log('API Products format:');
    console.log(apiProducts);
    
  } catch (error) {
    console.error('❌ Error checking data:', error);
  } finally {
    process.exit(0);
  }
};

checkData();
