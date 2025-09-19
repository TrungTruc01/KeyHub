import React from 'react';
import { View, Text, Image, TouchableOpacity, Alert } from 'react-native';
import { Product } from '../types';
import { useApp } from '../context/AppContext';

interface ProductCardProps {
  product: Product;
  onPress: () => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onPress }) => {
  const { state, dispatch } = useApp();
  const isInWishlist = state.wishlist.some(item => item.id === product.id);

  const handleAddToCart = () => {
    dispatch({ type: 'ADD_TO_CART', payload: product });
    Alert.alert('Thành công', 'Đã thêm vào giỏ hàng');
  };

  const handleToggleWishlist = () => {
    if (isInWishlist) {
      dispatch({ type: 'REMOVE_FROM_WISHLIST', payload: product.id });
    } else {
      dispatch({ type: 'ADD_TO_WISHLIST', payload: product });
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(price);
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      className="bg-white rounded-xl shadow-sm border border-gray-100 mb-4 overflow-hidden"
    >
      <View className="relative">
        <Image
          source={{ uri: product.image || 'https://via.placeholder.com/200x128/CCCCCC/666666?text=No+Image' }}
          className="w-full h-32 object-cover"
          resizeMode="cover"
          onError={(error) => {
            console.log('❌ ProductCard image load error:', error.nativeEvent.error);
          }}
        />
        <TouchableOpacity
          onPress={handleToggleWishlist}
          className="absolute top-2 right-2 w-8 h-8 bg-white/80 rounded-full items-center justify-center"
        >
          <Text className={`text-lg ${isInWishlist ? 'text-red-500' : 'text-gray-400'}`}>
            {isInWishlist ? '❤️' : '🤍'}
          </Text>
        </TouchableOpacity>
        {product.originalPrice && (
          <View className="absolute top-2 left-2 bg-red-500 px-2 py-1 rounded">
            <Text className="text-white text-xs font-semibold">
              -{Math.round((1 - product.price / product.originalPrice) * 100)}%
            </Text>
          </View>
        )}
      </View>
      
      <View className="p-3">
        <Text className="text-gray-800 font-semibold text-sm mb-1" numberOfLines={2}>
          {product.name}
        </Text>
        
        <View className="flex-row items-center mb-2">
          <View className="flex-row items-center">
            <Text className="text-yellow-500 text-xs">⭐</Text>
            <Text className="text-gray-600 text-xs ml-1">{product.rating}</Text>
            <Text className="text-gray-400 text-xs ml-1">({product.reviews})</Text>
          </View>
        </View>
        
        <View className="flex-row items-center justify-between">
          <View>
            <Text className="text-neon-500 font-bold text-base">
              {formatPrice(product.price)}
            </Text>
            {product.originalPrice && (
              <Text className="text-gray-400 text-xs line-through">
                {formatPrice(product.originalPrice)}
              </Text>
            )}
          </View>
          
          <TouchableOpacity
            onPress={handleAddToCart}
            className="bg-neon-500 px-3 py-1.5 rounded-lg"
          >
            <Text className="text-white text-xs font-semibold">+</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default ProductCard;