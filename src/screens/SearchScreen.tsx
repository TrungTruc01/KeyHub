import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  Image,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { wp, hp, fp, getResponsivePadding } from '../utils/responsive';
import { mockProducts, mockCategories } from '../data/mockData';
import { Product, Category } from '../types';

type RootStackParamList = {
  Main: undefined;
  ProductDetail: { product: Product };
  Search: undefined;
};

type SearchScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Search'>;

const SearchScreen: React.FC = () => {
  const navigation = useNavigation<SearchScreenNavigationProp>();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // Load search history from storage (mock)
  useEffect(() => {
    // In real app, load from AsyncStorage
    setSearchHistory(['bàn phím cơ', 'gaming', 'wireless', 'keychron']);
  }, []);

  // Search function
  const handleSearch = (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    
    // Simulate search delay
    setTimeout(() => {
      let filteredProducts = mockProducts.filter(product =>
        product.name.toLowerCase().includes(query.toLowerCase()) ||
        product.description.toLowerCase().includes(query.toLowerCase()) ||
        product.category.toLowerCase().includes(query.toLowerCase())
      );

      // Filter by category if selected
      if (selectedCategory !== 'all') {
        filteredProducts = filteredProducts.filter(
          product => product.category === selectedCategory
        );
      }

      setSearchResults(filteredProducts);
      setIsSearching(false);

      // Add to search history
      if (query.trim() && !searchHistory.includes(query.trim())) {
        setSearchHistory(prev => [query.trim(), ...prev.slice(0, 9)]);
      }
    }, 500);
  };

  // Handle search input change
  const handleSearchInputChange = (text: string) => {
    setSearchQuery(text);
    if (text.trim()) {
      handleSearch(text);
    } else {
      setSearchResults([]);
    }
  };

  // Handle category filter
  const handleCategoryFilter = (category: string) => {
    setSelectedCategory(category);
    if (searchQuery.trim()) {
      handleSearch(searchQuery);
    }
  };

  // Clear search
  const clearSearch = () => {
    setSearchQuery('');
    setSearchResults([]);
  };

  // Format price
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(price);
  };

  // Navigate to product detail
  const navigateToProduct = (product: Product) => {
    navigation.navigate('ProductDetail', { product });
  };

  // Render product item
  const renderProductItem = ({ item }: { item: Product }) => (
    <TouchableOpacity
      style={styles.productItem}
      onPress={() => navigateToProduct(item)}
    >
      <View style={styles.productInfo}>
        <Text style={styles.productName} numberOfLines={1}>
          {item.name}
        </Text>
        <View style={styles.productDetails}>
          <Text style={styles.productPrice}>{formatPrice(item.price)}</Text>
          <View style={styles.ratingContainer}>
            <Text style={styles.star}>⭐</Text>
            <Text style={styles.rating}>{item.rating}</Text>
          </View>
        </View>
      </View>
      <Text style={styles.arrowIcon}>→</Text>
    </TouchableOpacity>
  );

  // Render category filter
  const renderCategoryFilter = ({ item }: { item: Category }) => (
    <TouchableOpacity
      style={[
        styles.categoryFilter,
        selectedCategory === item.id && styles.selectedCategoryFilter,
      ]}
      onPress={() => handleCategoryFilter(item.id)}
    >
      <Text style={styles.categoryIcon}>{item.icon}</Text>
      <Text
        style={[
          styles.categoryName,
          selectedCategory === item.id && styles.selectedCategoryName,
        ]}
      >
        {item.name}
      </Text>
    </TouchableOpacity>
  );

  // Render search history item
  const renderSearchHistoryItem = (item: string, index: number) => (
    <TouchableOpacity
      key={index}
      style={styles.historyItem}
      onPress={() => {
        setSearchQuery(item);
        handleSearch(item);
      }}
    >
      <Text style={styles.historyIcon}>🕒</Text>
      <Text style={styles.historyText}>{item}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Tìm kiếm</Text>
        <TouchableOpacity style={styles.clearButton} onPress={clearSearch}>
          <Text style={styles.clearIcon}>✕</Text>
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Tìm kiếm sản phẩm..."
            placeholderTextColor="#94a3b8"
            value={searchQuery}
            onChangeText={handleSearchInputChange}
            autoFocus
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={clearSearch}>
              <Text style={styles.clearSearchIcon}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Category Filters */}
      <View style={styles.categoryContainer}>
        <Text style={styles.categoryTitle}>Danh mục</Text>
        <FlatList
          data={[{ id: 'all', name: 'Tất cả', icon: '🏠', productCount: mockProducts.length }, ...mockCategories]}
          renderItem={renderCategoryFilter}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryList}
        />
      </View>

      {/* Search Results */}
      {searchQuery.length > 0 ? (
        <View style={styles.resultsContainer}>
          <View style={styles.resultsHeader}>
            <Text style={styles.resultsTitle}>
              {isSearching
                ? 'Đang tìm kiếm...'
                : `Kết quả tìm kiếm (${searchResults.length})`}
            </Text>
          </View>

          {isSearching ? (
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>🔍 Đang tìm kiếm...</Text>
            </View>
          ) : searchResults.length > 0 ? (
            <FlatList
              data={searchResults}
              renderItem={renderProductItem}
              keyExtractor={(item) => item.id}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.productsList}
            />
          ) : (
            <View style={styles.noResultsContainer}>
              <Text style={styles.noResultsIcon}>😔</Text>
              <Text style={styles.noResultsTitle}>Không tìm thấy sản phẩm</Text>
              <Text style={styles.noResultsText}>
                Hãy thử tìm kiếm với từ khóa khác
              </Text>
            </View>
          )}
        </View>
      ) : (
        /* Search History */
        <View style={styles.historyContainer}>
          <Text style={styles.historyTitle}>Tìm kiếm gần đây</Text>
          <View style={styles.historyList}>
            {searchHistory.map(renderSearchHistoryItem)}
          </View>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: getResponsivePadding(16),
    paddingVertical: getResponsivePadding(12),
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f8fafc',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: {
    fontSize: fp(18),
    color: '#334155',
  },
  headerTitle: {
    fontSize: fp(18),
    fontWeight: 'bold',
    color: '#1e293b',
  },
  clearButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f8fafc',
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearIcon: {
    fontSize: fp(16),
    color: '#64748b',
  },
  searchContainer: {
    paddingHorizontal: getResponsivePadding(16),
    paddingVertical: getResponsivePadding(12),
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    paddingHorizontal: getResponsivePadding(16),
    paddingVertical: getResponsivePadding(12),
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  searchIcon: {
    fontSize: fp(16),
    marginRight: getResponsivePadding(12),
    color: '#64748b',
  },
  searchInput: {
    flex: 1,
    fontSize: fp(16),
    color: '#1e293b',
  },
  clearSearchIcon: {
    fontSize: fp(16),
    color: '#64748b',
    marginLeft: getResponsivePadding(8),
  },
  categoryContainer: {
    paddingHorizontal: getResponsivePadding(16),
    marginBottom: getResponsivePadding(16),
  },
  categoryTitle: {
    fontSize: fp(16),
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: getResponsivePadding(12),
  },
  categoryList: {
    paddingRight: getResponsivePadding(16),
  },
  categoryFilter: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    paddingHorizontal: getResponsivePadding(16),
    paddingVertical: getResponsivePadding(8),
    borderRadius: 20,
    marginRight: getResponsivePadding(8),
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  selectedCategoryFilter: {
    backgroundColor: '#00ff41',
    borderColor: '#00ff41',
  },
  categoryIcon: {
    fontSize: fp(14),
    marginRight: getResponsivePadding(6),
  },
  categoryName: {
    fontSize: fp(14),
    color: '#64748b',
    fontWeight: '500',
  },
  selectedCategoryName: {
    color: '#ffffff',
  },
  resultsContainer: {
    flex: 1,
    paddingHorizontal: getResponsivePadding(16),
  },
  resultsHeader: {
    marginBottom: getResponsivePadding(16),
  },
  resultsTitle: {
    fontSize: fp(16),
    fontWeight: '600',
    color: '#1e293b',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontSize: fp(16),
    color: '#64748b',
  },
  noResultsContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: getResponsivePadding(40),
  },
  noResultsIcon: {
    fontSize: fp(48),
    marginBottom: getResponsivePadding(16),
  },
  noResultsTitle: {
    fontSize: fp(18),
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: getResponsivePadding(8),
  },
  noResultsText: {
    fontSize: fp(14),
    color: '#64748b',
    textAlign: 'center',
  },
  productsList: {
    paddingBottom: getResponsivePadding(20),
  },
  productItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: getResponsivePadding(16),
    paddingVertical: getResponsivePadding(12),
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    fontSize: fp(16),
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: getResponsivePadding(4),
  },
  productDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  productPrice: {
    fontSize: fp(14),
    fontWeight: 'bold',
    color: '#00ff41',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  star: {
    fontSize: fp(12),
    marginRight: getResponsivePadding(4),
  },
  rating: {
    fontSize: fp(12),
    fontWeight: '600',
    color: '#1e293b',
  },
  arrowIcon: {
    fontSize: fp(16),
    color: '#94a3b8',
    marginLeft: getResponsivePadding(8),
  },
  historyContainer: {
    flex: 1,
    paddingHorizontal: getResponsivePadding(16),
  },
  historyTitle: {
    fontSize: fp(16),
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: getResponsivePadding(16),
  },
  historyList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    paddingHorizontal: getResponsivePadding(12),
    paddingVertical: getResponsivePadding(8),
    borderRadius: 20,
    marginRight: getResponsivePadding(8),
    marginBottom: getResponsivePadding(8),
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  historyIcon: {
    fontSize: fp(12),
    marginRight: getResponsivePadding(6),
    color: '#64748b',
  },
  historyText: {
    fontSize: fp(14),
    color: '#64748b',
  },
});

export default SearchScreen;