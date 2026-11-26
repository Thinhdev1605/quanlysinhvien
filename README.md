# BÀI TẬP LAB 03: CRUD API SINH VIÊN (SPRING BOOT + SQL SERVER)

Hệ thống Quản lý Sinh viên xây dựng theo mô hình:
`HTML / AdminLTE 4 → Controller → Service → Repository → SQL Server`

---

## 📌 CẤU TRÚC DỰ ÁN

```text
d:\web java1\gki\
├── .mvn/                                 # Maven Wrapper
├── .vscode/                              # Cấu hình VS Code
├── database/
│   └── init.sql                          # Script tạo CSDL & dữ liệu mẫu
├── src/
│   ├── main/
│   │   ├── java/com/example/student/
│   │   │   ├── StudentApplication.java   # Spring Boot Main Application
│   │   │   ├── controller/
│   │   │   │   └── StudentController.java# 5 REST API CRUD + next-code
│   │   │   ├── service/
│   │   │   │   └── StudentService.java   # Nghiệp vụ xử lý & tìm kiếm
│   │   │   ├── repository/
│   │   │   │   └── StudentRepository.java# Spring Data JPA Repository
│   │   │   └── entity/
│   │   │       └── Student.java          # JPA Entity ánh xạ bảng students
│   │   └── resources/
│   │       ├── application.properties    # Cấu hình kết nối SQL Server & port
│   │       └── static/
│   │           ├── adminlte/             # Thư viện AdminLTE 4
│   │           ├── assets/
│   │           │   ├── css/student.css   # Giao diện tùy chỉnh
│   │           │   └── js/student.js     # Xử lý fetch API cho cả HTML & AdminLTE
│   │           ├── student.html          # PHẦN B: Giao diện HTML cơ bản
│   │           └── index.html            # PHẦN C: Dashboard AdminLTE 4 hoàn chỉnh
│   └── test/                             # Unit tests
├── mvnw & mvnw.cmd                       # Công cụ chạy Maven
├── pom.xml                               # Quản lý thư viện phụ thuộc
└── README.md
```

---

## 🚀 1. CẤU HÌNH CƠ SỞ DỮ LIỆU (SQL SERVER)

Tệp script đã được chuẩn bị sẵn tại [database/init.sql](file:///d:/web%20java1/gki/database/init.sql).

### Cách tạo CSDL:
Mở **SQL Server Management Studio (SSMS)** hoặc công cụ dòng lệnh `sqlcmd`:
1. Kết nối vào SQL Server.
2. Mở và thực thi toàn bộ file `database/init.sql`.
3. Script sẽ:
   - Tạo CSDL `quanlysinhvien`
   - Tạo bảng `students` (khóa chính UUID `uniqueidentifier`, các cột: `student_code`, `full_name`, `email`, `phone`, `class_name`)
   - Nạp sẵn 10 bản ghi mẫu (`SV001` đến `SV010`).

> [!NOTE]
> Cấu hình kết nối mặc định trong [application.properties](file:///d:/web%20java1/gki/src/main/resources/application.properties):
> - `spring.datasource.url=jdbc:sqlserver://localhost:1434;databaseName=quanlysinhvien;encrypt=true;trustServerCertificate=true`
> - `username=sa` | `password=123123`
> *(Nếu máy tính của bạn dùng cổng 1433 hoặc mật khẩu khác, bạn có thể chỉnh lại trong file này).*

---

## ⚡ 2. CÁCH CHẠY ỨNG DỤNG

### Cách 1: Chạy bằng Terminal / PowerShell trong VS Code
```powershell
./mvnw.cmd spring-boot:run
```

### Cách 2: Chạy trực tiếp từ file JAR đã build
```powershell
java -jar target/quanlysinhvien-0.0.1-SNAPSHOT.jar
```

### Cách 3: Chạy trong VS Code
- Mở thư mục `d:\web java1\gki` trong VS Code.
- Mở file [StudentApplication.java](file:///d:/web%20java1/gki/src/main/java/com/example/student/StudentApplication.java).
- Bấm **Run** hoặc phím tắt `F5`.

---

## 📡 3. DANH SÁCH REST API (PHẦN A)

| STT | HTTP Method | Endpoint | Mô tả chức năng |
|:---:|:-----------:|:---------|:----------------|
| 1 | `GET` | `/api/students` | Lấy toàn bộ danh sách sinh viên |
| 1b | `GET` | `/api/students?keyword=...` | Tìm kiếm theo mã, họ tên, email, SĐT |
| 2 | `GET` | `/api/students/{id}` | Lấy chi tiết sinh viên theo ID (UUID) |
| 3 | `POST` | `/api/students` | Thêm mới sinh viên |
| 4 | `PUT` | `/api/students/{id}` | Cập nhật thông tin sinh viên theo ID |
| 5 | `DELETE` | `/api/students/{id}` | Xóa sinh viên theo ID |
| 6 | `GET` | `/api/students/next-code` | Tự động sinh mã sinh viên tiếp theo (Bonus) |

### 📖 Kiểm thử qua Swagger UI:
Truy cập: [http://localhost:8080/swagger-ui/index.html](http://localhost:8080/swagger-ui/index.html)

---

## 🌐 4. GIAO DIỆN NGƯỜI DÙNG

### 🔹 Phần B – Giao diện HTML cơ bản:
- Đường dẫn: [http://localhost:8080/student.html](http://localhost:8080/student.html)
- Tệp tin: [src/main/resources/static/student.html](file:///d:/web%20java1/gki/src/main/resources/static/student.html)
- Chức năng: Hiển thị bảng danh sách sinh viên gọi từ API bằng JavaScript `fetch()`, có ô tìm kiếm và các nút Xem, Sửa, Xóa.

### 🔹 Phần C – Giao diện Quản lý Sinh viên AdminLTE 4:
- Đường dẫn: [http://localhost:8080/index.html](http://localhost:8080/index.html) hoặc [http://localhost:8080/](http://localhost:8080/)
- Tệp tin: [src/main/resources/static/index.html](file:///d:/web%20java1/gki/src/main/resources/static/index.html)
- Chức năng:
  - Thẻ thống kê: Tổng sinh viên, số lớp, mã SV tiếp theo.
  - Bộ lọc tìm kiếm thời gian thực / nút tìm kiếm.
  - Bảng danh sách sinh viên phong cách hiện đại.
  - Form thêm mới / xem chi tiết / cập nhật sinh viên.
  - Nút xóa kèm xác nhận an toàn.

---

## 📦 5. HƯỚNG DẪN NỘP BÀI (GOOGLE CLASSROOM)

1. **Nộp file nén .ZIP:**
   - Xóa thư mục `target` nếu có để giảm dung lượng:
     ```powershell
     ./mvnw.cmd clean
     ```
   - Nén toàn bộ thư mục `gki` thành `gki.zip` hoặc `HoVaTen_MSSV_Lab03.zip`.
   - Tải file nén lên Google Classroom.
2. **Nộp link GitHub:**
   - Khởi tạo git và đẩy lên repository cá nhân:
     ```powershell
     git init
     git add .
     git commit -m "feat: Hoan thanh toan bo Lab 03 Spring Boot CRUD API va AdminLTE"
     git branch -M main
     git remote add origin <link_github_cua_ban>
     git push -u origin main
     ```
   - Dán link GitHub vào phần nộp bài trên Google Classroom.
