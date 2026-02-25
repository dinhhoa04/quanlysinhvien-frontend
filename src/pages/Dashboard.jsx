import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios'; // Nhúng Axios để gọi API

function Dashboard() {
  const navigate = useNavigate();

  // 1. Tạo một cái "hộp" (state) để chứa các con số thống kê
  const [stats, setStats] = useState({
    totalDepartments: 0,
    totalTeachers: 0,
    totalStudents: 0,
    totalSubjects: 0,
    totalEnrollments: 0
  });

  // 2. useEffect: Chạy hàm gọi API NGAY LẬP TỨC khi trang vừa load xong
  useEffect(() => {
    fetchDashboardData();
  }, []); // Dấu ngoặc vuông rỗng nghĩa là "Chỉ chạy đúng 1 lần khi mở trang"

  // 3. Hàm gọi API lấy số liệu
  const fetchDashboardData = async () => {
    try {
      // Lấy chìa khóa từ két sắt
      const token = localStorage.getItem('token'); 
      
      // Gọi API và kẹp chìa khóa vào phần Headers (Giống tab Authorization trên Postman)
      const response = await axios.get('http://localhost:8080/api/v1/dashboard/overview', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      // Đổ dữ liệu lấy được từ Backend vào cái "hộp" state ở trên
      setStats(response.data.data); 
      
    } catch (error) {
      console.error("Lỗi lấy dữ liệu:", error);
      // Nếu Backend báo 401 (Token hết hạn hoặc sai), tự động đuổi ra trang Đăng nhập
      if (error.response && error.response.status === 401) {
        alert("Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại!");
        handleLogout();
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <div className="container-fluid p-0" style={{ backgroundColor: '#f4f6f9', minHeight: '100vh' }}>
      <nav className="navbar navbar-dark bg-dark px-4 shadow">
        <span className="navbar-brand mb-0 h1 fw-bold">🎓 Quản Lý Sinh Viên</span>
        <button className="btn btn-danger fw-bold shadow-sm" onClick={handleLogout}>
          Đăng Xuất
        </button>
      </nav>

      <div className="container mt-5">
        <h2 className="fw-bold text-dark mb-4">Tổng quan hệ thống</h2>
        
        {/* Vẽ các thẻ thống kê bằng Bootstrap Grid (Chia cột) */}
        <div className="row">
          
          {/* Thẻ Khoa */}
          <div className="col-md-3 mb-4">
            <div className="card text-white bg-primary shadow" style={{ borderRadius: '15px' }}>
              <div className="card-body">
                <h5 className="card-title fw-bold">🏢 Tổng số Khoa</h5>
                <h1 className="display-4 fw-bold">{stats.totalDepartments}</h1>
              </div>
            </div>
          </div>

          {/* Thẻ Giảng viên */}
          <div className="col-md-3 mb-4">
            <div className="card text-white bg-success shadow" style={{ borderRadius: '15px' }}>
              <div className="card-body">
                <h5 className="card-title fw-bold">👨‍🏫 Giảng viên</h5>
                <h1 className="display-4 fw-bold">{stats.totalTeachers}</h1>
              </div>
            </div>
          </div>

          {/* Thẻ Sinh viên */}
          <div className="col-md-3 mb-4">
            <div className="card text-white bg-warning shadow" style={{ borderRadius: '15px' }}>
              <div className="card-body">
                <h5 className="card-title fw-bold">👨‍🎓 Sinh viên</h5>
                <h1 className="display-4 fw-bold">{stats.totalStudents}</h1>
              </div>
            </div>
          </div>

          {/* Thẻ Môn học */}
          <div className="col-md-3 mb-4">
            <div className="card text-white bg-danger shadow" style={{ borderRadius: '15px' }}>
              <div className="card-body">
                <h5 className="card-title fw-bold">📚 Môn học</h5>
                <h1 className="display-4 fw-bold">{stats.totalSubjects}</h1>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default Dashboard;