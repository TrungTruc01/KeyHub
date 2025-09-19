const { pool } = require('../config/database');

const addPhoneColumn = async () => {
  try {
    console.log('🔄 Adding phone column to users table...');
    
    // Check if phone column already exists
    const [columns] = await pool.execute(
      "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = 'keyhub' AND TABLE_NAME = 'users' AND COLUMN_NAME = 'phone'"
    );
    
    if (columns.length > 0) {
      console.log('✅ Phone column already exists');
      return;
    }
    
    // Add phone column
    await pool.execute(
      'ALTER TABLE users ADD COLUMN phone VARCHAR(20) AFTER full_name'
    );
    
    console.log('✅ Phone column added successfully!');
    
    // Show updated table structure
    const [tableInfo] = await pool.execute('DESCRIBE users');
    console.log('📋 Updated users table structure:');
    tableInfo.forEach(column => {
      console.log(`  - ${column.Field}: ${column.Type} ${column.Null === 'YES' ? '(nullable)' : '(not null)'}`);
    });
    
  } catch (error) {
    console.error('❌ Error adding phone column:', error);
  } finally {
    process.exit();
  }
};

addPhoneColumn();
