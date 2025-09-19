const bcrypt = require('bcryptjs');
const { pool } = require('../config/database');

const createTestUser = async () => {
  try {
    const hashedPassword = await bcrypt.hash('123456', 12);
    
    // Insert new user with hashed password
    const [result] = await pool.execute(
      'INSERT INTO users (username, email, full_name, password) VALUES (?, ?, ?, ?)',
      ['testuser', 'test@keyhub.com', 'Test User', hashedPassword]
    );
    
    console.log('Test user created successfully with ID:', result.insertId);
    console.log('Login credentials:');
    console.log('Email: test@keyhub.com');
    console.log('Password: 123456');
    
  } catch (error) {
    console.error('Error creating test user:', error);
  }
};

createTestUser();
