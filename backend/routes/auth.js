const express = require('express');
const bcrypt = require('bcryptjs');
const { pool } = require('../config/database');
const { generateToken, authenticateToken } = require('../middleware/auth');
const { appendUserToSQL } = require('../scripts/append-to-sql');

const router = express.Router();

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email and password are required'
      });
    }

    // Phone validation (optional but if provided, should be valid)
    if (phone && phone.length < 10) {
      return res.status(400).json({
        success: false,
        message: 'Số điện thoại phải có ít nhất 10 chữ số'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters'
      });
    }

    // Check if email already exists
    const [existingEmail] = await pool.execute(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    if (existingEmail.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Email này đã được sử dụng. Vui lòng chọn email khác.'
      });
    }

    // Check if username already exists
    const [existingUsername] = await pool.execute(
      'SELECT id FROM users WHERE username = ?',
      [email]
    );

    if (existingUsername.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Tên đăng nhập này đã được sử dụng. Vui lòng chọn tên khác.'
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user (using username as email for now, full_name as name)
    const [result] = await pool.execute(
      'INSERT INTO users (username, email, full_name, phone, password) VALUES (?, ?, ?, ?, ?)',
      [email, email, name, phone || null, hashedPassword]
    );

    // Append to SQL file
    const userDataForSQL = {
      username: email,
      password: hashedPassword,
      email: email,
      full_name: name,
      phone: phone || null,
      avatar: null
    };
    
    try {
      appendUserToSQL(userDataForSQL);
      console.log('✅ User data appended to keyhub.sql');
    } catch (error) {
      console.error('❌ Error appending to SQL file:', error.message);
    }

    // Generate token
    const token = generateToken(result.insertId);

    // Get user data
    const [newUser] = await pool.execute(
      'SELECT id, username, email, full_name, phone, avatar FROM users WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json({
      success: true,
      message: 'Đăng ký thành công!',
      data: {
        user: newUser[0],
        token
      }
    });

  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    // Find user by email, username, or phone
    const [users] = await pool.execute(
      'SELECT id, username, email, full_name, phone, avatar, password FROM users WHERE email = ? OR username = ? OR phone = ?',
      [email, email, email]
    );

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Email, số điện thoại hoặc tên đăng nhập không tồn tại'
      });
    }

    const user = users[0];

    // Verify password (support both plain text and bcrypt)
    let isPasswordValid = false;
    
    // Check if password is bcrypt hash (starts with $2a$ or $2b$)
    if (user.password.startsWith('$2a$') || user.password.startsWith('$2b$')) {
      // It's a bcrypt hash, use bcrypt.compare
      isPasswordValid = await bcrypt.compare(password, user.password);
    } else {
      // It's plain text, compare directly
      isPasswordValid = password === user.password;
    }
    
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Mật khẩu không đúng'
      });
    }

    // Generate token
    const token = generateToken(user.id);

    // Remove password from response
    delete user.password;

    res.json({
      success: true,
      message: 'Đăng nhập thành công!',
      data: {
        user,
        token
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get current user
router.get('/me', authenticateToken, async (req, res) => {
  try {
    res.json({
      success: true,
      data: {
        user: req.user
      }
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Update user profile
router.put('/profile', authenticateToken, async (req, res) => {
  try {
    const { name, email, phone, avatar } = req.body;
    const userId = req.user.id;
    
    console.log('📝 Update profile request:', { name, email, phone, avatar, userId });

    // Validation
    if (!name || !email) {
      return res.status(400).json({
        success: false,
        message: 'Name and email are required'
      });
    }

    // Check if email is already used by another user
    const [existingUsers] = await pool.execute(
      'SELECT id FROM users WHERE email = ? AND id != ?',
      [email, userId]
    );

    if (existingUsers.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Email is already used by another user'
      });
    }

    // Update user profile
    console.log('📝 Updating user profile in database...');
    const [result] = await pool.execute(
      'UPDATE users SET full_name = ?, email = ?, phone = ?, avatar = ? WHERE id = ?',
      [name, email, phone || null, avatar, userId]
    );
    console.log('📝 Update result:', result);

    // Append avatar update to SQL file
    if (avatar) {
      try {
        const updateSQL = `UPDATE users SET avatar = '${avatar}' WHERE id = ${userId};`;
        const fs = require('fs');
        const path = require('path');
        const sqlFilePath = path.join(__dirname, '../scripts/keyhub.sql');
        
        if (fs.existsSync(sqlFilePath)) {
          const sqlContent = fs.readFileSync(sqlFilePath, 'utf8');
          fs.writeFileSync(sqlFilePath, sqlContent + updateSQL + '\n', 'utf8');
          console.log('✅ Avatar update appended to keyhub.sql');
        }
      } catch (error) {
        console.error('❌ Error appending avatar update to SQL file:', error.message);
      }
    }

    // Get updated user data
    console.log('📝 Getting updated user data...');
    const [updatedUser] = await pool.execute(
      'SELECT id, username, email, full_name, phone, avatar FROM users WHERE id = ?',
      [userId]
    );
    console.log('📝 Updated user data:', updatedUser[0]);

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        user: updatedUser[0]
      }
    });

  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Logout (client-side token removal)
router.post('/logout', authenticateToken, (req, res) => {
  res.json({
    success: true,
    message: 'Logout successful'
  });
});

module.exports = router;
