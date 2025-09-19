const bcrypt = require('bcryptjs');
const { pool } = require('../config/database');

const fixAdminPassword = async () => {
  try {
    const hashedPassword = await bcrypt.hash('123456', 12);
    
    // Update admin user password
    await pool.execute(
      'UPDATE users SET password = ? WHERE username = ?',
      [hashedPassword, 'admin']
    );
    
    // Update trucnguyen user password
    await pool.execute(
      'UPDATE users SET password = ? WHERE username = ?',
      [hashedPassword, 'trucnguyen']
    );
    
    console.log('✅ Admin passwords updated successfully!');
    console.log('Login credentials:');
    console.log('Email: admin@keyhub.com');
    console.log('Password: 123456');
    console.log('Email: truc@gmail.com');
    console.log('Password: 123456');
    
  } catch (error) {
    console.error('❌ Error updating passwords:', error);
  } finally {
    process.exit(0);
  }
};

fixAdminPassword();
