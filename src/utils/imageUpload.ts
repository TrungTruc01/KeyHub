import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = 'http://192.168.2.3:3000/api';

export const uploadImage = async (imageUri: string): Promise<string | null> => {
  try {
    console.log('📤 Starting image upload...');
    console.log('📤 Image URI:', imageUri);
    
    const token = await AsyncStorage.getItem('token');
    if (!token) {
      throw new Error('No authentication token');
    }

    // Create FormData
    const formData = new FormData();
    formData.append('avatar', {
      uri: imageUri,
      type: 'image/jpeg',
      name: 'avatar.jpg',
    } as any);

    console.log('📤 FormData created, uploading...');

    // Upload image
    const response = await fetch(`${API_BASE_URL}/upload/avatar`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        // Don't set Content-Type for FormData, let fetch set it automatically
      },
      body: formData,
    });

    console.log('📤 Upload response status:', response.status);
    
    const data = await response.json();
    console.log('📤 Upload response data:', data);
    
    if (data.success) {
      // Return full URL
      const fullUrl = `http://192.168.2.3:3000${data.data.url}`;
      console.log('✅ Upload successful, URL:', fullUrl);
      return fullUrl;
    } else {
      throw new Error(data.message || 'Upload failed');
    }
  } catch (error) {
    console.error('❌ Upload image error:', error);
    return null;
  }
};

export const getImageUrl = (imagePath: string | null | undefined): string | null => {
  // Handle null, undefined, or empty string
  if (!imagePath || imagePath.trim() === '') {
    return null;
  }
  
  // If it's already a full URL, return as is
  if (imagePath.startsWith('http')) {
    return imagePath;
  }
  
  // If it's a relative path, make it absolute
  return `http://192.168.2.3:3000${imagePath}`;
};
