export type Product = {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  description: string;
  category: string;
  rating: number;
  reviews: number;
  inStock: boolean;
};

export type CartItem = {
  id: string;
  product: Product;
  quantity: number;
};

export type Banner = {
  id: string;
  title: string;
  image: string;
  description?: string;
};

export type Category = {
  id: string;
  name: string;
  icon: string;
  productCount: number;
};

export type User = {
  id: string;
  name: string;
  email: string;
  avatar: string;
  phone?: string;
  address?: string;
};

export type Order = {
  id: string;
  items: CartItem[];
  total: number;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  createdAt: string;
  shippingAddress: string;
};

export type PaymentMethod = {
  id: string;
  name: string;
  icon: string;
  type: 'cod' | 'card' | 'wallet';
};