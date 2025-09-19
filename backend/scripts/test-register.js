const http = require('http');

const testRegister = () => {
  const postData = JSON.stringify({
    name: 'Test User New',
    email: 'testnew@example.com',
    password: '123456'
  });

  const options = {
    hostname: '192.168.2.3',
    port: 3000,
    path: '/api/auth/register',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData)
    }
  };

  console.log('🧪 Testing API register...');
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
          console.log('✅ Register SUCCESS!');
        } else {
          console.log('❌ Register FAILED:', jsonData.message);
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

testRegister();
