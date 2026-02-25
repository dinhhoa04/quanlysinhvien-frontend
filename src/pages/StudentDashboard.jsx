import React from 'react';
import { useNavigate } from 'react-router-dom';

function StudentDashboard() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.clear(); 
    navigate('/login');   
  };

  return (
    <div className="container mt-5">
      <div className="card shadow p-5 text-center" style={{ borderRadius: '20px', borderTop: '5px solid #ffc107' }}>
        <h1 className="text-warning fw-bold mb-3 text-dark">👨‍🎓 GÓC HỌC TẬP SINH VIÊN</h1>
        <p className="text-muted fs-5">Chào mừng bạn quay trở lại trường học!</p>
        <hr className="my-4" />
        <p>Tính năng <b>Xem Điểm</b>, <b>Đăng ký tín chỉ</b> và <b>Xem lịch thi</b> sẽ xuất hiện ở đây.</p>
        <div>
          <button className="btn btn-outline-danger mt-4 fw-bold px-4" onClick={handleLogout}>
            Đăng xuất
          </button>
        </div>
      </div>
    </div>
  );
}

export default StudentDashboard;