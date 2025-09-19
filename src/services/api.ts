import AsyncStorage from '@react-native-async-storage/async-storage';

// API Configuration
// const API_BASE_URL = 'http://10.0.2.2:3000/api'; // For Android emulator
// const API_BASE_URL = 'http://localhost:3000/api'; // For iOS simulator
const API_BASE_URL = 'http://192.168.2.3:3000/api'; // For real device

// API Response Types
interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
}

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  original_price?: number;
  image_url: string;
  category_id: number;
  category_name?: string;
  category_icon?: string;
  rating: number;
  stock: number;
  created_at: string;
  updated_at: string;
}

interface Category {
  id: number;
  name: string;
  icon: string;
  product_count: number;
  created_at: string;
  updated_at: string;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

interface ProductsResponse {
  products: Product[];
  pagination: Pagination;
}

interface CategoriesResponse {
  categories: Category[];
}

// API Service Class
class ApiService {
  private async getAuthHeaders(): Promise<HeadersInit> {
    const token = await AsyncStorage.getItem('token');
    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    };
  }

  private async handleResponse<T>(response: Response): Promise<ApiResponse<T>> {
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'API request failed');
    }
    
    return data;
  }

  // Products API
  async getProducts(params?: {
    category?: string;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<ProductsResponse> {
    const queryParams = new URLSearchParams();
    if (params?.category) queryParams.append('category', params.category);
    if (params?.search) queryParams.append('search', params.search);
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());

    const response = await fetch(
      `${API_BASE_URL}/products?${queryParams.toString()}`,
      {
        method: 'GET',
        headers: await this.getAuthHeaders(),
      }
    );

    const data = await this.handleResponse<ProductsResponse>(response);
    return data.data!;
  }

  async getProduct(id: number): Promise<Product> {
    const response = await fetch(`${API_BASE_URL}/products/${id}`, {
      method: 'GET',
      headers: await this.getAuthHeaders(),
    });

    const data = await this.handleResponse<{ product: Product }>(response);
    return data.data!.product;
  }

  async getCategories(): Promise<Category[]> {
    const response = await fetch(`${API_BASE_URL}/products/categories/all`, {
      method: 'GET',
      headers: await this.getAuthHeaders(),
    });

    const data = await this.handleResponse<CategoriesResponse>(response);
    return data.data!.categories;
  }

  async addToCart(productId: number, quantity: number = 1): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/products/cart/add`, {
      method: 'POST',
      headers: await this.getAuthHeaders(),
      body: JSON.stringify({ productId, quantity }),
    });

    await this.handleResponse(response);
  }

  async addToWishlist(productId: number): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/products/wishlist/add`, {
      method: 'POST',
      headers: await this.getAuthHeaders(),
      body: JSON.stringify({ productId }),
    });

    await this.handleResponse(response);
  }

  // Health check
  async healthCheck(): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL.replace('/api', '')}/health`);
      const data = await response.json();
      return data.success === true;
    } catch (error) {
      console.error('Health check failed:', error);
      return false;
    }
  }
}

// Export singleton instance
export const apiService = new ApiService();

// Export types
export type { Product, Category, ProductsResponse, CategoriesResponse, Pagination };
