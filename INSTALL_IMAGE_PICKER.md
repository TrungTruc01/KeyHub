# Cài đặt Image Picker

## Bước 1: Cài đặt expo-image-picker
```bash
cd keyhub
npx expo install expo-image-picker
```

## Bước 2: Cấu hình permissions (Android)

Thêm vào `android/app/src/main/AndroidManifest.xml`:
```xml
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" />
<uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" />
```

## Bước 3: Cấu hình permissions (iOS)

Thêm vào `ios/KeyHub/Info.plist`:
```xml
<key>NSCameraUsageDescription</key>
<string>App cần truy cập camera để chụp ảnh đại diện</string>
<key>NSPhotoLibraryUsageDescription</key>
<string>App cần truy cập thư viện ảnh để chọn ảnh đại diện</string>
```

## Bước 4: Restart app
```bash
npx expo start --clear
```

## Tính năng đã thêm:
- ✅ Nhấn vào avatar để chọn ảnh
- ✅ Chọn từ thư viện ảnh
- ✅ Chụp ảnh mới
- ✅ Ảnh được crop vuông 1:1
- ✅ Icon camera overlay trên avatar
- ✅ Thông báo thành công/lỗi
