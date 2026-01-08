# Test API với Postman hoặc Thunder Client

## 1. Đăng ký tài khoản (Register)

**Endpoint:** `POST http://localhost:3000/auth/register`

**Headers:**
```
Content-Type: application/json
```

**Body (JSON):**
```json
{
  "ten_dang_nhap": "admin01",
  "email": "admin01@example.com",
  "mat_khau": "password123",
  "ho_ten": "Nguyen Van Admin",
  "so_dien_thoai": "0123456789",
  "vai_tro": "ADMIN"
}
```

**Response mẫu:**
```json
{
  "code": 201,
  "status": true,
  "message": "Đăng ký thành công | REGISTER_SUCCESS",
  "data": {
    "id": 1,
    "ten_dang_nhap": "admin01",
    "email": "admin01@example.com",
    "ho_ten": "Nguyen Van Admin",
    "so_dien_thoai": "0123456789",
    "vai_tro": "ADMIN",
    "trang_thai": 1,
    "ngay_tao": "2026-01-09T01:54:00.000Z",
    "ngay_cap_nhat": "2026-01-09T01:54:00.000Z"
  }
}
```

## 2. Đăng nhập (Login)

**Endpoint:** `POST http://localhost:3000/auth/login`

**Headers:**
```
Content-Type: application/json
```

**Body (JSON):**
```json
{
  "ten_dang_nhap": "admin01",
  "mat_khau": "password123",
  "device_id": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Lưu ý:** `device_id` có thể là bất kỳ UUID nào. Trong thực tế, app sẽ tự tạo và lưu vào localStorage.

**Response mẫu:**
```json
{
  "code": 200,
  "status": true,
  "message": "Đăng nhập thành công | LOGIN_SUCCESS",
  "data": {
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "token_type": "Bearer",
    "expires_in": "60m",
    "user": {
      "id": 1,
      "ten_dang_nhap": "admin01",
      "email": "admin01@example.com",
      "ho_ten": "Nguyen Van Admin",
      "vai_tro": "ADMIN"
    }
  }
}
```

**Lưu token** từ response để sử dụng cho các request sau.

## 3. Lấy thông tin Profile

**Endpoint:** `GET http://localhost:3000/auth/profile`

**Headers:**
```
Authorization: Bearer <access_token>
Device_id: 550e8400-e29b-41d4-a716-446655440000
```

**Response mẫu:**
```json
{
  "code": 200,
  "status": true,
  "message": "OK",
  "data": {
    "id": 1,
    "ten_dang_nhap": "admin01",
    "email": "admin01@example.com",
    "ho_ten": "Nguyen Van Admin",
    "so_dien_thoai": "0123456789",
    "vai_tro": "ADMIN",
    "trang_thai": 1,
    "ngay_tao": "2026-01-09T01:54:00.000Z",
    "ngay_cap_nhat": "2026-01-09T01:54:00.000Z"
  }
}
```

## 4. Lấy danh sách người dùng (có pagination và filter)

**Endpoint:** `GET http://localhost:3000/users`

**Headers:**
```
Authorization: Bearer <access_token>
Device_id: 550e8400-e29b-41d4-a716-446655440000
```

**Query Parameters:**

### 4.1. Pagination cơ bản
```
GET http://localhost:3000/users?page=1&pageSize=10&sortBy=id&sortOrder=DESC
```

### 4.2. Filter theo vai_tro
```
GET http://localhost:3000/users?page=1&pageSize=10&f=[{"field":"vai_tro","operator":"eq","value":"ADMIN"}]
```

### 4.3. Filter theo trang_thai
```
GET http://localhost:3000/users?page=1&pageSize=10&f=[{"field":"trang_thai","operator":"eq","value":"1"}]
```

### 4.4. Filter theo ho_ten (tìm kiếm gần đúng)
```
GET http://localhost:3000/users?page=1&pageSize=10&f=[{"field":"ho_ten","operator":"like","value":"Nguyen"}]
```

### 4.5. Multiple filters (filter kết hợp)
```
GET http://localhost:3000/users?page=1&pageSize=10&f=[{"field":"vai_tro","operator":"eq","value":"USER"},{"field":"trang_thai","operator":"eq","value":"1"}]
```

**Response mẫu:**
```json
{
  "code": 200,
  "status": true,
  "message": "OK",
  "data": {
    "items": [
      {
        "id": 1,
        "ten_dang_nhap": "admin01",
        "email": "admin01@example.com",
        "ho_ten": "Nguyen Van Admin",
        "so_dien_thoai": "0123456789",
        "vai_tro": "ADMIN",
        "trang_thai": 1,
        "ngay_tao": "2026-01-09T01:54:00.000Z",
        "ngay_cap_nhat": "2026-01-09T01:54:00.000Z"
      }
    ],
    "meta": {
      "total": 1,
      "page": 1,
      "pageSize": 10,
      "totalPages": 1
    }
  }
}
```

## 5. Lấy thông tin một người dùng theo ID

**Endpoint:** `GET http://localhost:3000/users/1`

**Headers:**
```
Authorization: Bearer <access_token>
Device_id: 550e8400-e29b-41d4-a716-446655440000
```

**Response mẫu:**
```json
{
  "code": 200,
  "status": true,
  "message": "OK",
  "data": {
    "id": 1,
    "ten_dang_nhap": "admin01",
    "email": "admin01@example.com",
    "ho_ten": "Nguyen Van Admin",
    "so_dien_thoai": "0123456789",
    "vai_tro": "ADMIN",
    "trang_thai": 1,
    "ngay_tao": "2026-01-09T01:54:00.000Z",
    "ngay_cap_nhat": "2026-01-09T01:54:00.000Z"
  }
}
```

## 6. Đăng xuất (Logout)

**Endpoint:** `POST http://localhost:3000/auth/logout`

**Headers:**
```
Authorization: Bearer <access_token>
Device_id: 550e8400-e29b-41d4-a716-446655440000
```

**Response mẫu:**
```json
{
  "code": 200,
  "status": true,
  "message": "Đăng xuất thành công | LOGOUT_SUCCESS",
  "data": null
}
```

## Các Filter Operators hỗ trợ

- `eq`: Bằng (=)
- `ne`: Không bằng (!=)
- `gt`: Lớn hơn (>)
- `gte`: Lớn hơn hoặc bằng (>=)
- `lt`: Nhỏ hơn (<)
- `lte`: Nhỏ hơn hoặc bằng (<=)
- `like`: Tìm kiếm gần đúng (LIKE %value%)
- `includes`: Trong danh sách (IN - cần truyền JSON array)

## Lưu ý quan trọng

1. **Device_id**: Bắt buộc phải có trong header cho tất cả các API yêu cầu authentication
2. **Authorization**: Sử dụng Bearer token lấy được từ API login
3. **Filter format**: Phải encode JSON array thành string khi truyền qua URL
4. **Token expiry**: Token sẽ hết hạn sau 60 phút (có thể thay đổi trong file .env)
5. **Public endpoints**: Chỉ có `/auth/register` và `/auth/login` không cần authentication

## Test với Thunder Client (VS Code Extension)

1. Install Thunder Client extension
2. Tạo New Request
3. Nhập endpoint và method
4. Thêm headers và body theo mẫu trên
5. Cliick Send

## Test với Postman

1. Tạo Collection mới
2. Tạo các request như mô tả trên
3. Sử dụng Environment variables để lưu token
4. Set `{{access_token}}` và `{{device_id}}` trong Environment
5. Sử dụng trong header: `Authorization: Bearer {{access_token}}`
