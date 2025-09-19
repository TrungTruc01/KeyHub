const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Configure multer for different upload types
const createStorage = (uploadType) => {
  return multer.diskStorage({
    destination: (req, file, cb) => {
      const uploadDir = path.join(__dirname, `../uploads/${uploadType}`);
      // Create directory if it doesn't exist
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }
      cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
      // Generate unique filename
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      const userId = req.user ? req.user.id : 'anonymous';
      cb(null, `${uploadType}-${userId}-${uniqueSuffix}${path.extname(file.originalname)}`);
    }
  });
};

// Create different storage configurations
const avatarStorage = createStorage('avatars');
const productStorage = createStorage('products');
const bannerStorage = createStorage('banners');
const tempStorage = createStorage('temp');

// Create multer instances for different upload types
const createUploader = (storage) => {
  return multer({
    storage: storage,
    limits: {
      fileSize: 5 * 1024 * 1024, // 5MB limit
    },
    fileFilter: (req, file, cb) => {
      // Only allow image files
      if (file.mimetype.startsWith('image/')) {
        cb(null, true);
      } else {
        cb(new Error('Only image files are allowed'), false);
      }
    }
  });
};

// Create uploaders for different types
const avatarUpload = createUploader(avatarStorage);
const productUpload = createUploader(productStorage);
const bannerUpload = createUploader(bannerStorage);
const tempUpload = createUploader(tempStorage);

// Error handling middleware for multer
const handleUploadError = (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    console.error('❌ Multer error:', error);
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File too large. Maximum size is 5MB.'
      });
    }
    return res.status(400).json({
      success: false,
      message: 'File upload error: ' + error.message
    });
  } else if (error) {
    console.error('❌ Upload error:', error);
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }
  next();
};

// Upload avatar endpoint
router.post('/avatar', authenticateToken, avatarUpload.single('avatar'), handleUploadError, async (req, res) => {
  try {
    console.log('📤 Upload request received');
    console.log('📤 User ID:', req.user?.id);
    console.log('📤 File:', req.file);
    
    if (!req.file) {
      console.log('❌ No file uploaded');
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    // Generate URL for the uploaded file
    const fileUrl = `/uploads/avatars/${req.file.filename}`;
    
    console.log('✅ File uploaded successfully:', fileUrl);
    
    res.json({
      success: true,
      message: 'Avatar uploaded successfully',
      data: {
        url: fileUrl,
        filename: req.file.filename
      }
    });

  } catch (error) {
    console.error('❌ Upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Upload failed',
      error: error.message
    });
  }
});

// Upload product image endpoint
router.post('/product', authenticateToken, productUpload.single('image'), handleUploadError, async (req, res) => {
  try {
    console.log('📤 Product image upload request received');
    console.log('📤 User ID:', req.user?.id);
    console.log('📤 File:', req.file);
    
    if (!req.file) {
      console.log('❌ No file uploaded');
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const fileUrl = `/uploads/products/${req.file.filename}`;
    console.log('✅ Product image uploaded successfully:', fileUrl);
    
    res.json({
      success: true,
      message: 'Product image uploaded successfully',
      data: {
        url: fileUrl,
        filename: req.file.filename
      }
    });

  } catch (error) {
    console.error('❌ Product image upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Product image upload failed',
      error: error.message
    });
  }
});

// Upload banner image endpoint
router.post('/banner', authenticateToken, bannerUpload.single('image'), handleUploadError, async (req, res) => {
  try {
    console.log('📤 Banner image upload request received');
    console.log('📤 User ID:', req.user?.id);
    console.log('📤 File:', req.file);
    
    if (!req.file) {
      console.log('❌ No file uploaded');
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const fileUrl = `/uploads/banners/${req.file.filename}`;
    console.log('✅ Banner image uploaded successfully:', fileUrl);
    
    res.json({
      success: true,
      message: 'Banner image uploaded successfully',
      data: {
        url: fileUrl,
        filename: req.file.filename
      }
    });

  } catch (error) {
    console.error('❌ Banner image upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Banner image upload failed',
      error: error.message
    });
  }
});

// Upload temporary file endpoint (for preview)
router.post('/temp', tempUpload.single('file'), handleUploadError, async (req, res) => {
  try {
    console.log('📤 Temp file upload request received');
    console.log('📤 File:', req.file);
    
    if (!req.file) {
      console.log('❌ No file uploaded');
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const fileUrl = `/uploads/temp/${req.file.filename}`;
    console.log('✅ Temp file uploaded successfully:', fileUrl);
    
    res.json({
      success: true,
      message: 'Temp file uploaded successfully',
      data: {
        url: fileUrl,
        filename: req.file.filename
      }
    });

  } catch (error) {
    console.error('❌ Temp file upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Temp file upload failed',
      error: error.message
    });
  }
});

// Serve uploaded files
router.use('/uploads', express.static(path.join(__dirname, '../uploads')));

module.exports = router;
