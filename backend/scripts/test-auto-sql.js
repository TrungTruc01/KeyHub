const { appendUserToSQL, appendProductToSQL, appendOrderToSQL, appendOrderItemToSQL } = require('./append-to-sql');

const testAutoSQL = () => {
  console.log('🧪 Testing auto SQL append functionality...\n');

  // Test user data
  const testUser = {
    username: 'testuser@example.com',
    password: '$2a$12$hashedpassword',
    email: 'testuser@example.com',
    full_name: 'Test User',
    phone: '0123456789',
    avatar: null
  };

  console.log('1. Testing user append...');
  const userResult = appendUserToSQL(testUser);
  console.log('User append result:', userResult ? '✅ Success' : '❌ Failed');

  // Test product data
  const testProduct = {
    name: 'Test Keyboard',
    brand: 'TestBrand',
    price: 1500000,
    description: 'A test keyboard for testing',
    image_url: 'https://example.com/test-keyboard.jpg',
    stock: 10
  };

  console.log('\n2. Testing product append...');
  const productResult = appendProductToSQL(testProduct);
  console.log('Product append result:', productResult ? '✅ Success' : '❌ Failed');

  // Test order data
  const testOrder = {
    user_id: 1,
    total: 1500000,
    status: 'pending'
  };

  console.log('\n3. Testing order append...');
  const orderResult = appendOrderToSQL(testOrder);
  console.log('Order append result:', orderResult ? '✅ Success' : '❌ Failed');

  // Test order item data
  const testOrderItem = {
    order_id: 1,
    product_id: 1,
    quantity: 1,
    price: 1500000
  };

  console.log('\n4. Testing order item append...');
  const orderItemResult = appendOrderItemToSQL(testOrderItem);
  console.log('Order item append result:', orderItemResult ? '✅ Success' : '❌ Failed');

  console.log('\n✅ Test completed! Check keyhub.sql file for appended data.');
};

testAutoSQL();
