import React from 'react';
import { useNavigate } from 'react-router-dom';

function TeacherDashboard() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.clear(); // Xóa sạch token
    navigate('/login');   // Đá về trang đăng nhập
  };

  return (
    <div className="container mt-5">
      <div className="card shadow p-5 text-center" style={{ borderRadius: '20px', borderTop: '5px solid #198754' }}>
        <h1 className="text-success fw-bold mb-3">👨‍🏫 BẢNG ĐIỀU KHIỂN GIẢNG VIÊN</h1>
        <p className="text-muted fs-5">Chào mừng thầy/cô quay trở lại hệ thống!</p>
        <hr className="my-4" />
        <p>Tính năng <b>Xem lịch dạy</b> và <b>Nhập điểm môn học</b> sẽ được cập nhật tại đây.</p>
        <div>
          <button className="btn btn-outline-danger mt-4 fw-bold px-4" onClick={handleLogout}>
            Đăng xuất
          </button>
        </div>
      </div>
    </div>
  );
}

export default TeacherDashboard;