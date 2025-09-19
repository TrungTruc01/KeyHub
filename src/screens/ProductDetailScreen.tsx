import React, { useState } from 'react';
import { 
  View, 
  Text, 
  Image, 
  ScrollView, 
  TouchableOpacity, 
  Alert, 
  StyleSheet,
  Dimensions 
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';

import { useApp } from '../context/AppContext';
import { Product } from '../types';
import { wp, hp, fp, getResponsivePadding } from '../utils/responsive';
import { SafeAreaView } from 'react-native-safe-area-context';

type RootStackParamList = {
  Main: undefined;
  ProductDetail: { product: Product };
  Order: undefined;
};

type ProductDetailScreenRouteProp = RouteProp<RootStackParamList, 'ProductDetail'>;
type ProductDetailScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'ProductDetail'>;

const { width } = Dimensions.get('window');

const ProductDetailScreen: React.FC = () => {
  const route = useRoute<ProductDetailScreenRouteProp>();
  const navigation = useNavigation<ProductDetailScreenNavigationProp>();
  const { state, dispatch } = useApp();
  const { product } = route.params;
  const [quantity, setQuantity] = useState(1);

  const isInWishlist = state.wishlist.some(item => item.id === product.id);
  const cartItem = state.cart.find(item => item.product.id === product.id);

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      dispatch({ type: 'ADD_TO_CART', payload: product });
    }
    Alert.alert('Thành công', `Đã thêm ${quantity} sản phẩm vào giỏ hàng`);
  };

  const handleToggleWishlist = () => {
    if (isInWishlist) {
      dispatch({ type: 'REMOVE_FROM_WISHLIST', payload: product.id });
      Alert.alert('Đã xóa', 'Đã xóa khỏi danh sách yêu thích');
    } else {
      dispatch({ type: 'ADD_TO_WISHLIST', payload: product });
      Alert.alert('Đã thêm', 'Đã thêm vào danh sách yêu thích');
    }
  };

  const handleBuyNow = () => {
    if (!cartItem) {
      for (let i = 0; i < quantity; i++) {
        dispatch({ type: 'ADD_TO_CART', payload: product });
      }
    }
    navigation.navigate('Order');
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(price);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Chi tiết sản phẩm</Text>
        <TouchableOpacity onPress={handleToggleWishlist} style={styles.wishlistButton}>
          <Text style={[styles.wishlistIcon, isInWishlist && styles.wishlistActive]}>
            {isInWishlist ? '❤️' : '🤍'}
          </Text>
        </TouchableOpacity>
      </View>
      
      <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollView}>
        {/* Product Image */}
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: product.image || 'https://via.placeholder.com/300x300/CCCCCC/666666?text=No+Image' }}
            style={styles.productImage}
            resizeMode="cover"
            onError={(error) => {
              console.log('❌ ProductDetailScreen image load error:', error.nativeEvent.error);
            }}
          />
        </View>

        {/* Product Info */}
        <View style={styles.infoContainer}>
          <Text style={styles.productName}>{product.name}</Text>
          
          <View style={styles.ratingContainer}>
            <View style={styles.ratingRow}>
              <Text style={styles.star}>⭐</Text>
              <Text style={styles.ratingText}>{product.rating}</Text>
              <Text style={styles.reviewText}>({product.reviews} đánh giá)</Text>
            </View>
          </View>

          <View style={styles.priceContainer}>
            <Text style={styles.price}>
              {formatPrice(product.price)}
            </Text>
            {product.originalPrice && (
              <Text style={styles.originalPrice}>
                {formatPrice(product.originalPrice)}
              </Text>
            )}
          </View>

          <Text style={styles.description}>
            {product.description}
          </Text>
        </View>

        {/* Quantity Selector */}
        <View style={styles.quantityContainer}>
          <Text style={styles.quantityLabel}>Số lượng:</Text>
          <View style={styles.quantitySelector}>
            <TouchableOpacity
              onPress={() => setQuantity(Math.max(1, quantity - 1))}
              style={styles.quantityButton}
            >
              <Text style={styles.quantityButtonText}>-</Text>
            </TouchableOpacity>
            <Text style={styles.quantityText}>{quantity}</Text>
            <TouchableOpacity
              onPress={() => setQuantity(quantity + 1)}
              style={styles.quantityButton}
            >
              <Text style={styles.quantityButtonText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Product Features */}
        <View style={styles.featuresContainer}>
          <Text style={styles.featuresTitle}>Thông số kỹ thuật</Text>
          <View style={styles.featuresList}>
            <View style={styles.featureRow}>
              <Text style={styles.featureLabel}>Loại:</Text>
              <Text style={styles.featureValue}>Bàn phím cơ</Text>
            </View>
            <View style={styles.featureRow}>
              <Text style={styles.featureLabel}>Kết nối:</Text>
              <Text style={styles.featureValue}>USB-C / Bluetooth</Text>
            </View>
            <View style={styles.featureRow}>
              <Text style={styles.featureLabel}>Switch:</Text>
              <Text style={styles.featureValue}>Gateron / Cherry MX</Text>
            </View>
            <View style={styles.featureRow}>
              <Text style={styles.featureLabel}>Layout:</Text>
              <Text style={styles.featureValue}>75% / 60% / Full-size</Text>
            </View>
            <View style={styles.featureRow}>
              <Text style={styles.featureLabel}>Tình trạng:</Text>
              <Text style={[styles.featureValue, styles.inStock]}>
                {product.inStock ? 'Còn hàng' : 'Hết hàng'}
              </Text>
            </View>
          </View>
        </View>

        {/* Reviews Section */}
        <View style={styles.reviewsContainer}>
          <Text style={styles.reviewsTitle}>Đánh giá sản phẩm</Text>
          <View style={styles.reviewSummary}>
            <View style={styles.ratingSummary}>
              <Text style={styles.ratingNumber}>{product.rating}</Text>
              <View style={styles.starsContainer}>
                <Text style={styles.star}>⭐</Text>
                <Text style={styles.star}>⭐</Text>
                <Text style={styles.star}>⭐</Text>
                <Text style={styles.star}>⭐</Text>
                <Text style={styles.star}>⭐</Text>
              </View>
              <Text style={styles.reviewCount}>{product.reviews} đánh giá</Text>
            </View>
          </View>
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Bottom Actions */}
      <View style={styles.bottomActions}>
        <View style={styles.actionButtons}>
          <TouchableOpacity
            onPress={handleAddToCart}
            style={styles.addToCartButton}
          >
            <Text style={styles.addToCartText}>Thêm vào giỏ</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleBuyNow}
            style={styles.buyNowButton}
          >
            <Text style={styles.buyNowText}>Mua ngay</Text>
          </TouchableOpacity>
        </View>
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
    paddingTop: getResponsivePadding(4), // Reduced from 16 to 8
    paddingBottom: getResponsivePadding(12),
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backButton: {
    padding: 8,
  },
  backIcon: {
    fontSize: 20,
    color: '#64748b',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
    flex: 1,
    textAlign: 'center',
  },
  wishlistButton: {
    padding: 8,
  },
  wishlistIcon: {
    fontSize: 20,
    color: '#94a3b8',
  },
  wishlistActive: {
    color: '#ef4444',
  },
  scrollView: {
    flex: 1,
  },
  imageContainer: {
    backgroundColor: 'white',
    marginTop: 16,
    marginHorizontal: 16,
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  productImage: {
    width: '100%',
    height: 300,
  },
  infoContainer: {
    backgroundColor: 'white',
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
  productName: {
    color: '#1e293b',
    fontWeight: 'bold',
    fontSize: 22,
    marginBottom: 12,
    lineHeight: 28,
  },
  ratingContainer: {
    marginBottom: 16,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  star: {
    fontSize: 16,
    marginRight: 4,
  },
  ratingText: {
    color: '#64748b',
    fontSize: 16,
    marginRight: 8,
  },
  reviewText: {
    color: '#94a3b8',
    fontSize: 16,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    flexWrap: 'wrap',
  },
  price: {
    color: '#00ff41',
    fontWeight: 'bold',
    fontSize: 28,
    marginRight: 12,
  },
  originalPrice: {
    color: '#94a3b8',
    fontSize: 20,
    textDecorationLine: 'line-through',
    marginLeft: 8,
  },
  description: {
    color: '#64748b',
    fontSize: 16,
    lineHeight: 24,
  },
  quantityContainer: {
    backgroundColor: 'white',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  quantityLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
  },
  quantitySelector: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quantityButton: {
    width: 36,
    height: 36,
    backgroundColor: '#f1f5f9',
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  quantityText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1e293b',
    marginHorizontal: 20,
  },
  featuresContainer: {
    backgroundColor: 'white',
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
  featuresTitle: {
    color: '#1e293b',
    fontWeight: 'bold',
    fontSize: 18,
    marginBottom: 16,
  },
  featuresList: {
    gap: 12,
  },
  featureRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  featureLabel: {
    color: '#64748b',
    fontSize: 16,
  },
  featureValue: {
    color: '#1e293b',
    fontWeight: '600',
    fontSize: 16,
  },
  inStock: {
    color: '#10b981',
  },
  reviewsContainer: {
    backgroundColor: 'white',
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
  reviewsTitle: {
    color: '#1e293b',
    fontWeight: 'bold',
    fontSize: 18,
    marginBottom: 16,
  },
  reviewSummary: {
    alignItems: 'center',
  },
  ratingSummary: {
    alignItems: 'center',
  },
  ratingNumber: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 8,
  },
  starsContainer: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  reviewCount: {
    color: '#64748b',
    fontSize: 14,
  },
  bottomSpacer: {
    height: 120, // Increased for bottom safe area and action buttons
  },
  bottomActions: {
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    padding: 16,
    paddingBottom: getResponsivePadding(16), // Responsive padding for bottom safe area
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  addToCartButton: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  addToCartText: {
    color: '#1e293b',
    fontWeight: '600',
    fontSize: 16,
  },
  buyNowButton: {
    flex: 1,
    backgroundColor: '#00ff41',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  buyNowText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
  },
});

export default ProductDetailScreen;