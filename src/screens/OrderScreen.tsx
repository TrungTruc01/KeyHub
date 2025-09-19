import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Alert, 
  Image 
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { useLocation } from '../hooks/useLocation';
import { wp, hp, fp, getResponsivePadding } from '../utils/responsive';
import { SafeAreaView } from 'react-native-safe-area-context';

type RootStackParamList = {
  Main: undefined;
  Order: undefined;
  Payment: undefined;
};

type OrderScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Order'>;

const OrderScreen: React.FC = () => {
  const navigation = useNavigation<OrderScreenNavigationProp>();
  const { state } = useApp();
  const { user, isAuthenticated } = useAuth();
  const { location, isLoading: locationLoading, getLocationString, getShortLocationString } = useLocation();

  // Debug log user data
  console.log('🛒 OrderScreen user data:', user);
  console.log('🛒 OrderScreen isAuthenticated:', isAuthenticated);
  console.log('🛒 OrderScreen cart items:', state.cart?.length || 0);
  console.log('🛒 OrderScreen user phone:', user?.phone);

  const handlePayment = () => {
    navigation.navigate('Payment');
  };

  const createOrder = () => {
    try {
      // Check if cart is empty
      if (!state.cart || state.cart.length === 0) {
        Alert.alert('Lỗi', 'Giỏ hàng trống. Vui lòng thêm sản phẩm trước khi đặt hàng.');
        return;
      }

      // Simply navigate to payment screen
      // The actual order creation will happen in PaymentScreen
      console.log('🛒 Navigating to PaymentScreen...');
      console.log('🛒 Cart items:', state.cart.length);
      navigation.navigate('Payment');
    } catch (error) {
      console.error('Navigation error:', error);
      Alert.alert('Lỗi', 'Không thể chuyển đến trang thanh toán');
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(price);
  };

  const subtotal = state.cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const shipping = 30000;
  const total = subtotal + shipping;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Xác nhận đơn hàng</Text>
      </View>
      
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Shipping Address */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Địa chỉ giao hàng</Text>
          <View style={styles.addressContainer}>
            <View style={styles.addressHeader}>
              <Text style={styles.addressIcon}>📍</Text>
              <View style={styles.addressInfo}>
                <Text style={styles.customerName}>
                  {isAuthenticated && user ? user.name : 'Người dùng'}
                </Text>
                <Text style={styles.customerPhone}>
                  {isAuthenticated && user ? user.email : 'user@example.com'}
                </Text>
                {user?.phone && (
                  <Text style={styles.customerPhone}>{user.phone}</Text>
                )}
              </View>
              <TouchableOpacity style={styles.changeButton}>
                <Text style={styles.changeButtonText}>Thay đổi</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.addressText}>
              {locationLoading ? 'Đang lấy vị trí...' : getLocationString()}
            </Text>
          </View>
        </View>

        {/* Order Items */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sản phẩm đặt mua</Text>
          {state.cart.map((item) => (
            <View key={item.id} style={styles.orderItem}>
              <Image
                source={{ uri: item.product.image || 'https://via.placeholder.com/80x80/CCCCCC/666666?text=No+Image' }}
                style={styles.itemImage}
                onError={(error) => {
                  console.log('❌ OrderScreen image load error:', error.nativeEvent.error);
                }}
              />
              <View style={styles.itemInfo}>
                <Text style={styles.itemName} numberOfLines={2}>
                  {item.product.name}
                </Text>
                <Text style={styles.itemQuantity}>Số lượng: {item.quantity}</Text>
                <Text style={styles.itemPrice}>
                  {formatPrice(item.product.price)}
                </Text>
              </View>
              <Text style={styles.itemTotal}>
                {formatPrice(item.product.price * item.quantity)}
              </Text>
            </View>
          ))}
        </View>

        {/* Payment Method */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Phương thức thanh toán</Text>
          <TouchableOpacity style={styles.paymentMethod}>
            <View style={styles.paymentInfo}>
              <Text style={styles.paymentIcon}>💰</Text>
              <View>
                <Text style={styles.paymentName}>Thanh toán khi nhận hàng</Text>
                <Text style={styles.paymentDescription}>COD - Trả tiền mặt khi nhận hàng</Text>
              </View>
            </View>
            <Text style={styles.paymentArrow}>›</Text>
          </TouchableOpacity>
        </View>

        {/* Order Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Tóm tắt đơn hàng</Text>
          <View style={styles.summaryContainer}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Tạm tính:</Text>
              <Text style={styles.summaryValue}>{formatPrice(subtotal)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Phí vận chuyển:</Text>
              <Text style={styles.summaryValue}>{formatPrice(shipping)}</Text>
            </View>
            <View style={[styles.summaryRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Tổng cộng:</Text>
              <Text style={styles.totalValue}>{formatPrice(total)}</Text>
            </View>
          </View>
        </View>

        {/* Order Notes */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Ghi chú đơn hàng</Text>
          <View style={styles.notesContainer}>
            <Text style={styles.notesPlaceholder}>
              Thêm ghi chú cho đơn hàng (tùy chọn)
            </Text>
          </View>
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Bottom Actions */}
      <View style={styles.bottomActions}>
        <View style={styles.totalContainer}>
          <Text style={styles.totalText}>Tổng: {formatPrice(total)}</Text>
        </View>
        <TouchableOpacity
          onPress={createOrder}
          style={styles.paymentButton}
        >
          <Text style={styles.paymentButtonText}>Xác nhận đơn hàng</Text>
        </TouchableOpacity>
      </View>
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
    paddingTop: getResponsivePadding(4),
    paddingBottom: getResponsivePadding(12),
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  scrollView: {
    flex: 1,
  },
  section: {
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 16,
  },
  addressContainer: {
    gap: 12,
  },
  addressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  addressIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  addressInfo: {
    flex: 1,
  },
  customerName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 2,
  },
  customerPhone: {
    fontSize: 14,
    color: '#64748b',
  },
  changeButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#f1f5f9',
    borderRadius: 6,
  },
  changeButtonText: {
    fontSize: 12,
    color: '#00ff41',
    fontWeight: '600',
  },
  addressText: {
    fontSize: 14,
    color: '#64748b',
    lineHeight: 20,
    marginLeft: 32,
  },
  orderItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  itemImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 12,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 4,
    lineHeight: 18,
  },
  itemQuantity: {
    fontSize: 12,
    color: '#64748b',
    marginBottom: 4,
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: '600',
    color: '#00ff41',
  },
  itemTotal: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  paymentMethod: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#f8fafc',
    borderRadius: 8,
  },
  paymentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  paymentIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  paymentName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 2,
  },
  paymentDescription: {
    fontSize: 12,
    color: '#64748b',
  },
  paymentArrow: {
    fontSize: 20,
    color: '#94a3b8',
  },
  summaryContainer: {
    gap: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 16,
    color: '#64748b',
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    paddingTop: 12,
    marginTop: 8,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#00ff41',
  },
  notesContainer: {
    padding: 16,
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  notesPlaceholder: {
    fontSize: 14,
    color: '#94a3b8',
  },
  bottomSpacer: {
    height: 100,
  },
  bottomActions: {
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  totalContainer: {
    flex: 1,
  },
  totalText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  paymentButton: {
    backgroundColor: '#00ff41',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 12,
  },
  paymentButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default OrderScreen;