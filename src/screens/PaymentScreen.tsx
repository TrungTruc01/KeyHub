import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Alert 
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { useLocation } from '../hooks/useLocation';
import { mockPaymentMethods } from '../data/mockData';
import { wp, hp, fp, getResponsivePadding } from '../utils/responsive';
import { SafeAreaView } from 'react-native-safe-area-context';

type RootStackParamList = {
  Main: undefined;
  Payment: undefined;
};

type PaymentScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Payment'>;

const PaymentScreen: React.FC = () => {
  const navigation = useNavigation<PaymentScreenNavigationProp>();
  const { state, dispatch } = useApp();
  const { user, isAuthenticated } = useAuth();
  const { location, isLoading: locationLoading, getLocationString, getShortLocationString } = useLocation();
  const [selectedMethod, setSelectedMethod] = useState<string>('1');

  // Debug log user data
  console.log('💳 PaymentScreen user data:', user);
  console.log('💳 PaymentScreen isAuthenticated:', isAuthenticated);
  console.log('💳 PaymentScreen cart items:', state.cart?.length || 0);
  console.log('💳 PaymentScreen user phone:', user?.phone);

  const handlePayment = async () => {
    try {
      // Check if cart is empty
      if (!state.cart || state.cart.length === 0) {
        Alert.alert('Lỗi', 'Giỏ hàng trống. Vui lòng thêm sản phẩm trước khi thanh toán.');
        return;
      }

      const orderData = {
        items: state.cart.map(item => ({
          product_id: item.product.id,
          quantity: item.quantity,
          price: item.product.price
        })),
        shipping_address: location ? getLocationString() : "123 Đường ABC, Phường 1, Quận 1, TP.HCM",
        payment_method: selectedMethod,
        total_amount: total
      };

      const token = await AsyncStorage.getItem('token');
      const response = await fetch('http://192.168.2.3:3000/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(orderData),
      });

      const data = await response.json();
      
      if (data.success) {
        dispatch({ type: 'CLEAR_CART' });
        Alert.alert(
          'Thanh toán thành công!',
          'Đơn hàng của bạn đã được xử lý. Cảm ơn bạn đã mua sắm tại KeyHub!',
          [
            { 
              text: 'OK', 
              onPress: () => navigation.navigate('Main')
            }
          ]
        );
      } else {
        Alert.alert('Lỗi', data.message || 'Không thể xử lý thanh toán');
      }
    } catch (error) {
      console.error('Payment error:', error);
      Alert.alert('Lỗi', 'Có lỗi xảy ra khi xử lý thanh toán');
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
        <Text style={styles.headerTitle}>Thanh toán</Text>
      </View>
      
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Order Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Tóm tắt đơn hàng</Text>
          <View style={styles.orderSummary}>
            {state.cart.map((item) => (
              <View key={item.id} style={styles.summaryItem}>
                <Text style={styles.summaryItemName} numberOfLines={1}>
                  {item.product.name} x{item.quantity}
                </Text>
                <Text style={styles.summaryItemPrice}>
                  {formatPrice(item.product.price * item.quantity)}
                </Text>
              </View>
            ))}
            <View style={styles.summaryDivider} />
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

        {/* Payment Methods */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Chọn phương thức thanh toán</Text>
          <View style={styles.paymentMethods}>
            {mockPaymentMethods.map((method) => (
              <TouchableOpacity
                key={method.id}
                onPress={() => setSelectedMethod(method.id)}
                style={[
                  styles.paymentMethod,
                  selectedMethod === method.id && styles.paymentMethodSelected
                ]}
              >
                <View style={styles.paymentMethodInfo}>
                  <Text style={styles.paymentMethodIcon}>{method.icon}</Text>
                  <View style={styles.paymentMethodDetails}>
                    <Text style={styles.paymentMethodName}>{method.name}</Text>
                    <Text style={styles.paymentMethodDescription}>
                      {method.type === 'cod' && 'Thanh toán khi nhận hàng'}
                      {method.type === 'card' && 'Thanh toán bằng thẻ ngân hàng'}
                      {method.type === 'wallet' && 'Thanh toán qua ví điện tử'}
                    </Text>
                  </View>
                </View>
                <View style={[
                  styles.radioButton,
                  selectedMethod === method.id && styles.radioButtonSelected
                ]}>
                  {selectedMethod === method.id && (
                    <View style={styles.radioButtonInner} />
                  )}
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Payment Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Thông tin thanh toán</Text>
          <View style={styles.paymentInfo}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Họ và tên</Text>
              <View style={styles.infoValue}>
                <Text style={styles.infoText}>
                  {isAuthenticated && user ? user.name : 'Người dùng'}
                </Text>
              </View>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Email</Text>
              <View style={styles.infoValue}>
                <Text style={styles.infoText}>
                  {isAuthenticated && user ? user.email : 'user@example.com'}
                </Text>
              </View>
            </View>
            {user?.phone && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Số điện thoại</Text>
                <View style={styles.infoValue}>
                  <Text style={styles.infoText}>{user.phone}</Text>
                </View>
              </View>
            )}
            {!user?.phone && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Số điện thoại</Text>
                <View style={styles.infoValue}>
                  <Text style={styles.infoText}>Chưa có số điện thoại</Text>
                </View>
              </View>
            )}
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Địa chỉ giao hàng</Text>
              <View style={styles.infoValue}>
                <Text style={styles.infoText}>
                  {locationLoading ? 'Đang lấy vị trí...' : getLocationString()}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Security Notice */}
        <View style={styles.section}>
          <View style={styles.securityNotice}>
            <Text style={styles.securityIcon}>🔒</Text>
            <View style={styles.securityText}>
              <Text style={styles.securityTitle}>Thanh toán an toàn</Text>
              <Text style={styles.securityDescription}>
                Thông tin thanh toán của bạn được mã hóa và bảo mật tuyệt đối
              </Text>
            </View>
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
          onPress={handlePayment}
          style={styles.paymentButton}
        >
          <Text style={styles.paymentButtonText}>
            Thanh toán {formatPrice(total)}
          </Text>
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
  orderSummary: {
    gap: 8,
  },
  summaryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryItemName: {
    fontSize: 14,
    color: '#64748b',
    flex: 1,
  },
  summaryItemPrice: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
  },
  summaryDivider: {
    height: 1,
    backgroundColor: '#e2e8f0',
    marginVertical: 8,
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
  paymentMethods: {
    gap: 12,
  },
  paymentMethod: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  paymentMethodSelected: {
    backgroundColor: 'rgba(0, 255, 65, 0.1)',
    borderColor: '#00ff41',
  },
  paymentMethodInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  paymentMethodIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  paymentMethodDetails: {
    flex: 1,
  },
  paymentMethodName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 2,
  },
  paymentMethodDescription: {
    fontSize: 12,
    color: '#64748b',
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#cbd5e1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioButtonSelected: {
    borderColor: '#00ff41',
  },
  radioButtonInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#00ff41',
  },
  paymentInfo: {
    gap: 16,
  },
  infoRow: {
    gap: 8,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
  },
  infoValue: {
    padding: 12,
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  infoText: {
    fontSize: 16,
    color: '#1e293b',
  },
  securityNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'rgba(0, 255, 65, 0.1)',
    borderRadius: 8,
  },
  securityIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  securityText: {
    flex: 1,
  },
  securityTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 4,
  },
  securityDescription: {
    fontSize: 14,
    color: '#64748b',
    lineHeight: 20,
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

export default PaymentScreen;