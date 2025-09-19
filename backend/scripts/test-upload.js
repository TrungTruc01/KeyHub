const http = require('http');
const fs = require('fs');
const path = require('path');

const testUpload = () => {
  // Create a simple test image (1x1 pixel PNG)
  const testImageData = Buffer.from([
    0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00, 0x00, 0x0D,
    0x49, 0x48, 0x44, 0x52, 0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
    0x08, 0x02, 0x00, 0x00, 0x00, 0x90, 0x77, 0x53, 0xDE, 0x00, 0x00, 0x00,
    0x0C, 0x49, 0x44, 0x41, 0x54, 0x08, 0xD7, 0x63, 0xF8, 0x0F, 0x00, 0x00,
    0x01, 0x00, 0x01, 0x00, 0x18, 0xDD, 0x8D, 0xB4, 0x00, 0x00, 0x00, 0x00,
    0x49, 0x45, 0x4E, 0x44, 0xAE, 0x42, 0x60, 0x82
  ]);

  const boundary = '----formdata-test-boundary';
  const formData = [
    `--${boundary}`,
    'Content-Disposition: form-data; name="avatar"; filename="test.png"',
    'Content-Type: image/png',
    '',
    testImageData.toString('binary'),
    `--${boundary}--`
  ].join('\r\n');

  const options = {
    hostname: '192.168.2.3',
    port: 3000,
    path: '/api/upload/avatar',
    method: 'POST',
    headers: {
      'Content-Type': `multipart/form-data; boundary=${boundary}`,
      'Content-Length': Buffer.byteLength(formData),
      'Authorization': 'Bearer YOUR_TOKEN_HERE' // Replace with actual token
    }
  };

  const req = http.request(options, (res) => {
    console.log(`Status: ${res.statusCode}`);
    console.log(`Headers: ${JSON.stringify(res.headers)}`);
    
    let data = '';
    res.on('data', (chunk) => {
      data += chunk;
    });
    
    res.on('end', () => {
      console.log('Response:', data);
    });
  });

  req.on('error', (e) => {
    console.error(`Problem with request: ${e.message}`);
  });

  req.write(formData);
  req.end();
};

console.log('🧪 Testing upload endpoint...');
console.log('📝 Note: Replace YOUR_TOKEN_HERE with actual JWT token from login');
testUpload();
