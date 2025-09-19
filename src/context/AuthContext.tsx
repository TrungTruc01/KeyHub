import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// API Configuration
// const API_BASE_URL = 'http://10.0.2.2:3000/api'; // For Android emulator
// const API_BASE_URL = 'http://localhost:3000/api'; // For iOS simulator
const API_BASE_URL = 'http://192.168.2.3:3000/api'; // For real device

interface User {
  id: string;
  name: string;
  email: string;
  username: string;
  phone?: string;
  avatar?: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (userData: RegisterData) => Promise<boolean>;
  logout: () => Promise<void>;
  updateProfile: (name: string, email: string, phone?: string, avatar?: string) => Promise<boolean>;
  testApiConnection: () => Promise<any>;
}

interface RegisterData {
  name: string;
  email: string;
  phone?: string;
  password: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkAuthState();
  }, []);

  const checkAuthState = async () => {
    try {
      const userData = await AsyncStorage.getItem('user');
      if (userData) {
        const parsedUser = JSON.parse(userData);
        console.log('👤 Loaded user from storage:', parsedUser);
        console.log('👤 User avatar from storage:', parsedUser.avatar);
        setUser(parsedUser);
      } else {
        console.log('👤 No user data found in storage');
      }
    } catch (error) {
      console.error('Error checking auth state:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Test API connection
  const testApiConnection = async () => {
    try {
      console.log('Testing API connection to:', API_BASE_URL);
      const response = await fetch(`${API_BASE_URL.replace('/api', '')}/health`);
      const data = await response.json();
      console.log('API Test Result:', data);
      return data;
    } catch (error) {
      console.error('API Test Failed:', error);
      return null;
    }
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      
      console.log('🔍 Login attempt:', { email, password: '***' });
      console.log('📡 API URL:', `${API_BASE_URL}/auth/login`);
      
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });
      
      console.log('📡 Response status:', response.status);

      const data = await response.json();
      console.log('📄 Response data:', data);
      console.log('📱 User phone from API:', data.data?.user?.phone);

      if (data.success) {
        const userData: User = {
          id: data.data.user.id.toString(),
          name: data.data.user.full_name,
          email: data.data.user.email,
          username: data.data.user.username,
          phone: data.data.user.phone,
          avatar: data.data.user.avatar,
        };
        
        console.log('👤 User data from login:', userData);
        console.log('👤 Avatar from login:', userData.avatar);
        
        // Store user data and token
        await AsyncStorage.setItem('user', JSON.stringify(userData));
        await AsyncStorage.setItem('token', data.data.token);
        setUser(userData);
        return true;
      } else {
        console.error('Login failed:', data.message);
        return false;
      }
    } catch (error) {
      console.error('Login error:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (userData: RegisterData): Promise<boolean> => {
    try {
      setIsLoading(true);
      
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      const data = await response.json();

      if (data.success) {
        const newUser: User = {
          id: data.data.user.id.toString(),
          name: data.data.user.full_name,
          email: data.data.user.email,
          username: data.data.user.username,
        };
        
        // Store user data and token
        await AsyncStorage.setItem('user', JSON.stringify(newUser));
        await AsyncStorage.setItem('token', data.data.token);
        setUser(newUser);
        return true;
      } else {
        console.error('Register failed:', data.message);
        return false;
      }
    } catch (error) {
      console.error('Register error:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async (): Promise<void> => {
    try {
      setIsLoading(true);
      
      // Remove stored data
      await AsyncStorage.removeItem('user');
      await AsyncStorage.removeItem('token');
      
      // Clear user state
      setUser(null);
      
      console.log('✅ Logout successful');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateProfile = async (name: string, email: string, phone?: string, avatar?: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        console.error('No token found');
        return false;
      }

      const response = await fetch(`${API_BASE_URL}/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ name, email, phone, avatar }),
      });

      const data = await response.json();
      console.log('📄 Update profile response:', data);

      if (data.success) {
        const userData: User = {
          id: data.data.user.id.toString(),
          name: data.data.user.full_name,
          email: data.data.user.email,
          username: data.data.user.username,
          phone: data.data.user.phone,
          avatar: data.data.user.avatar,
        };
        
        console.log('👤 User data from login:', userData);
        console.log('👤 Avatar from login:', userData.avatar);
        
        // Update stored user data
        await AsyncStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
        return true;
      } else {
        console.error('Update profile failed:', data.message);
        return false;
      }
    } catch (error) {
      console.error('Update profile error:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    updateProfile,
    testApiConnection,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
