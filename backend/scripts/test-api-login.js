const fetch = require('node-fetch');

const testApiLogin = async () => {
  try {
    console.log('🧪 Testing API login endpoint...\n');

    const testUsers = [
      { email: 'admin@keyhub.com', password: '123456' },
      { email: 'truc@gmail.com', password: '123456' },
      { email: 'test@keyhub.com', password: '123456' }
    ];

    for (const user of testUsers) {
      console.log(`🔍 Testing API login for: ${user.email}`);
      
      try {
        const response = await fetch('http://192.168.2.3:3000/api/auth/login', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: user.email,
            password: user.password
          })
        });

        const data = await response.json();
        
        console.log(`📡 Response status: ${response.status}`);
        console.log(`📄 Response data:`, JSON.stringify(data, null, 2));
        
        if (data.success) {
          console.log(`✅ API login SUCCESS for ${user.email}`);
        } else {
          console.log(`❌ API login FAILED for ${user.email}: ${data.message}`);
        }
        
      } catch (error) {
        console.log(`💥 API request error for ${user.email}:`, error.message);
      }
      
      console.log('---\n');
    }

  } catch (error) {
    console.error('❌ Test error:', error);
  }
};

testApiLogin();
