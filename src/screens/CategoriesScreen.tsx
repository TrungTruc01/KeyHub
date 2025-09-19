import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  ScrollView,
  Image 
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { mockCategories, mockProducts } from '../data/mockData';
import { Category, Product } from '../types';
import { wp, hp, fp, getResponsivePadding } from '../utils/responsive';
import { SafeAreaView } from 'react-native-safe-area-context';

type RootStackParamList = {
  Main: undefined;
  ProductDetail: { product: Product };
};

type CategoriesScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Main'>;

const CategoriesScreen: React.FC = () => {
  const navigation = useNavigation<CategoriesScreenNavigationProp>();
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);

  const handleCategoryPress = (category: Category) => {
    setSelectedCategory(category);
  };

  const handleProductPress = (product: Product) => {
    navigation.navigate('ProductDetail', { product });
  };

  const getProductsByCategory = (categoryId: string) => {
    return mockProducts.filter(product => {
      switch (categoryId) {
        case '1': return product.category === 'mechanical';
        case '2': return product.category === 'wireless';
        case '3': return product.category === 'mini';
        case '4': return product.category === 'gaming';
        case '5': return product.category === 'wireless';
        case '6': return product.price > 2000000;
        default: return true;
      }
    });
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(price);
  };

  const renderCategory = ({ item }: { item: Category }) => (
    <TouchableOpacity
      style={styles.categoryCard}
      onPress={() => handleCategoryPress(item)}
    >
      <View style={styles.categoryIconContainer}>
        <Text style={styles.categoryIcon}>{item.icon}</Text>
      </View>
      <Text style={styles.categoryName}>{item.name}</Text>
      <Text style={styles.categoryCount}>{item.productCount} sản phẩm</Text>
    </TouchableOpacity>
  );

  const renderProduct = ({ item }: { item: Product }) => (
    <TouchableOpacity
      style={styles.productCard}
      onPress={() => handleProductPress(item)}
    >
      <View style={styles.productImageContainer}>
        <Image 
          source={{ uri: item.image || 'https://via.placeholder.com/200x200/CCCCCC/666666?text=No+Image' }} 
          style={styles.productImage}
          onError={(error) => {
            console.log('❌ CategoriesScreen image load error:', error.nativeEvent.error);
          }}
        />
        <TouchableOpacity style={styles.wishlistButton}>
          <Text style={styles.wishlistIcon}>🤍</Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.productInfo}>
        <Text style={styles.productName} numberOfLines={2}>
          {item.name}
        </Text>
        
        <View style={styles.ratingContainer}>
          <Text style={styles.star}>⭐</Text>
          <Text style={styles.rating}>{item.rating}</Text>
          <Text style={styles.reviews}>({item.reviews})</Text>
        </View>
        
        <Text style={styles.price}>{formatPrice(item.price)}</Text>
        
        <TouchableOpacity style={styles.addToCartButton}>
          <Text style={styles.addToCartText}>+</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  if (!selectedCategory) {
    return (
      <SafeAreaView style={styles.container} edges={[]}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Danh mục sản phẩm</Text>
        </View>
        
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Chọn danh mục</Text>
          <FlatList
            data={mockCategories}
            renderItem={renderCategory}
            numColumns={2}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.categoriesList}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={[]}>
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={() => setSelectedCategory(null)}
          style={styles.backButton}
        >
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{selectedCategory.name}</Text>
        <View style={styles.placeholder} />
      </View>
      
      <View style={styles.section}>
        <View style={styles.categoryHeader}>
          <Text style={styles.categoryTitle}>{selectedCategory.name}</Text>
          <Text style={styles.productCount}>
            {getProductsByCategory(selectedCategory.id).length} sản phẩm
          </Text>
        </View>
        
        <FlatList
          data={getProductsByCategory(selectedCategory.id)}
          renderItem={renderProduct}
          numColumns={2}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.productsList}
        />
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
    paddingTop: getResponsivePadding(10),
    paddingBottom: getResponsivePadding(12),
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1e293b',
    flex: 1,
    textAlign: 'center',
  },
  backButton: {
    padding: 8,
  },
  backIcon: {
    fontSize: 20,
    color: '#64748b',
  },
  placeholder: {
    width: 36,
  },
  scrollView: {
    flex: 1,
  },
  section: {
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    padding: 16,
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
  categoriesList: {
    paddingBottom: 8,
  },
  categoryCard: {
    width: '48%',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    marginHorizontal: '1%',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  categoryIconContainer: {
    width: 60,
    height: 60,
    backgroundColor: 'rgba(0, 255, 65, 0.1)',
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryIcon: {
    fontSize: 28,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 4,
    textAlign: 'center',
  },
  categoryCount: {
    fontSize: 12,
    color: '#64748b',
    textAlign: 'center',
  },
  categoryHeader: {
    marginBottom: 16,
  },
  categoryTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 4,
  },
  productCount: {
    fontSize: 14,
    color: '#64748b',
  },
  productsList: {
    paddingBottom: 8,
  },
  productCard: {
    width: '48%',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    marginBottom: 16,
    marginHorizontal: '1%',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  productImageContainer: {
    position: 'relative',
  },
  productImage: {
    width: '100%',
    height: 120,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  wishlistButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  wishlistIcon: {
    fontSize: 14,
  },
  productInfo: {
    padding: 12,
  },
  productName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 6,
    lineHeight: 18,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  star: {
    fontSize: 12,
    marginRight: 2,
  },
  rating: {
    fontSize: 12,
    color: '#64748b',
    marginRight: 4,
  },
  reviews: {
    fontSize: 12,
    color: '#94a3b8',
  },
  price: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#00ff41',
    marginBottom: 8,
  },
  addToCartButton: {
    backgroundColor: '#00ff41',
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'flex-end',
  },
  addToCartText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default CategoriesScreen;