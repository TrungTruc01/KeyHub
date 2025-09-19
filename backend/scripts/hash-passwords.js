const bcrypt = require('bcryptjs');

// Hash password "123456"
const hashPassword = async () => {
  try {
    const password = '123456';
    const hashedPassword = await bcrypt.hash(password, 12);
    console.log('Hashed password for "123456":');
    console.log(hashedPassword);
    
    // Test verification
    const isValid = await bcrypt.compare(password, hashedPassword);
    console.log('Verification test:', isValid);
    
    return hashedPassword;
  } catch (error) {
    console.error('Error hashing password:', error);
  }
};

hashPassword();
