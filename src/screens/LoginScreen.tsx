import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { wp, hp, fp, getResponsivePadding } from '../utils/responsive';
import { useAuth } from '../context/AuthContext';

type RootStackParamList = {
  Main: undefined;
  Register: undefined;
  Login: undefined;
};

type LoginScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Login'>;

const LoginScreen: React.FC = () => {
  const navigation = useNavigation<LoginScreenNavigationProp>();
  const { login, testApiConnection, logout } = useAuth();
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    if (!emailOrPhone.trim() || !password.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập đầy đủ thông tin');
      return;
    }

    // Check if input is email or phone
    const isEmail = isValidEmail(emailOrPhone);
    const isPhone = /^[0-9]{10,11}$/.test(emailOrPhone.replace(/\s/g, ''));

    if (!isEmail && !isPhone) {
      Alert.alert('Lỗi', 'Vui lòng nhập email hoặc số điện thoại hợp lệ');
      return;
    }

    setIsLoading(true);
    
    try {
      const success = await login(emailOrPhone, password);
      if (success) {
        // Navigation will be handled automatically by AuthContext
      } else {
        Alert.alert('Lỗi', 'Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.');
      }
    } catch (error) {
      Alert.alert('Lỗi', 'Có lỗi xảy ra. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  };

  const isValidEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleRegisterPress = () => {
    navigation.navigate('Register');
  };

  const handleTestApi = async () => {
    const result = await testApiConnection();
    if (result) {
      Alert.alert('API Test', 'Kết nối API thành công!');
    } else {
      Alert.alert('API Test', 'Không thể kết nối API');
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      Alert.alert('Thông báo', 'Đã đăng xuất thành công!');
    } catch (error) {
      Alert.alert('Lỗi', 'Có lỗi xảy ra khi đăng xuất');
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={[]}>
      <KeyboardAvoidingView 
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.logo}>KeyHub</Text>
            <Text style={styles.subtitle}>Đăng nhập để tiếp tục</Text>
          </View>

          {/* Login Form */}
          <View style={styles.formContainer}>
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Email hoặc Số điện thoại</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Nhập email hoặc số điện thoại"
                placeholderTextColor="#94a3b8"
                value={emailOrPhone}
                onChangeText={setEmailOrPhone}
                keyboardType="default"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Mật khẩu</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Nhập mật khẩu"
                placeholderTextColor="#94a3b8"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <TouchableOpacity style={styles.forgotPassword}>
              <Text style={styles.forgotPasswordText}>Quên mật khẩu?</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.loginButton, isLoading && styles.loginButtonDisabled]}
              onPress={handleLogin}
              disabled={isLoading}
            >
              <Text style={styles.loginButtonText}>
                {isLoading ? 'Đang đăng nhập...' : 'Đăng nhập'}
              </Text>
            </TouchableOpacity>

           
          </View>

          {/* Divider */}
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>hoặc</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Social Login */}
          <View style={styles.socialContainer}>
            <TouchableOpacity style={styles.socialButton}>
              <View style={styles.googleIcon}>
                <Text style={styles.googleIconText}>G</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.socialButton}>
              <View style={styles.facebookIcon}>
                <Text style={styles.facebookIconText}>f</Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* Register Link */}
          <View style={styles.registerContainer}>
            <Text style={styles.registerText}>Chưa có tài khoản? </Text>
            <TouchableOpacity onPress={handleRegisterPress}>
              <Text style={styles.registerLink}>Đăng ký ngay</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: getResponsivePadding(24),
  },
  header: {
    alignItems: 'center',
    marginTop: getResponsivePadding(60),
    marginBottom: getResponsivePadding(40),
  },
  logo: {
    fontSize: fp(32),
    fontWeight: 'bold',
    color: '#00ff41',
    marginBottom: getResponsivePadding(8),
  },
  subtitle: {
    fontSize: fp(16),
    color: '#64748b',
    textAlign: 'center',
  },
  formContainer: {
    marginBottom: getResponsivePadding(32),
  },
  inputContainer: {
    marginBottom: getResponsivePadding(20),
  },
  inputLabel: {
    fontSize: fp(14),
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: getResponsivePadding(8),
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    paddingHorizontal: getResponsivePadding(16),
    paddingVertical: getResponsivePadding(14),
    fontSize: fp(16),
    color: '#1e293b',
    backgroundColor: '#f8fafc',
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: getResponsivePadding(24),
  },
  forgotPasswordText: {
    fontSize: fp(14),
    color: '#00ff41',
    fontWeight: '500',
  },
  loginButton: {
    backgroundColor: '#00ff41',
    borderRadius: 12,
    paddingVertical: getResponsivePadding(16),
    alignItems: 'center',
    shadowColor: '#00ff41',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  loginButtonDisabled: {
    backgroundColor: '#94a3b8',
    shadowOpacity: 0,
    elevation: 0,
  },
  loginButtonText: {
    fontSize: fp(16),
    fontWeight: 'bold',
    color: '#ffffff',
  },
  testButton: {
    backgroundColor: '#3b82f6',
    borderRadius: 12,
    paddingVertical: getResponsivePadding(12),
    alignItems: 'center',
    marginTop: getResponsivePadding(12),
  },
  testButtonText: {
    fontSize: fp(14),
    fontWeight: '600',
    color: '#ffffff',
  },
  logoutButton: {
    backgroundColor: '#ef4444',
    borderRadius: 12,
    paddingVertical: getResponsivePadding(12),
    alignItems: 'center',
    marginTop: getResponsivePadding(8),
  },
  logoutButtonText: {
    fontSize: fp(14),
    fontWeight: '600',
    color: '#ffffff',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: getResponsivePadding(32),
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#e2e8f0',
  },
  dividerText: {
    fontSize: fp(14),
    color: '#94a3b8',
    marginHorizontal: getResponsivePadding(16),
  },
  socialContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: getResponsivePadding(32),
    gap: getResponsivePadding(16),
  },
  socialButton: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    paddingVertical: getResponsivePadding(14),
    paddingHorizontal: getResponsivePadding(14),
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  googleIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#4285f4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  googleIconText: {
    color: '#ffffff',
    fontSize: fp(14),
    fontWeight: 'bold',
  },
  facebookIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#1877f2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  facebookIconText: {
    color: '#ffffff',
    fontSize: fp(14),
    fontWeight: 'bold',
  },
  registerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: getResponsivePadding(40),
  },
  registerText: {
    fontSize: fp(14),
    color: '#64748b',
  },
  registerLink: {
    fontSize: fp(14),
    color: '#00ff41',
    fontWeight: '600',
  },
});

export default LoginScreen;