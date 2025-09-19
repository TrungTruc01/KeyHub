const bcrypt = require('bcryptjs');
const { pool } = require('../config/database');

const testLogin = async () => {
  try {
    console.log('🧪 Testing login with database users...\n');

    // Test users from keyhub.sql
    const testUsers = [
      { email: 'admin@keyhub.com', password: '123456' },
      { email: 'truc@example.com', password: '123456' },
      { email: 'test@keyhub.com', password: '123456' }
    ];

    for (const testUser of testUsers) {
      console.log(`🔍 Testing login for: ${testUser.email}`);
      
      // Find user in database
      const [users] = await pool.execute(
        'SELECT id, username, email, full_name, password FROM users WHERE email = ? OR username = ?',
        [testUser.email, testUser.email]
      );

      if (users.length === 0) {
        console.log(`❌ User not found: ${testUser.email}`);
        continue;
      }

      const user = users[0];
      console.log(`✅ User found: ${user.full_name} (${user.username})`);
      console.log(`📧 Email: ${user.email}`);
      console.log(`🔐 Password hash: ${user.password.substring(0, 20)}...`);

      // Test password verification
      const isPasswordValid = await bcrypt.compare(testUser.password, user.password);
      console.log(`🔑 Password verification: ${isPasswordValid ? '✅ VALID' : '❌ INVALID'}`);
      
      if (isPasswordValid) {
        console.log(`🎉 Login would be SUCCESSFUL for ${testUser.email}`);
      } else {
        console.log(`💥 Login would FAIL for ${testUser.email}`);
      }
      
      console.log('---\n');
    }

    // Test with wrong password
    console.log('🔍 Testing with wrong password...');
    const [users] = await pool.execute(
      'SELECT password FROM users WHERE email = ?',
      ['admin@keyhub.com']
    );
    
    if (users.length > 0) {
      const isWrongPasswordValid = await bcrypt.compare('wrongpassword', users[0].password);
      console.log(`🔑 Wrong password test: ${isWrongPasswordValid ? '❌ SHOULD BE INVALID' : '✅ CORRECTLY INVALID'}`);
    }

  } catch (error) {
    console.error('❌ Test error:', error);
  } finally {
    process.exit();
  }
};

testLogin();
