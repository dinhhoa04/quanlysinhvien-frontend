import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Profile() {
  const [profile, setProfile] = useState({
    username: '',
    email: '',
    role: ''
  });

  const [passwordForm, setPasswordForm] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  // 1. Lấy thông tin người dùng đang đăng nhập
  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      // Đường link này ta đã dùng ở màn hình Login để phân luồng
      const response = await axios.get('http://localhost:8080/api/v1/auth/profile', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProfile(response.data.data || response.data);
    } catch (error) {
      console.error("Lỗi lấy thông tin cá nhân:", error);
    }
  };

  const handleChange = (e) => {
    setPasswordForm({ ...passwordForm, [e.target.name]: e.target.value });
  };

  // 2. Xử lý đổi mật khẩu
  const handleSubmitPassword = async (e) => {
    e.preventDefault();
    
    // Kiểm tra mật khẩu xác nhận
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      alert("❌ Mật khẩu xác nhận không khớp!");
      return;
    }

    try {
      const token = localStorage.getItem('token');
      // GỌI API ĐỔI MẬT KHẨU (Bạn nhớ check lại đường dẫn API này trong Backend nhé)
      await axios.put('http://localhost:8080/api/v1/auth/change-password', {
        oldPassword: passwordForm.oldPassword,
        newPassword: passwordForm.newPassword
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      alert("✅ Đổi mật khẩu thành công! Vui lòng đăng nhập lại.");
      localStorage.clear();
      window.location.href = '/login'; // Đá văng ra bắt đăng nhập lại
      
    } catch (error) {
      console.error("Lỗi đổi mật khẩu:", error);
      alert("❌ Đổi mật khẩu thất bại! Vui lòng kiểm tra lại mật khẩu cũ.");
    }
  };

  // Làm đẹp cái tên Quyền
  const getRoleName = (role) => {
    if (role === 'ROLE_ADMIN') return 'Quản trị viên (Admin)';
    if (role === 'ROLE_TEACHER') return 'Giảng viên';
    if (role === 'ROLE_STUDENT') return 'Sinh viên';
    return role;
  };

  return (
    <div className="container mt-4">
      <div className="row justify-content-center">
        {/* CỘT TRÁI: THÔNG TIN CÁ NHÂN */}
        <div className="col-md-5 mb-4">
          <div className="card shadow-sm" style={{ borderRadius: '15px', borderTop: '5px solid #0dcaf0' }}>
            <div className="card-body text-center p-4">
              <div className="mb-3">
                <img 
                  src="https://cdn-icons-png.flaticon.com/512/3135/3135715.png" 
                  alt="Avatar" 
                  className="rounded-circle img-thumbnail shadow-sm"
                  style={{ width: '120px', height: '120px' }}
                />
              </div>
              <h4 className="fw-bold text-dark">{profile.username || 'Đang tải...'}</h4>
              <p className="text-muted mb-2">{profile.email || 'Chưa cập nhật email'}</p>
              <span className="badge bg-info text-dark fs-6 px-3 py-2 rounded-pill shadow-sm">
                🎓 {getRoleName(profile.role)}
              </span>
            </div>
          </div>
        </div>

        {/* CỘT PHẢI: FORM ĐỔI MẬT KHẨU */}
        <div className="col-md-7">
          <div className="card shadow-sm" style={{ borderRadius: '15px', borderTop: '5px solid #dc3545' }}>
            <div className="card-body p-4">
              <h4 className="fw-bold text-danger mb-4">🔐 Đổi Mật Khẩu</h4>
              
              <form onSubmit={handleSubmitPassword}>
                <div className="mb-3">
                  <label className="form-label fw-bold">Mật khẩu hiện tại</label>
                  <input 
                    type="password" 
                    className="form-control" 
                    name="oldPassword"
                    value={passwordForm.oldPassword}
                    onChange={handleChange}
                    required 
                    placeholder="Nhập mật khẩu cũ..."
                  />
                </div>
                
                <div className="mb-3">
                  <label className="form-label fw-bold">Mật khẩu mới</label>
                  <input 
                    type="password" 
                    className="form-control" 
                    name="newPassword"
                    value={passwordForm.newPassword}
                    onChange={handleChange}
                    required 
                    placeholder="Nhập mật khẩu mới..."
                  />
                </div>
                
                <div className="mb-4">
                  <label className="form-label fw-bold">Xác nhận mật khẩu mới</label>
                  <input 
                    type="password" 
                    className="form-control" 
                    name="confirmPassword"
                    value={passwordForm.confirmPassword}
                    onChange={handleChange}
                    required 
                    placeholder="Nhập lại mật khẩu mới..."
                  />
                </div>
                
                <button type="submit" className="btn btn-danger fw-bold w-100 shadow-sm">
                  Cập nhật Mật khẩu
                </button>
              </form>
              
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;