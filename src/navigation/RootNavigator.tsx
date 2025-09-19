import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Import screens with explicit paths
import HomeScreen from '../screens/HomeScreen';
import CategoriesScreen from '../screens/CategoriesScreen';
import CartScreen from '../screens/CartScreen';
import ProfileScreen from '../screens/ProfileScreen';
import ProductDetailScreen from '../screens/ProductDetailScreen';
import OrderScreen from '../screens/OrderScreen';
import PaymentScreen from '../screens/PaymentScreen';
import WishlistScreen from '../screens/WishlistScreen';
import SearchScreen from '../screens/SearchScreen';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';

// Import AuthContext
import { AuthProvider, useAuth } from '../context/AuthContext';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Simple wrapper components
const HomeWrapper = () => <HomeScreen />;

const CategoriesWrapper = () => <CategoriesScreen />;
const CartWrapper = () => <CartScreen />;
const ProfileWrapper = () => <ProfileScreen />;
const ProductDetailWrapper = () => <ProductDetailScreen />;
const OrderWrapper = () => <OrderScreen />;
const PaymentWrapper = () => <PaymentScreen />;
const WishlistWrapper = () => <WishlistScreen />;
const SearchWrapper = () => <SearchScreen />;
const LoginWrapper = () => <LoginScreen />;
const RegisterWrapper = () => <RegisterScreen />;


function MainTabs() {
  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: '#ffffff',
            borderTopColor: '#e5e7eb',
            borderTopWidth: 1,
            paddingBottom: 5,
            paddingTop: 5,
            height: 60,
          },
        tabBarActiveTintColor: '#00ff41',
        tabBarInactiveTintColor: '#6b7280',
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      }}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeWrapper}
        options={{
          tabBarLabel: 'Trang chủ',
          tabBarIcon: ({ color, size }) => (
            <Text style={{ color, fontSize: size }}>🏠</Text>
          ),
        }}
      />
      <Tab.Screen 
        name="Categories" 
        component={CategoriesWrapper}
        options={{
          tabBarLabel: 'Danh mục',
          tabBarIcon: ({ color, size }) => (
            <Text style={{ color, fontSize: size }}>📂</Text>
          ),
        }}
      />
      <Tab.Screen 
        name="Cart" 
        component={CartWrapper}
        options={{
          tabBarLabel: 'Giỏ hàng',
          tabBarIcon: ({ color, size }) => (
            <Text style={{ color, fontSize: size }}>🛒</Text>
          ),
        }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileWrapper}
        options={{
          tabBarLabel: 'Cá nhân',
          tabBarIcon: ({ color, size }) => (
            <Text style={{ color, fontSize: size }}>👤</Text>
          ),
        }}
      />
    </Tab.Navigator>
    </SafeAreaView>
  );
}

function AppNavigator() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text>Đang tải...</Text>
      </View>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {isAuthenticated ? (
        // Authenticated screens
        <>
          <Stack.Screen name="Main" component={MainTabs} />
          <Stack.Screen name="ProductDetail" component={ProductDetailWrapper} />
          <Stack.Screen name="Order" component={OrderWrapper} />
          <Stack.Screen name="Payment" component={PaymentWrapper} />
          <Stack.Screen name="Wishlist" component={WishlistWrapper} />
          <Stack.Screen name="Search" component={SearchWrapper} />
        </>
      ) : (
        // Unauthenticated screens
        <>
          <Stack.Screen name="Login" component={LoginWrapper} />
          <Stack.Screen name="Register" component={RegisterWrapper} />
        </>
      )}
    </Stack.Navigator>
  );
}

export default function RootNavigator() {
  return (
    <AuthProvider>
      <AppNavigator />
    </AuthProvider>
  );
}