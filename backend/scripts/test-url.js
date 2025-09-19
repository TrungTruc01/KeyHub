const http = require('http');

const testUrl = (url) => {
  return new Promise((resolve, reject) => {
    const req = http.get(url, (res) => {
      console.log(`✅ ${url} - Status: ${res.statusCode}`);
      console.log(`   Content-Type: ${res.headers['content-type']}`);
      console.log(`   Content-Length: ${res.headers['content-length']}`);
      resolve(res.statusCode);
    });
    
    req.on('error', (err) => {
      console.log(`❌ ${url} - Error: ${err.message}`);
      reject(err);
    });
    
    req.setTimeout(5000, () => {
      console.log(`⏰ ${url} - Timeout`);
      req.destroy();
      reject(new Error('Timeout'));
    });
  });
};

const testAvatarUrls = async () => {
  const urls = [
    'http://192.168.2.3:3000/uploads/avatars/avatars-7-1757824196838-350621357.jpg',
    'http://192.168.2.3:3000/uploads/avatars/avatar-7-1757822377512-104727478.jpg',
    'http://192.168.2.3:3000/health'
  ];
  
  console.log('🧪 Testing avatar URLs...\n');
  
  for (const url of urls) {
    try {
      await testUrl(url);
    } catch (error) {
      console.log(`Failed to test ${url}`);
    }
    console.log('');
  }
};

testAvatarUrls();
