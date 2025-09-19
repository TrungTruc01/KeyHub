# Hướng dẫn cài đặt tính năng upload ảnh

## 1. Cài đặt multer package

```bash
cd backend
npm install multer
```

## 2. Cấu trúc thư mục

```
backend/
├── uploads/
│   └── avatars/          # Thư mục lưu ảnh avatar
├── routes/
│   └── upload.js         # API upload ảnh
└── server.js             # Đã mount upload routes
```

## 3. API Endpoints

### Upload Avatar
- **POST** `/api/upload/avatar`
- **Headers:** `Authorization: Bearer <token>`
- **Body:** `multipart/form-data` với field `avatar`
- **Response:** 
  ```json
  {
    "success": true,
    "message": "Avatar uploaded successfully",
    "data": {
      "url": "/uploads/avatars/avatar-1-1234567890.jpg",
      "filename": "avatar-1-1234567890.jpg"
    }
  }
  ```

### Serve Static Files
- **GET** `/api/upload/uploads/avatars/filename.jpg`
- Trả về file ảnh đã upload

## 4. Tính năng

### Frontend (ProfileScreen)
- **Chọn ảnh** từ thư viện hoặc chụp ảnh
- **Upload tự động** lên server khi chọn ảnh
- **Lưu URL** vào database
- **Hiển thị ảnh** đã lưu

### Backend
- **Multer** xử lý upload file
- **Authentication** required
- **File validation** (chỉ ảnh, tối đa 5MB)
- **Unique filename** để tránh conflict
- **Static file serving**

## 5. Luồng hoạt động

1. **User chọn ảnh** → ImagePicker
2. **Upload ảnh** → `/api/upload/avatar`
3. **Lưu URL** → `/api/auth/profile`
4. **Hiển thị ảnh** → từ server URL

## 6. Lưu ý

- **File size limit:** 5MB
- **File types:** Chỉ ảnh (image/*)
- **Authentication:** Cần JWT token
- **Unique filenames:** `avatar-{userId}-{timestamp}-{random}.{ext}`
- **Static serving:** Files được serve qua `/api/upload/uploads/`

## 7. Troubleshooting

### Lỗi upload
- Kiểm tra quyền truy cập thư viện/camera
- Kiểm tra kết nối mạng
- Kiểm tra file size (< 5MB)

### Ảnh không hiển thị
- Kiểm tra URL ảnh
- Kiểm tra server có serve static files
- Kiểm tra file có tồn tại trong thư mục uploads

### Permission denied
- Kiểm tra quyền tạo thư mục uploads
- Kiểm tra quyền ghi file
