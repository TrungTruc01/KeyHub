import { useState, useEffect } from 'react';
import * as Location from 'expo-location';
import { Alert } from 'react-native';

interface LocationData {
  latitude: number;
  longitude: number;
  address: string;
  district: string;
  province: string;
}

export const useLocation = () => {
  const [location, setLocation] = useState<LocationData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getCurrentLocation = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Request permission
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError('Permission to access location was denied');
        Alert.alert(
          'Quyền truy cập vị trí',
          'Ứng dụng cần quyền truy cập vị trí để hiển thị địa chỉ giao hàng. Vui lòng cấp quyền trong cài đặt.',
          [{ text: 'OK' }]
        );
        return;
      }

      // Get current position
      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const { latitude, longitude } = currentLocation.coords;

      // Reverse geocoding to get address
      const addressResponse = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });

      if (addressResponse.length > 0) {
        const address = addressResponse[0];
        const locationData: LocationData = {
          latitude,
          longitude,
          address: `${address.street || ''} ${address.streetNumber || ''}`.trim(),
          district: address.district || address.subregion || '',
          province: address.region || address.city || '',
        };

        setLocation(locationData);
        console.log('📍 Location data:', locationData);
      } else {
        setError('Không thể lấy địa chỉ từ vị trí hiện tại');
      }
    } catch (error) {
      console.error('Location error:', error);
      setError('Có lỗi xảy ra khi lấy vị trí');
      Alert.alert('Lỗi', 'Không thể lấy vị trí hiện tại. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  };

  const getLocationString = () => {
    if (!location) return 'Đang lấy vị trí...';
    
    const parts = [];
    if (location.address) parts.push(location.address);
    if (location.district) parts.push(location.district);
    if (location.province) parts.push(location.province);
    
    return parts.join(', ') || 'Không thể xác định địa chỉ';
  };

  const getShortLocationString = () => {
    if (!location) return 'Đang lấy vị trí...';
    
    const parts = [];
    if (location.district) parts.push(location.district);
    if (location.province) parts.push(location.province);
    
    return parts.join(', ') || 'Không thể xác định địa chỉ';
  };

  useEffect(() => {
    getCurrentLocation();
  }, []);

  return {
    location,
    isLoading,
    error,
    getCurrentLocation,
    getLocationString,
    getShortLocationString,
  };
};
