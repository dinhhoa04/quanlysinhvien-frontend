import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';

function Sidebar() {
  const navigate = useNavigate();
  
  // LẤY QUYỀN TỪ KÉT SẮT RA ĐỂ KIỂM TRA
  const userRole = localStorage.getItem('role'); 

  const handleLogout = () => {
    localStorage.clear(); // Nên dùng clear() để xóa sạch cả token lẫn role
    navigate('/login');
  };

  // Mình gom chung cái class của NavLink lại thành 1 hàm để code đỡ bị rối mắt (Clean Code)
  const navLinkClass = ({ isActive }) => 
    `nav-link text-white mb-2 p-3 ${isActive ? 'bg-primary fw-bold shadow-sm rounded' : ''}`;

  return (
    <div className="bg-dark text-white d-flex flex-column p-3 shadow" style={{ width: '260px', minHeight: '100vh' }}>
      <h3 className="text-center fw-bold mb-4 mt-2 text-info">🎓 QLSV</h3>
      <hr className="text-secondary" />
      
      <ul className="nav nav-pills flex-column mb-auto gap-2">

        {/* ================= 1. MENU CỦA ADMIN ================= */}
        {userRole === 'ROLE_ADMIN' && (
          <>
            <li className="nav-item"><NavLink to="/dashboard" className={navLinkClass}>📊 Tổng quan</NavLink></li>
            <li className="nav-item"><NavLink to="/departments" className={navLinkClass}>🏢 Quản lý Khoa</NavLink></li>
            <li className="nav-item"><NavLink to="/teachers" className={navLinkClass}>👨‍🏫 Giảng viên</NavLink></li>
            <li className="nav-item"><NavLink to="/students" className={navLinkClass}>👨‍🎓 Sinh viên</NavLink></li>
            <li className="nav-item"><NavLink to="/subjects" className={navLinkClass}>📚 Môn học</NavLink></li>
            
            {/* THÊM MENU QUẢN LÝ LỚP HỌC VÀO ĐÂY */}
            <li className="nav-item"><NavLink to="/classes" className={navLinkClass}>🏫 Quản lý Lớp học</NavLink></li>
            
            <li className="nav-item"><NavLink to="/enrollments" className={navLinkClass}>📝 Đăng ký & Điểm</NavLink></li>
            
            {/* THÊM NÚT HỒ SƠ CHO ADMIN LUÔN */}
            <li className="nav-item"><NavLink to="/profile" className={navLinkClass}>⚙️ Hồ sơ & Mật khẩu</NavLink></li>
          </>
        )}

        {/* ================= 2. MENU CỦA GIẢNG VIÊN ================= */}
        {userRole === 'ROLE_TEACHER' && (
          <>
            <li className="nav-item"><NavLink to="/teacher-dashboard" className={navLinkClass}>👨‍🏫 Bảng điều khiển</NavLink></li>
            <li className="nav-item"><NavLink to="/my-classes" className={navLinkClass}>📚 Lớp học của tôi</NavLink></li>
            <li className="nav-item"><NavLink to="/grading" className={navLinkClass}>📝 Nhập / Sửa điểm</NavLink></li>
            <li className="nav-item"><NavLink to="/profile" className={navLinkClass}>⚙️ Hồ sơ & Mật khẩu</NavLink></li>
          </>
        )}

        {/* ================= 3. MENU CỦA SINH VIÊN ================= */}
        {userRole === 'ROLE_STUDENT' && (
          <>
            <li className="nav-item"><NavLink to="/student-dashboard" className={navLinkClass}>👨‍🎓 Góc học tập</NavLink></li>
            <li className="nav-item"><NavLink to="/my-grades" className={navLinkClass}>📊 Kết quả học tập</NavLink></li>
            <li className="nav-item"><NavLink to="/register-subjects" className={navLinkClass}>✍️ Đăng ký môn học</NavLink></li>
            <li className="nav-item"><NavLink to="/profile" className={navLinkClass}>⚙️ Hồ sơ & Mật khẩu</NavLink></li>
          </>
        )}

      </ul>
      
      <hr className="text-secondary" />
      <button className="btn btn-outline-danger w-100 fw-bold" onClick={handleLogout}>
        Đăng Xuất
      </button>
    </div>
  );
}

export default Sidebar;