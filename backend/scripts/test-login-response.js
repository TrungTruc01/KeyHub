const http = require('http');

const testLoginResponse = () => {
  const postData = JSON.stringify({
    email: 'truc@gmail.com',
    password: '123456'
  });

  const options = {
    hostname: '192.168.2.3',
    port: 3000,
    path: '/api/auth/login',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData)
    }
  };

  console.log('🧪 Testing login response format...');
  console.log('📡 Sending request to:', `http://${options.hostname}:${options.port}${options.path}`);
  console.log('📄 Data:', postData);

  const req = http.request(options, (res) => {
    console.log(`📡 Response status: ${res.statusCode}`);

    let data = '';
    res.on('data', (chunk) => {
      data += chunk;
    });

    res.on('end', () => {
      console.log('📄 Response body:', data);
      try {
        const jsonData = JSON.parse(data);
        if (jsonData.success) {
          console.log('✅ Login SUCCESS!');
          console.log('👤 User data structure:');
          console.log('  - ID:', jsonData.data.user.id);
          console.log('  - Username:', jsonData.data.user.username);
          console.log('  - Email:', jsonData.data.user.email);
          console.log('  - Full Name:', jsonData.data.user.full_name);
          console.log('  - Token:', jsonData.data.token ? 'Present' : 'Missing');
        } else {
          console.log('❌ Login FAILED:', jsonData.message);
        }
      } catch (e) {
        console.log('❌ Invalid JSON response');
      }
      process.exit();
    });
  });

  req.on('error', (e) => {
    console.error('💥 Request error:', e.message);
    process.exit();
  });

  req.write(postData);
  req.end();
};

testLoginResponse();
