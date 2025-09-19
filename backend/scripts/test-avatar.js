const mysql = require('mysql2/promise');

const testAvatar = async () => {
  try {
    const pool = mysql.createPool({
      host: 'localhost',
      user: 'root',
      password: 'truc2411',
      database: 'keyhub'
    });

    console.log('🔍 Checking user avatars in database...');
    
    const [users] = await pool.execute(
      'SELECT id, username, email, full_name, avatar FROM users WHERE avatar IS NOT NULL'
    );
    
    console.log('👤 Users with avatars:');
    console.table(users);
    
    // Check if avatar files exist
    const fs = require('fs');
    const path = require('path');
    
    for (const user of users) {
      if (user.avatar) {
        // Extract filename from URL
        let filename = user.avatar;
        if (user.avatar.includes('/uploads/avatars/')) {
          filename = user.avatar.split('/uploads/avatars/')[1];
        }
        
        const avatarPath = path.join(__dirname, '../uploads/avatars', filename);
        const exists = fs.existsSync(avatarPath);
        console.log(`📁 User ${user.username} (ID: ${user.id}):`);
        console.log(`   Avatar URL: ${user.avatar}`);
        console.log(`   Filename: ${filename}`);
        console.log(`   File exists: ${exists ? '✅' : '❌'}`);
        if (exists) {
          const stats = fs.statSync(avatarPath);
          console.log(`   File size: ${stats.size} bytes`);
          console.log(`   Last modified: ${stats.mtime}`);
        }
        console.log('');
      }
    }
    
    await pool.end();
    console.log('✅ Test completed');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
};

testAvatar();
