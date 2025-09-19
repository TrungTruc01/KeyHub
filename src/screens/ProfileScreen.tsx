import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Alert, 
  Image,
  TextInput,
  Modal
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { uploadImage, getImageUrl } from '../utils/imageUpload';
import { wp, hp, fp, getResponsivePadding } from '../utils/responsive';

type RootStackParamList = {
  Main: undefined;
  Wishlist: undefined;
};

type ProfileScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Main'>;

const ProfileScreen: React.FC = () => {
  const navigation = useNavigation<ProfileScreenNavigationProp>();
  const { state } = useApp();
  const { user, logout, updateProfile, isLoading } = useAuth();
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [userAvatar, setUserAvatar] = useState<string | null>(user?.avatar || null);
  const [imageRetryCount, setImageRetryCount] = useState(0);

  // Update userAvatar when user changes
  React.useEffect(() => {
    const avatar = user?.avatar;
    console.log('🔄 Updating userAvatar from user.avatar:', avatar);
    const newAvatar = avatar && avatar.trim() !== '' ? avatar : null;
    console.log('🔄 Setting userAvatar to:', newAvatar);
    setUserAvatar(newAvatar);
  }, [user?.avatar]);

  // Debug log user data
  console.log('👤 ProfileScreen user data:', user);
  console.log('👤 ProfileScreen user phone:', user?.phone);
  console.log('👤 ProfileScreen userAvatar:', userAvatar);
  console.log('👤 ProfileScreen avatar URL:', userAvatar ? getImageUrl(userAvatar) : 'No avatar');
  
  // Get avatar image source
  const getAvatarSource = () => {
    // If userAvatar is a local file path (starts with file://)
    if (userAvatar && userAvatar.startsWith('file://')) {
      console.log('🖼️ Using local file:', userAvatar);
      return { uri: userAvatar };
    }
    
    // If userAvatar is a server path (starts with /uploads/)
    if (userAvatar && userAvatar.startsWith('/uploads/')) {
      const serverUrl = `http://192.168.2.3:3000${userAvatar}`;
      console.log('🖼️ Using server URL:', serverUrl);
      return { uri: serverUrl };
    }
    
    // If userAvatar is a full URL
    if (userAvatar && userAvatar.startsWith('http')) {
      // Add cache busting parameter
      const separator = userAvatar.includes('?') ? '&' : '?';
      const urlWithCacheBust = `${userAvatar}${separator}t=${Date.now()}`;
      console.log('🖼️ Using full URL with cache bust:', urlWithCacheBust);
      return { uri: urlWithCacheBust };
    }
    
    // Fallback to placeholder
    const placeholder = 'https://via.placeholder.com/100x100/007AFF/FFFFFF?text=' + (user?.name?.charAt(0) || 'U');
    console.log('🖼️ Using placeholder:', placeholder);
    return { uri: placeholder };
  };

  const avatarSource = getAvatarSource();
  console.log('🖼️ Final avatar source:', avatarSource);

  const handleEditProfile = () => {
    setEditName(user?.name || '');
    setEditEmail(user?.email || '');
    setEditPhone(user?.phone || '');
    setIsEditModalVisible(true);
  };

  const handleImagePicker = () => {
    Alert.alert(
      'Chọn ảnh đại diện',
      'Bạn muốn chọn ảnh từ đâu?',
      [
        { text: 'Hủy', style: 'cancel' },
        { text: 'Thư viện ảnh', onPress: pickImageFromLibrary },
        { text: 'Chụp ảnh', onPress: takePhoto },
      ]
    );
  };

  const pickImageFromLibrary = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Lỗi', 'Cần quyền truy cập thư viện ảnh');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const imageUri = result.assets[0].uri;
        console.log('📸 Selected image URI:', imageUri);
        
        // Validate image URI
        if (!imageUri || imageUri.trim() === '') {
          Alert.alert('Lỗi', 'Không thể lấy ảnh đã chọn');
          return;
        }
        
        console.log('📸 Setting userAvatar to local URI:', imageUri);
        setUserAvatar(imageUri);
        
        // Upload ảnh lên server
        console.log('📤 Starting upload to server...');
        const uploadedUrl = await uploadImage(imageUri);
        console.log('📤 Upload result:', uploadedUrl);
        
        if (uploadedUrl && uploadedUrl.trim() !== '') {
          console.log('💾 Saving avatar URL to database:', uploadedUrl);
          // Lưu URL ảnh vào database
          const success = await updateProfile(user?.name || '', user?.email || '', user?.phone || '', uploadedUrl);
          console.log('💾 Database save result:', success);
          if (success) {
            // Update userAvatar to server path for future use
            setUserAvatar(uploadedUrl);
            Alert.alert('Thành công', 'Ảnh đại diện đã được cập nhật và lưu!');
          } else {
            Alert.alert('Lỗi', 'Không thể lưu ảnh đại diện');
          }
        } else {
          Alert.alert('Lỗi', 'Không thể upload ảnh lên server');
        }
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Lỗi', 'Không thể chọn ảnh');
    }
  };

  const takePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Lỗi', 'Cần quyền truy cập camera');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const imageUri = result.assets[0].uri;
        console.log('📸 Selected image URI:', imageUri);
        
        // Validate image URI
        if (!imageUri || imageUri.trim() === '') {
          Alert.alert('Lỗi', 'Không thể lấy ảnh đã chọn');
          return;
        }
        
        console.log('📸 Setting userAvatar to local URI:', imageUri);
        setUserAvatar(imageUri);
        
        // Upload ảnh lên server
        console.log('📤 Starting upload to server...');
        const uploadedUrl = await uploadImage(imageUri);
        console.log('📤 Upload result:', uploadedUrl);
        
        if (uploadedUrl && uploadedUrl.trim() !== '') {
          console.log('💾 Saving avatar URL to database:', uploadedUrl);
          // Lưu URL ảnh vào database
          const success = await updateProfile(user?.name || '', user?.email || '', user?.phone || '', uploadedUrl);
          console.log('💾 Database save result:', success);
          if (success) {
            // Update userAvatar to server path for future use
            setUserAvatar(uploadedUrl);
            Alert.alert('Thành công', 'Ảnh đại diện đã được cập nhật và lưu!');
          } else {
            Alert.alert('Lỗi', 'Không thể lưu ảnh đại diện');
          }
        } else {
          Alert.alert('Lỗi', 'Không thể upload ảnh lên server');
        }
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Lỗi', 'Không thể chụp ảnh');
    }
  };

  const handleSaveProfile = async () => {
    if (!editName.trim() || !editEmail.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập đầy đủ thông tin');
      return;
    }

    const success = await updateProfile(editName, editEmail, editPhone, userAvatar || undefined);
    if (success) {
      Alert.alert('Thành công', 'Cập nhật thông tin thành công!');
      setIsEditModalVisible(false);
    } else {
      Alert.alert('Lỗi', 'Cập nhật thông tin thất bại. Vui lòng thử lại.');
    }
  };

  const handleOrderHistory = () => {
    Alert.alert('Lịch sử đơn hàng', 'Tính năng đang được phát triển');
  };

  const handleWishlist = () => {
    navigation.navigate('Wishlist');
  };

  const handleLogout = () => {
    Alert.alert(
      'Đăng xuất',
      'Bạn có chắc chắn muốn đăng xuất?',
      [
        { text: 'Hủy', style: 'cancel' },
        { 
          text: 'Đăng xuất', 
          style: 'destructive',
          onPress: async () => {
            try {
              await logout();
              // Navigation will be handled automatically by AuthContext
            } catch (error) {
              Alert.alert('Lỗi', 'Có lỗi xảy ra khi đăng xuất');
            }
          }
        }
      ]
    );
  };

  const menuItems = [
    {
      id: '1',
      title: 'Chỉnh sửa thông tin',
      icon: '✏️',
      onPress: handleEditProfile,
    },
    {
      id: '2',
      title: 'Danh sách yêu thích',
      icon: '❤️',
      onPress: handleWishlist,
      badge: state.wishlist.length > 0 ? state.wishlist.length : null,
    },
    {
      id: '3',
      title: 'Lịch sử đơn hàng',
      icon: '📦',
      onPress: handleOrderHistory,
    },
    {
      id: '4',
      title: 'Thông báo',
      icon: '🔔',
      onPress: () => Alert.alert('Thông báo', 'Tính năng đang được phát triển'),
    },
    {
      id: '5',
      title: 'Hỗ trợ',
      icon: '💬',
      onPress: () => Alert.alert('Hỗ trợ', 'Tính năng đang được phát triển'),
    },
    {
      id: '6',
      title: 'Cài đặt',
      icon: '⚙️',
      onPress: () => Alert.alert('Cài đặt', 'Tính năng đang được phát triển'),
    },
  ];

  return (
    <SafeAreaView style={styles.container} edges={[]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{"Tài khoản"}</Text>
      </View>
      
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* User Info */}
        <View style={styles.userSection}>
          <View style={styles.userInfo}>
            <TouchableOpacity onPress={handleImagePicker} style={styles.avatarContainer}>
              <Image
                source={avatarSource}
                style={styles.avatar}
                onError={(error) => {
                  console.log('❌ Image load error:', error.nativeEvent.error);
                  console.log('❌ Failed source:', avatarSource);
                  console.log('❌ User avatar value:', userAvatar);
                  console.log('❌ Retry count:', imageRetryCount);
                  
                  // Retry logic
                  if (imageRetryCount < 2) {
                    console.log('🔄 Retrying image load...');
                    setImageRetryCount(prev => prev + 1);
                    // Force re-render by updating timestamp
                    setTimeout(() => {
                      setUserAvatar(prev => prev ? `${prev}?retry=${Date.now()}` : null);
                    }, 1000);
                  } else {
                    console.log('❌ Max retries reached, using placeholder');
                    setUserAvatar(null);
                    setImageRetryCount(0);
                  }
                }}
                onLoad={() => {
                  console.log('✅ Image loaded successfully:', avatarSource);
                  setImageRetryCount(0); // Reset retry count on successful load
                }}
                onLoadStart={() => {
                  console.log('🔄 Starting to load image:', avatarSource);
                }}
                onLoadEnd={() => {
                  console.log('🏁 Finished loading image:', avatarSource);
                }}
              />
              <View style={styles.avatarOverlay}>
                <Text style={styles.avatarOverlayText}>📷</Text>
              </View>
            </TouchableOpacity>
            <View style={styles.userDetails}>
              <Text style={styles.userName}>{user?.name || 'Chưa có tên'}</Text>
              <Text style={styles.userEmail}>{user?.email || 'Chưa có email'}</Text>
              {user?.phone && <Text style={styles.userPhone}>{user.phone}</Text>}
            </View>
          </View>
          <TouchableOpacity
            onPress={handleEditProfile}
            style={styles.editButton}
          >
            <Text style={styles.editButtonText}>{"Chỉnh sửa"}</Text>
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <View style={styles.statsSection}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{"0"}</Text>
            <Text style={styles.statLabel}>{"Đơn hàng"}</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{String(state.wishlist.length)}</Text>
            <Text style={styles.statLabel}>{"Yêu thích"}</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{"0"}</Text>
            <Text style={styles.statLabel}>{"Đánh giá"}</Text>
          </View>
        </View>

        {/* Menu Items */}
        <View style={styles.menuSection}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={item.id}
              onPress={item.onPress}
              style={[
                styles.menuItem,
                index < menuItems.length - 1 && styles.menuItemBorder
              ]}
            >
              <View style={styles.menuItemLeft}>
                <Text style={styles.menuIcon}>{String(item.icon)}</Text>
                <Text style={styles.menuTitle}>{String(item.title)}</Text>
              </View>
              <View style={styles.menuItemRight}>
                {item.badge && item.badge > 0 && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{String(item.badge)}</Text>
                  </View>
                )}
                <Text style={styles.menuArrow}>{"›"}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* App Info */}
        <View style={styles.appInfoSection}>
          <Text style={styles.appName}>{"KeyHub"}</Text>
          <Text style={styles.appVersion}>{"Version 1.0.0"}</Text>
          <Text style={styles.appDescription}>
            {"Ứng dụng mua sắm bàn phím cơ cao cấp"}
          </Text>
        </View>

        {/* Logout */}
        <View style={styles.logoutSection}>
          <TouchableOpacity
            onPress={handleLogout}
            style={styles.logoutButton}
          >
            <Text style={styles.logoutButtonText}>{"Đăng xuất"}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Edit Profile Modal */}
      <Modal
        visible={isEditModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsEditModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Chỉnh sửa thông tin</Text>
            
            <TextInput
              style={styles.modalInput}
              placeholder="Họ và tên"
              value={editName}
              onChangeText={setEditName}
            />
            
            <TextInput
              style={styles.modalInput}
              placeholder="Email"
              value={editEmail}
              onChangeText={setEditEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            
            <TextInput
              style={styles.modalInput}
              placeholder="Số điện thoại (tùy chọn)"
              value={editPhone}
              onChangeText={setEditPhone}
              keyboardType="phone-pad"
              autoCapitalize="none"
            />
            
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={() => setIsEditModalVisible(false)}
              >
                <Text style={styles.modalCancelButtonText}>Hủy</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.modalSaveButton}
                onPress={handleSaveProfile}
                disabled={isLoading}
              >
                <Text style={styles.modalSaveButtonText}>
                  {isLoading ? 'Đang lưu...' : 'Lưu'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    backgroundColor: '#ffffff',
    paddingHorizontal: getResponsivePadding(16),
    paddingTop: getResponsivePadding(16),
    paddingBottom: getResponsivePadding(12),
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  headerTitle: {
    fontSize: fp(20),
    fontWeight: 'bold',
    color: '#1e293b',
  },
  scrollView: {
    flex: 1,
  },
  userSection: {
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    padding: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 16,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  avatarOverlay: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#3b82f6',
    borderRadius: 15,
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  avatarOverlayText: {
    fontSize: 12,
    color: '#ffffff',
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 2,
  },
  userPhone: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 2,
  },
  editButton: {
    backgroundColor: '#00ff41',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  editButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  statsSection: {
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    padding: 20,
    flexDirection: 'row',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#00ff41',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#64748b',
  },
  statDivider: {
    width: 1,
    backgroundColor: '#e2e8f0',
    marginHorizontal: 16,
  },
  menuSection: {
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
  },
  menuItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  menuIcon: {
    fontSize: 20,
    marginRight: 16,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
  },
  menuItemRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  badge: {
    backgroundColor: '#ef4444',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  badgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  menuArrow: {
    fontSize: 20,
    color: '#94a3b8',
  },
  appInfoSection: {
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  appName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 4,
  },
  appVersion: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 8,
  },
  appDescription: {
    fontSize: 12,
    color: '#94a3b8',
    textAlign: 'center',
  },
  logoutSection: {
    marginHorizontal: 16,
    marginTop: 16,
  },
  logoutButton: {
    backgroundColor: '#ef4444',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  logoutButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  bottomSpacer: {
    height: 100, // Space for tab bar
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    width: wp(90),
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: fp(18),
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 20,
    textAlign: 'center',
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: fp(16),
    marginBottom: 16,
    backgroundColor: '#ffffff',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  modalCancelButton: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    borderRadius: 8,
    paddingVertical: 12,
    marginRight: 8,
    alignItems: 'center',
  },
  modalCancelButtonText: {
    fontSize: fp(16),
    fontWeight: '600',
    color: '#64748b',
  },
  modalSaveButton: {
    flex: 1,
    backgroundColor: '#3b82f6',
    borderRadius: 8,
    paddingVertical: 12,
    marginLeft: 8,
    alignItems: 'center',
  },
  modalSaveButtonText: {
    fontSize: fp(16),
    fontWeight: '600',
    color: '#ffffff',
  },
});

export default ProfileScreen;