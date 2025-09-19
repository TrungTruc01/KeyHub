const http = require('http');

const testCreateOrder = () => {
  const orderData = JSON.stringify({
    items: [
      {
        product_id: 1,
        quantity: 2,
        price: 1500000
      },
      {
        product_id: 2,
        quantity: 1,
        price: 2000000
      }
    ],
    shipping_address: "123 Đường ABC, Phường 1, Quận 1, TP.HCM",
    payment_method: "cod",
    total_amount: 5000000
  });

  const options = {
    hostname: '192.168.2.3',
    port: 3000,
    path: '/api/orders',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(orderData),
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

  req.write(orderData);
  req.end();
};

console.log('🧪 Testing Orders API...');
console.log('📝 Note: Replace YOUR_TOKEN_HERE with actual JWT token from login');
testCreateOrder();
