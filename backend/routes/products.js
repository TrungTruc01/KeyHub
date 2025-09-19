const express = require('express');
const { pool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const { appendProductToSQL } = require('../scripts/append-to-sql');

const router = express.Router();

// Get all products
router.get('/', async (req, res) => {
  try {
    const { category, search, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT p.*, p.brand as category_name
      FROM products p
      WHERE 1=1
    `;
    const params = [];

    // Filter by brand (using brand as category)
    if (category && category !== 'all') {
      query += ' AND p.brand = ?';
      params.push(category);
    }

    // Search by name
    if (search) {
      query += ' AND p.name LIKE ?';
      params.push(`%${search}%`);
    }

    query += ' ORDER BY p.created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [products] = await pool.execute(query, params);

    // Get total count
    let countQuery = 'SELECT COUNT(*) as total FROM products p WHERE 1=1';
    const countParams = [];

    if (category && category !== 'all') {
      countQuery += ' AND p.brand = ?';
      countParams.push(category);
    }

    if (search) {
      countQuery += ' AND p.name LIKE ?';
      countParams.push(`%${search}%`);
    }

    const [countResult] = await pool.execute(countQuery, countParams);
    const total = countResult[0].total;

    res.json({
      success: true,
      data: {
        products,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get product by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const [products] = await pool.execute(`
      SELECT p.*, p.brand as category_name
      FROM products p
      WHERE p.id = ?
    `, [id]);

    if (products.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    res.json({
      success: true,
      data: {
        product: products[0]
      }
    });

  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get categories (brands)
router.get('/categories/all', async (req, res) => {
  try {
    const [brands] = await pool.execute(`
      SELECT DISTINCT brand as name, brand as id, COUNT(*) as product_count
      FROM products 
      WHERE brand IS NOT NULL
      GROUP BY brand
      ORDER BY brand
    `);

    // Add "Tất cả" category
    const allCategory = {
      id: 'all',
      name: 'Tất cả',
      product_count: 0
    };

    // Get total product count
    const [totalCount] = await pool.execute('SELECT COUNT(*) as count FROM products');
    allCategory.product_count = totalCount[0].count;

    const categories = [allCategory, ...brands];

    res.json({
      success: true,
      data: {
        categories
      }
    });

  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Add to cart
router.post('/cart/add', authenticateToken, async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;
    const userId = req.user.id;

    // Check if product exists
    const [products] = await pool.execute(
      'SELECT id, stock FROM products WHERE id = ?',
      [productId]
    );

    if (products.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    if (products[0].stock < quantity) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient stock'
      });
    }

    // Check if item already in cart
    const [existingCart] = await pool.execute(
      'SELECT id, quantity FROM cart WHERE user_id = ? AND product_id = ?',
      [userId, productId]
    );

    if (existingCart.length > 0) {
      // Update quantity
      const newQuantity = existingCart[0].quantity + quantity;
      await pool.execute(
        'UPDATE cart SET quantity = ? WHERE id = ?',
        [newQuantity, existingCart[0].id]
      );
    } else {
      // Add new item
      await pool.execute(
        'INSERT INTO cart (user_id, product_id, quantity) VALUES (?, ?, ?)',
        [userId, productId, quantity]
      );
    }

    res.json({
      success: true,
      message: 'Product added to cart'
    });

  } catch (error) {
    console.error('Add to cart error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Add to wishlist
router.post('/wishlist/add', authenticateToken, async (req, res) => {
  try {
    const { productId } = req.body;
    const userId = req.user.id;

    // Check if product exists
    const [products] = await pool.execute(
      'SELECT id FROM products WHERE id = ?',
      [productId]
    );

    if (products.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Check if already in wishlist
    const [existingWishlist] = await pool.execute(
      'SELECT id FROM wishlist WHERE user_id = ? AND product_id = ?',
      [userId, productId]
    );

    if (existingWishlist.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Product already in wishlist'
      });
    }

    // Add to wishlist
    await pool.execute(
      'INSERT INTO wishlist (user_id, product_id) VALUES (?, ?)',
      [userId, productId]
    );

    res.json({
      success: true,
      message: 'Product added to wishlist'
    });

  } catch (error) {
    console.error('Add to wishlist error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Create new product (Admin only)
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { name, brand, price, description, image_url, stock } = req.body;
    
    // Validation
    if (!name || !brand || !price) {
      return res.status(400).json({
        success: false,
        message: 'Name, brand, and price are required'
      });
    }

    // Insert product
    const [result] = await pool.execute(
      'INSERT INTO products (name, brand, price, description, image_url, stock) VALUES (?, ?, ?, ?, ?, ?)',
      [name, brand, price, description || null, image_url || null, stock || 0]
    );

    // Append to SQL file
    const productDataForSQL = {
      name,
      brand,
      price,
      description: description || null,
      image_url: image_url || null,
      stock: stock || 0
    };
    
    try {
      appendProductToSQL(productDataForSQL);
      console.log('✅ Product data appended to keyhub.sql');
    } catch (error) {
      console.error('❌ Error appending product to SQL file:', error.message);
    }

    res.json({
      success: true,
      message: 'Product created successfully',
      data: {
        id: result.insertId,
        name,
        brand,
        price,
        description,
        image_url,
        stock
      }
    });

  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

module.exports = router;
