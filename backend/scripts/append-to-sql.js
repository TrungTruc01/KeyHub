const fs = require('fs');
const path = require('path');

/**
 * Append data to keyhub.sql file
 * @param {string} tableName - Name of the table
 * @param {Object} data - Data to insert
 * @param {Array} columns - Column names
 */
const appendToSQL = (tableName, data, columns) => {
  try {
    const sqlFilePath = path.join(__dirname, 'keyhub.sql');
    
    // Read current SQL file
    let sqlContent = '';
    if (fs.existsSync(sqlFilePath)) {
      sqlContent = fs.readFileSync(sqlFilePath, 'utf8');
    }
    
    // Generate INSERT statement
    const values = columns.map(col => {
      const value = data[col];
      if (value === null || value === undefined) {
        return 'NULL';
      }
      if (typeof value === 'string') {
        return `'${value.replace(/'/g, "''")}'`; // Escape single quotes
      }
      return value;
    });
    
    const insertStatement = `INSERT INTO ${tableName} (${columns.join(', ')}) VALUES (${values.join(', ')});\n`;
    
    // Append to SQL file
    sqlContent += insertStatement;
    fs.writeFileSync(sqlFilePath, sqlContent, 'utf8');
    
    console.log(`✅ Added to ${tableName}:`, data);
    console.log(`📝 SQL: ${insertStatement.trim()}`);
    
    return true;
  } catch (error) {
    console.error('❌ Error appending to SQL:', error.message);
    return false;
  }
};

/**
 * Append user data to keyhub.sql
 * @param {Object} userData - User data to insert
 */
const appendUserToSQL = (userData) => {
  const columns = ['username', 'password', 'email', 'full_name', 'phone', 'avatar'];
  return appendToSQL('users', userData, columns);
};

/**
 * Append product data to keyhub.sql
 * @param {Object} productData - Product data to insert
 */
const appendProductToSQL = (productData) => {
  const columns = ['name', 'brand', 'price', 'description', 'image_url', 'stock'];
  return appendToSQL('products', productData, columns);
};

/**
 * Append order data to keyhub.sql
 * @param {Object} orderData - Order data to insert
 */
const appendOrderToSQL = (orderData) => {
  const columns = ['user_id', 'total', 'status'];
  return appendToSQL('orders', orderData, columns);
};

/**
 * Append order item data to keyhub.sql
 * @param {Object} orderItemData - Order item data to insert
 */
const appendOrderItemToSQL = (orderItemData) => {
  const columns = ['order_id', 'product_id', 'quantity', 'price'];
  return appendToSQL('order_items', orderItemData, columns);
};

/**
 * Append cart data to keyhub.sql
 * @param {Object} cartData - Cart data to insert
 */
const appendCartToSQL = (cartData) => {
  const columns = ['user_id', 'product_id', 'quantity'];
  return appendToSQL('cart', cartData, columns);
};

/**
 * Append wishlist data to keyhub.sql
 * @param {Object} wishlistData - Wishlist data to insert
 */
const appendWishlistToSQL = (wishlistData) => {
  const columns = ['user_id', 'product_id'];
  return appendToSQL('wishlist', wishlistData, columns);
};

module.exports = {
  appendToSQL,
  appendUserToSQL,
  appendProductToSQL,
  appendOrderToSQL,
  appendOrderItemToSQL,
  appendCartToSQL,
  appendWishlistToSQL
};
