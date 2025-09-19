const { pool } = require('../config/database');

const addAvatarColumn = async () => {
  try {
    console.log('🔄 Adding avatar column to users table...');
    
    // Check if avatar column already exists
    const [columns] = await pool.execute(
      "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = 'keyhub' AND TABLE_NAME = 'users' AND COLUMN_NAME = 'avatar'"
    );
    
    if (columns.length > 0) {
      console.log('✅ Avatar column already exists');
      return;
    }
    
    // Add avatar column
    await pool.execute(
      'ALTER TABLE users ADD COLUMN avatar VARCHAR(500) AFTER full_name'
    );
    
    console.log('✅ Avatar column added successfully!');
    
    // Show updated table structure
    const [tableInfo] = await pool.execute('DESCRIBE users');
    console.log('📋 Updated users table structure:');
    tableInfo.forEach(column => {
      console.log(`  - ${column.Field}: ${column.Type} ${column.Null === 'YES' ? '(nullable)' : '(not null)'}`);
    });
    
  } catch (error) {
    console.error('❌ Error adding avatar column:', error);
  } finally {
    process.exit();
  }
};

addAvatarColumn();
