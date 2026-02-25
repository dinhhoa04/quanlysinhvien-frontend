import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault(); 
    
    try {
      // 1. Gọi API Đăng nhập để lấy Token
      const loginResponse = await axios.post('http://localhost:8080/api/v1/auth/login', {
        username: username,
        password: password
      });

      const token = loginResponse.data.data.accessToken;
      
      // Cất Token vào két sắt
      localStorage.setItem('token', token);

      // =================================================================
      // BƯỚC MỚI: DÙNG TOKEN VỪA LẤY ĐỂ GỌI API LẤY THÔNG TIN PROFILE
      // =================================================================
      // Lưu ý: Sửa lại đường dẫn '/api/v1/auth/profile' cho khớp với Backend của bạn
      const profileResponse = await axios.get('http://localhost:8080/api/v1/auth/profile', {
        headers: { Authorization: `Bearer ${token}` }
      });

      // Rút lấy quyền từ dữ liệu Backend trả về (ví dụ: 'ROLE_ADMIN', 'ROLE_STUDENT'...)
      const userRole = profileResponse.data.data.role; 
      
      // Cất luôn Quyền vào két sắt để sau này dùng ẩn/hiện nút (nếu cần)
      localStorage.setItem('role', userRole);

      // =================================================================
      // HỆ THỐNG PHÂN LUỒNG GIAO DIỆN (ROLE-BASED ROUTING)
      // =================================================================
      if (userRole === 'ROLE_ADMIN') {
        alert("Đăng nhập thành công! Chào mừng Quản trị viên.");
        navigate('/dashboard'); // Giao diện cũ của bạn
      } 
      else if (userRole === 'ROLE_TEACHER') {
        alert("Đăng nhập thành công! Chào mừng Giảng viên.");
        navigate('/teacher-dashboard'); // Giao diện mới (sẽ tạo)
      } 
      else if (userRole === 'ROLE_STUDENT') {
        alert("Đăng nhập thành công! Chào mừng Sinh viên.");
        navigate('/student-dashboard'); // Giao diện mới (sẽ tạo)
      } 
      else {
        // Đề phòng trường hợp role không xác định
        navigate('/dashboard'); 
      }

    } catch (error) {
      alert("Sai tài khoản hoặc mật khẩu! Vui lòng thử lại.");
      console.error("Lỗi đăng nhập:", error);
    }
  };

  return (
    <div className="container d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
      <div className="card shadow p-4" style={{ width: '400px', borderRadius: '15px' }}>
        <h3 className="text-center mb-4 text-primary fw-bold">ĐĂNG NHẬP</h3>
        
        <form onSubmit={handleLogin}>
          <div className="mb-3">
            <label className="form-label fw-bold">Tài khoản</label>
            <input
              type="text"
              className="form-control"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Nhập tên đăng nhập..."
              required
            />
          </div>
          
          <div className="mb-4">
            <label className="form-label fw-bold">Mật khẩu</label>
            <input
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nhập mật khẩu..."
              required
            />
          </div>
          
          <button type="submit" className="btn btn-primary w-100 fw-bold fs-5">
            Đăng Nhập
          </button>
        </form>
        
      </div>
    </div>
  );
}

export default Login;