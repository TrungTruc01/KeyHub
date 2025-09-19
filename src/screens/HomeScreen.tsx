import React, { useState, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  FlatList, 
  Image, 
  Dimensions 
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';

import { mockProducts, mockBanners } from '../data/mockData';
import { Product } from '../types';
import { wp, hp, fp, getScreenDimensions, getResponsivePadding } from '../utils/responsive';

type RootStackParamList = {
  Main: undefined;
  ProductDetail: { product: Product };
  Wishlist: undefined;
  Search: undefined;
};

type HomeScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Main'>;

const { width } = Dimensions.get('window');

const HomeScreen: React.FC = () => {
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);
  const bannerListRef = useRef<FlatList>(null);

  const handleProductPress = (product: Product) => {
    navigation.navigate('ProductDetail', { product });
  };

  const handleWishlistPress = () => {
    navigation.navigate('Wishlist');
  };

  const handleSearchPress = () => {
    navigation.navigate('Search');
  };

  const handleBannerScroll = (event: any) => {
    const slideSize = event.nativeEvent.layoutMeasurement.width;
    const index = event.nativeEvent.contentOffset.x / slideSize;
    setCurrentBannerIndex(Math.round(index));
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(price);
  };

  const renderBanner = ({ item }: { item: any }) => (
    <TouchableOpacity style={styles.bannerContainer}>
      <Image 
        source={{ uri: item.image || 'https://via.placeholder.com/400x200/CCCCCC/666666?text=No+Banner' }} 
        style={styles.bannerImage}
        onError={(error) => {
          console.log('❌ HomeScreen banner image load error:', error.nativeEvent.error);
        }}
      />
      <View style={styles.bannerOverlay}>
        <Text style={styles.bannerTitle}>{item.title}</Text>
        <Text style={styles.bannerDescription}>{item.description}</Text>
      </View>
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
            console.log('❌ HomeScreen featured product image load error:', error.nativeEvent.error);
          }}
        />
        <TouchableOpacity style={styles.wishlistButton}>
          <Text style={styles.wishlistIcon}>🤍</Text>
        </TouchableOpacity>
        {item.originalPrice && (
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>
              -{Math.round((1 - item.price / item.originalPrice) * 100)}%
            </Text>
          </View>
        )}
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
        
        <View style={styles.priceContainer}>
          <Text style={styles.price}>{formatPrice(item.price)}</Text>
          {item.originalPrice && (
            <Text style={styles.originalPrice}>{formatPrice(item.originalPrice)}</Text>
          )}
        </View>
        
        <TouchableOpacity style={styles.addToCartButton}>
          <Text style={styles.addToCartText}>+</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={[]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>KeyHub</Text>
        <View style={styles.headerButtons}>
          <TouchableOpacity onPress={handleSearchPress} style={styles.searchButton}>
            <Text style={styles.searchIcon}>🔍</Text>
            <Text style={styles.searchText}>Tìm kiếm</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleWishlistPress} style={styles.headerButton}>
            <Text style={styles.headerIcon}>❤️</Text>
          </TouchableOpacity>
        </View>
      </View>
      
       <FlatList
         style={styles.mainFlatList}
         data={[
           { type: 'banner', data: mockBanners },
           { type: 'categories', data: [] },
           { type: 'products', data: mockProducts.slice(0, 6) },
           { type: 'flashSale', data: mockProducts.filter(p => p.originalPrice).slice(0, 4) }
         ]}
         renderItem={({ item }) => {
           switch (item.type) {
             case 'banner':
               return (
                 <View style={styles.bannerSection}>
                   <FlatList
                     ref={bannerListRef}
                     data={item.data}
                     renderItem={renderBanner}
                     horizontal
                     pagingEnabled
                     showsHorizontalScrollIndicator={false}
                     onMomentumScrollEnd={handleBannerScroll}
                     style={styles.bannerList}
                   />
                   
                   {/* Pagination Dots */}
                   <View style={styles.paginationContainer}>
                     {mockBanners.map((_, index) => (
                       <View
                         key={index}
                         style={[
                           styles.paginationDot,
                           index === currentBannerIndex && styles.paginationDotActive
                         ]}
                       />
                     ))}
                   </View>
                 </View>
               );
             
            case 'categories':
              return (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Danh mục nổi bật</Text>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.categoriesList}
                  >
                    <TouchableOpacity style={styles.categoryCard}>
                      <View style={styles.categoryIconContainer}>
                        <Text style={styles.categoryIcon}>⌨️</Text>
                      </View>
                      <Text style={styles.categoryName}>Bàn phím cơ</Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity style={styles.categoryCard}>
                      <View style={styles.categoryIconContainer}>
                        <Text style={styles.categoryIcon}>🎮</Text>
                      </View>
                      <Text style={styles.categoryName}>Gaming</Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity style={styles.categoryCard}>
                      <View style={styles.categoryIconContainer}>
                        <Text style={styles.categoryIcon}>📶</Text>
                      </View>
                      <Text style={styles.categoryName}>Không dây</Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity style={styles.categoryCard}>
                      <View style={styles.categoryIconContainer}>
                        <Text style={styles.categoryIcon}>📱</Text>
                      </View>
                      <Text style={styles.categoryName}>Mini</Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity style={styles.categoryCard}>
                      <View style={styles.categoryIconContainer}>
                        <Text style={styles.categoryIcon}>💼</Text>
                      </View>
                      <Text style={styles.categoryName}>Văn phòng</Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity style={styles.categoryCard}>
                      <View style={styles.categoryIconContainer}>
                        <Text style={styles.categoryIcon}>💎</Text>
                      </View>
                      <Text style={styles.categoryName}>Cao cấp</Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity style={styles.categoryCard}>
                      <View style={styles.categoryIconContainer}>
                        <Text style={styles.categoryIcon}>🔵</Text>
                      </View>
                      <Text style={styles.categoryName}>Bluetooth</Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity style={styles.categoryCard}>
                      <View style={styles.categoryIconContainer}>
                        <Text style={styles.categoryIcon}>🌈</Text>
                      </View>
                      <Text style={styles.categoryName}>RGB</Text>
                    </TouchableOpacity>
                  </ScrollView>
                </View>
              );
             
             case 'products':
               return (
                 <View style={styles.section}>
                   <View style={styles.sectionHeader}>
                     <Text style={styles.sectionTitle}>Sản phẩm nổi bật</Text>
                     <TouchableOpacity>
                       <Text style={styles.seeAllText}>Xem tất cả</Text>
                     </TouchableOpacity>
                   </View>
                   <View style={styles.productsGrid}>
                     {(item.data as Product[]).map((product: Product) => (
                       <View key={product.id} style={styles.productCardContainer}>
                         <TouchableOpacity
                           style={styles.productCard}
                           onPress={() => handleProductPress(product)}
                         >
                           <View style={styles.productImageContainer}>
                             <Image 
                               source={{ uri: product.image || 'https://via.placeholder.com/200x200/CCCCCC/666666?text=No+Image' }} 
                               style={styles.productImage}
                               onError={(error) => {
                                 console.log('❌ HomeScreen category product image load error:', error.nativeEvent.error);
                               }}
                             />
                             <TouchableOpacity style={styles.wishlistButton}>
                               <Text style={styles.wishlistIcon}>🤍</Text>
                             </TouchableOpacity>
                             {product.originalPrice && (
                               <View style={styles.discountBadge}>
                                 <Text style={styles.discountText}>
                                   -{Math.round((1 - product.price / product.originalPrice) * 100)}%
                                 </Text>
                               </View>
                             )}
                           </View>
                           
                           <View style={styles.productInfo}>
                             <Text style={styles.productName} numberOfLines={2}>
                               {product.name}
                             </Text>
                             
                             <View style={styles.ratingContainer}>
                               <Text style={styles.star}>⭐</Text>
                               <Text style={styles.rating}>{product.rating}</Text>
                               <Text style={styles.reviews}>({product.reviews})</Text>
                             </View>
                             
                             <View style={styles.priceContainer}>
                               <Text style={styles.price}>{formatPrice(product.price)}</Text>
                               {product.originalPrice && (
                                 <Text style={styles.originalPrice}>{formatPrice(product.originalPrice)}</Text>
                               )}
                             </View>
                             
                             <TouchableOpacity style={styles.addToCartButton}>
                               <Text style={styles.addToCartText}>+</Text>
                             </TouchableOpacity>
                           </View>
                         </TouchableOpacity>
                       </View>
                     ))}
                   </View>
                 </View>
               );
             case 'flashSale':
               return (
                 <View style={styles.section}>
                   <View style={styles.sectionHeader}>
                     <View style={styles.flashSaleHeader}>
                       <Text style={styles.sectionTitle}>Flash Sale</Text>
                       <View style={styles.flashSaleBadge}>
                         <Text style={styles.flashSaleText}>-50%</Text>
                       </View>
                     </View>
                     <TouchableOpacity>
                       <Text style={styles.seeAllText}>Xem tất cả</Text>
                     </TouchableOpacity>
                   </View>
                   <View style={styles.productsGrid}>
                     {item.data.map((product) => (
                       <View key={product.id} style={styles.productCardContainer}>
                         <TouchableOpacity
                           style={styles.productCard}
                           onPress={() => {
                             if ('name' in product) {
                               handleProductPress(product)
                             }
                           }}
                         >
                           <View style={styles.productImageContainer}>
                             <Image 
                               source={{ uri: product.image || 'https://via.placeholder.com/200x200/CCCCCC/666666?text=No+Image' }} 
                               style={styles.productImage}
                               onError={(error) => {
                                 console.log('❌ HomeScreen category product image load error:', error.nativeEvent.error);
                               }}
                             />
                             <TouchableOpacity style={styles.wishlistButton}>
                               <Text style={styles.wishlistIcon}>🤍</Text>
                             </TouchableOpacity>
                             {'originalPrice' in product && (
                               <View style={styles.discountBadge}>
                                 <Text style={styles.discountText}>
                                   -{Math.round((1 - product.price / (product.originalPrice || 0)) * 100)}%
                                 </Text>
                               </View>
                             )}
                           </View>
                           
                           <View style={styles.productInfo}>
                             <Text style={styles.productName} numberOfLines={2}>
                               {'name' in product ? product.name : ''}
                             </Text>
                             
                             <View style={styles.ratingContainer}>
                               <Text style={styles.star}>⭐</Text>
                               <Text style={styles.rating}>{'rating' in product ? product.rating : 0}</Text>
                               <Text style={styles.reviews}>({'reviews' in product ? product.reviews : 0})</Text>
                             </View>
                             <View style={styles.priceContainer}>
                               <Text style={styles.price}>{formatPrice('price' in product ? product.price : 0)}</Text>
                               {'originalPrice' in product && product.originalPrice && (
                                 <Text style={styles.originalPrice}>{formatPrice(product.originalPrice)}</Text>
                               )}
                             </View>
                             
                             <TouchableOpacity style={styles.addToCartButton}>
                               <Text style={styles.addToCartText}>+</Text>
                             </TouchableOpacity>
                           </View>
                         </TouchableOpacity>
                       </View>
                     ))}
                   </View>
                 </View>
               );
             default:
               return null;
           }
         }}
         keyExtractor={(item, index) => `${item.type}-${index}`}
         showsVerticalScrollIndicator={false}
         contentContainerStyle={styles.scrollView}
       />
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
    fontSize: fp(24),
    fontWeight: 'bold',
    color: '#1e293b',
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  searchIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  searchText: {
    fontSize: fp(14),
    color: '#64748b',
    fontWeight: '500',
  },
  headerButton: {
    padding: 8,
    marginLeft: 8,
  },
  headerIcon: {
    fontSize: 20,
  },
  mainFlatList: {
    flex: 1,
  },
  scrollView: {
    flexGrow: 1,
    paddingBottom: 100, // Extra space for tab bar and safe area
  },
  bannerSection: {
    marginTop: 16,
  },
  bannerList: {
    height: 200,
  },
  bannerContainer: {
    width: width - 32,
    marginHorizontal: 16,
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  bannerOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    padding: 16,
  },
  bannerTitle: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  bannerDescription: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 14,
  },
  paginationContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 12,
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#cbd5e1',
    marginHorizontal: 4,
  },
  paginationDotActive: {
    backgroundColor: '#00ff41',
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
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  seeAllText: {
    color: '#00ff41',
    fontWeight: '600',
    fontSize: 14,
  },
  categoriesList: {
    paddingHorizontal: getResponsivePadding(4),
    paddingRight: getResponsivePadding(4),
  },
  categoryCard: {
    alignItems: 'center',
    marginRight: 0,
    minWidth: 60,
    paddingHorizontal: 8,
  },
  categoryIconContainer: {
    width: 60,
    height: 60,
    backgroundColor: 'rgba(0, 255, 65, 0.1)',
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryIcon: {
    fontSize: 24,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
    textAlign: 'center',
  },
   productsList: {
     paddingBottom: 8,
   },
   productsGrid: {
     flexDirection: 'row',
     flexWrap: 'wrap',
     justifyContent: 'space-between',
   },
   productCardContainer: {
     width: '48%',
     marginBottom: 16,
   },
   productCard: {
     backgroundColor: '#ffffff',
     borderRadius: 12,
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
  discountBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: '#ef4444',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  discountText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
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
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    flexWrap: 'wrap',
  },
  price: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#00ff41',
    marginRight: 8,
  },
  originalPrice: {
    fontSize: 12,
    color: '#94a3b8',
    textDecorationLine: 'line-through',
    marginLeft: 4,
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
  flashSaleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  flashSaleBadge: {
    backgroundColor: '#ef4444',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 8,
  },
  flashSaleText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  bottomSpacer: {
    height: 100,
  },
});

export default HomeScreen;