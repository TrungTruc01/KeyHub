# Hướng dẫn cài đặt tính năng vị trí

## 1. Cài đặt expo-location

```bash
npx expo install expo-location
```

## 2. Cấu hình permissions

### Android (app.json)
```json
{
  "expo": {
    "android": {
      "permissions": [
        "ACCESS_FINE_LOCATION",
        "ACCESS_COARSE_LOCATION"
      ]
    }
  }
}
```

### iOS (app.json)
```json
{
  "expo": {
    "ios": {
      "infoPlist": {
        "NSLocationWhenInUseUsageDescription": "Ứng dụng cần truy cập vị trí để hiển thị địa chỉ giao hàng.",
        "NSLocationAlwaysAndWhenInUseUsageDescription": "Ứng dụng cần truy cập vị trí để hiển thị địa chỉ giao hàng."
      }
    }
  }
}
```

## 3. Tính năng

- **Tự động lấy vị trí** khi mở OrderScreen và PaymentScreen
- **Hiển thị địa chỉ** bao gồm tên phường và tỉnh
- **Xin quyền** truy cập vị trí từ người dùng
- **Fallback** về địa chỉ mặc định nếu không lấy được vị trí

## 4. Sử dụng

Hook `useLocation` cung cấp:
- `location`: Dữ liệu vị trí chi tiết
- `isLoading`: Trạng thái đang tải
- `error`: Lỗi nếu có
- `getLocationString()`: Địa chỉ đầy đủ
- `getShortLocationString()`: Chỉ phường và tỉnh

## 5. Lưu ý

- Cần cấp quyền truy cập vị trí
- Hoạt động tốt nhất trên thiết bị thật
- Có thể mất thời gian để lấy vị trí chính xác
