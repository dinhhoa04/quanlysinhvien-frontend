import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Teachers() {
  // 1. CÁC HỘP CHỨA (STATE)
  const [teachers, setTeachers] = useState([]);
  const [departments, setDepartments] = useState([]); // Hộp chứa danh sách Khoa cho Dropdown
  
  const [showModal, setShowModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  
  // Hộp chứa form (Khớp 100% với TeacherRequest.java)
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    username: '',
    password: '',
    departmentId: '' // Chứa ID của Khoa được chọn
  });

  // 2. CHẠY TỰ ĐỘNG KHI MỞ TRANG
  useEffect(() => {
    fetchTeachers();
    fetchDepartments(); // Gọi thêm API lấy Khoa
  }, []);

  // ================= CÁC HÀM GỌI API =================
  const fetchTeachers = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:8080/api/v1/teachers', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTeachers(response.data.data);
    } catch (error) {
      console.error("Lỗi lấy danh sách giảng viên:", error);
    }
  };

  const fetchDepartments = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:8080/api/v1/departments', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDepartments(response.data.data);
    } catch (error) {
      console.error("Lỗi lấy danh sách khoa:", error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("⚠️ Bạn có chắc chắn muốn xóa Giảng viên này không?")) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`http://localhost:8080/api/v1/teachers/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        alert("Xóa thành công!");
        fetchTeachers();
      } catch (error) {
        console.error("Lỗi xóa giảng viên:", error);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };

      if (isEditMode) {
        await axios.put(`http://localhost:8080/api/v1/teachers/${currentId}`, formData, config);
        alert("Cập nhật Giảng viên thành công!");
      } else {
        await axios.post('http://localhost:8080/api/v1/teachers', formData, config);
        alert("Thêm Giảng viên thành công! Tài khoản đăng nhập đã được tạo.");
      }

      closeModal();
      fetchTeachers();
    } catch (error) {
      console.error("Lỗi lưu dữ liệu:", error);
      alert("Lỗi! Kiểm tra xem Username hoặc Email đã tồn tại chưa nhé.");
    }
  };

  // ================= XỬ LÝ GIAO DIỆN =================
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const openAddModal = () => {
    setIsEditMode(false);
    setFormData({ fullName: '', phone: '', email: '', username: '', password: '', departmentId: '' });
    setShowModal(true);
  };

  const openEditModal = (teacher) => {
    setIsEditMode(true);
    setCurrentId(teacher.id);
    
    // Kỹ thuật dò ngược: Tìm ID của Khoa dựa trên Tên Khoa
    const matchedDept = departments.find(d => d.name === teacher.departmentName);
    const matchedDeptId = matchedDept ? matchedDept.id : '';

    setFormData({ 
      fullName: teacher.fullName, 
      phone: teacher.phone || '', 
      email: teacher.email || '',       // Bỏ chữ .user đi
      username: teacher.username || '', // Bỏ chữ .user đi
      password: '', 
      departmentId: matchedDeptId       // Đổ ID vừa dò được vào Dropdown
    });
    setShowModal(true);
  };

  const closeModal = () => setShowModal(false);

  return (
    <div className="card shadow-sm p-4" style={{ borderRadius: '15px' }}>
      
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3 className="text-success fw-bold mb-0">👨‍🏫 Quản lý Giảng viên</h3>
        <button className="btn btn-success fw-bold shadow-sm" onClick={openAddModal}>
          + Thêm Giảng viên
        </button>
      </div>

      {/* Table */}
      <div className="table-responsive">
        <table className="table table-hover table-bordered align-middle shadow-sm">
          <thead className="table-dark">
            <tr>
              <th className="text-center" style={{ width: '5%' }}>ID</th>
              <th style={{ width: '20%' }}>Họ và Tên</th>
              <th style={{ width: '20%' }}>Thuộc Khoa</th>
              <th style={{ width: '20%' }}>Email / Username</th>
              <th className="text-center" style={{ width: '15%' }}>SĐT</th>
              <th className="text-center" style={{ width: '20%' }}>Hành động</th>
            </tr>
          </thead>
          <tbody>
            {teachers && teachers.length > 0 ? (
              teachers.map((teacher) => (
                <tr key={teacher.id}>
                  <td className="text-center fw-bold text-secondary">{teacher.id}</td>
                  <td className="fw-bold text-success">{teacher.fullName}</td>
                  
                  {/* HIỂN THỊ TÊN KHOA BẰNG CÁCH TRUY CẬP VÀO OBJECT LỒNG NHAU */}
                  {/* HIỂN THỊ TÊN KHOA DẠNG PHẲNG */}
                  <td className="fw-bold text-primary">
                    {teacher.departmentName || 'Chưa có khoa'}
                  </td>
                  
                  {/* HIỂN THỊ EMAIL / USERNAME DẠNG PHẲNG */}
                  <td>
                    <div>📧 {teacher.email || 'N/A'}</div>
                    <div className="text-muted" style={{fontSize: '0.85rem'}}>
                      👤 {teacher.username || 'N/A'}
                    </div>
                  </td>
                  
                  <td className="text-center">{teacher.phone}</td>
                  <td className="text-center">
                    <button className="btn btn-sm btn-warning me-2 fw-bold text-dark" onClick={() => openEditModal(teacher)}>✏️ Sửa</button>
                    <button className="btn btn-sm btn-outline-danger fw-bold" onClick={() => handleDelete(teacher.id)}>🗑️ Xóa</button>
                  </td>
                </tr>
              ))
            ) : (
              <tr><td colSpan="6" className="text-center text-muted py-4 fst-italic">Chưa có Giảng viên nào...</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ================= MODAL THÊM/SỬA ================= */}
      {showModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered modal-lg"> {/* Dùng modal-lg cho form to hơn */}
            <div className="modal-content shadow-lg" style={{ borderRadius: '15px' }}>
              
              <div className="modal-header bg-success text-white" style={{ borderTopLeftRadius: '15px', borderTopRightRadius: '15px' }}>
                <h5 className="modal-title fw-bold">
                  {isEditMode ? '✏️ Cập nhật Giảng viên' : '✨ Thêm Giảng viên Mới'}
                </h5>
                <button type="button" className="btn-close btn-close-white" onClick={closeModal}></button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="modal-body row"> {/* Chia 2 cột cho đẹp */}
                  
                  {/* CỘT 1: THÔNG TIN CÁ NHÂN */}
                  <div className="col-md-6">
                    <h6 className="text-success fw-bold mb-3 border-bottom pb-2">Thông tin cá nhân</h6>
                    
                    <div className="mb-3">
                      <label className="form-label fw-bold">Họ và Tên (*)</label>
                      <input type="text" className="form-control" name="fullName" value={formData.fullName} onChange={handleChange} required />
                    </div>

                    <div className="mb-3">
                      <label className="form-label fw-bold">Số điện thoại</label>
                      <input type="text" className="form-control" name="phone" value={formData.phone} onChange={handleChange} />
                    </div>

                    <div className="mb-3">
                      <label className="form-label fw-bold">Thuộc Khoa (*)</label>
                      {/* ĐÂY LÀ DROPDOWN CHỌN KHOA */}
                      <select 
                        className="form-select" 
                        name="departmentId" 
                        value={formData.departmentId} 
                        onChange={handleChange} 
                        required
                      >
                        <option value="">-- Chọn Khoa --</option>
                        {departments.map(dept => (
                          <option key={dept.id} value={dept.id}>
                            {dept.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* CỘT 2: TÀI KHOẢN ĐĂNG NHẬP */}
                  <div className="col-md-6">
                    <h6 className="text-success fw-bold mb-3 border-bottom pb-2">Tài khoản đăng nhập</h6>
                    
                    <div className="mb-3">
                      <label className="form-label fw-bold">Email (*)</label>
                      <input type="email" className="form-control" name="email" value={formData.email} onChange={handleChange} required />
                    </div>

                    <div className="mb-3">
                      <label className="form-label fw-bold">Tên đăng nhập (Username) (*)</label>
                      <input type="text" className="form-control" name="username" value={formData.username} onChange={handleChange} required disabled={isEditMode} /> {/* Không cho sửa username */}
                    </div>

                    <div className="mb-3">
                      <label className="form-label fw-bold">Mật khẩu {isEditMode ? '(Bỏ trống nếu không đổi)' : '(*)'}</label>
                      <input type="password" className="form-control" name="password" value={formData.password} onChange={handleChange} required={!isEditMode} />
                    </div>
                  </div>

                </div>

                <div className="modal-footer bg-light" style={{ borderBottomLeftRadius: '15px', borderBottomRightRadius: '15px' }}>
                  <button type="button" className="btn btn-secondary fw-bold" onClick={closeModal}>Hủy</button>
                  <button type="submit" className="btn btn-success fw-bold">
                    {isEditMode ? 'Lưu Thay Đổi' : 'Tạo Giảng Viên & Tài Khoản'}
                  </button>
                </div>
              </form>
              
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Teachers;