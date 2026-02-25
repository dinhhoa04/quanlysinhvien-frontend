import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Students() {
  // ================= 1. HỘP CHỨA (STATE) =================
  const [students, setStudents] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [searchTerm, setSearchTerm] = useState(''); // Hộp chứa từ khóa tìm kiếm
  
  const [showModal, setShowModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  
  const [formData, setFormData] = useState({
    studentCode: '',
    fullName: '',
    dob: '',
    className: '',
    departmentId: '',
    username: '',
    password: '',
    email: ''
  });

  useEffect(() => {
    fetchStudents();
    fetchDepartments();
  }, []);

  // ================= 2. CÁC HÀM GỌI API =================
  const fetchStudents = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:8080/api/v1/students', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStudents(response.data.data);
    } catch (error) {
      console.error("Lỗi lấy danh sách sinh viên:", error);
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
    if (window.confirm("⚠️ Bạn có chắc chắn muốn xóa Sinh viên này không?")) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`http://localhost:8080/api/v1/students/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        alert("Xóa thành công!");
        fetchStudents();
      } catch (error) {
        console.error("Lỗi xóa sinh viên:", error);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };

      if (isEditMode) {
        await axios.put(`http://localhost:8080/api/v1/students/${currentId}`, formData, config);
        alert("Cập nhật Sinh viên thành công!");
      } else {
        await axios.post('http://localhost:8080/api/v1/students', formData, config);
        alert("Thêm Sinh viên thành công! Tài khoản đăng nhập đã được tạo.");
      }

      closeModal();
      fetchStudents();
    } catch (error) {
      console.error("Lỗi lưu dữ liệu:", error);
      alert("Lỗi! Kiểm tra xem Mã SV, Username hoặc Email đã tồn tại chưa nhé.");
    }
  };

  // ================= 3. TIỆN ÍCH XỬ LÝ NGÀY THÁNG =================
  
  // Hàm 1: Biến ngày từ DB (2000-01-01T...) thành yyyy-MM-dd để nhét vào form Sửa
  const formatDateForInput = (dateString) => {
    if (!dateString) return '';
    const d = new Date(dateString);
    return d.toISOString().split('T')[0];
  };

  // Hàm 2: Biến ngày từ DB thành DD/MM/YYYY để in ra Bảng cho đẹp
  const formatDateForTable = (dateString) => {
    if (!dateString) return 'N/A';
    const d = new Date(dateString);
    return d.toLocaleDateString('vi-VN'); 
  };

  // ================= 4. XỬ LÝ GIAO DIỆN & MODAL =================
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const openAddModal = () => {
    setIsEditMode(false);
    setFormData({ 
      studentCode: '', fullName: '', dob: '', className: '', 
      departmentId: '', username: '', password: '', email: '' 
    });
    setShowModal(true);
  };

  const openEditModal = (student) => {
    setIsEditMode(true);
    setCurrentId(student.id);
    
    // Dò ngược ID khoa từ Tên khoa
    const matchedDept = departments.find(d => d.name === student.departmentName);
    const matchedDeptId = matchedDept ? matchedDept.id : '';

    setFormData({ 
      studentCode: student.studentCode || '',
      fullName: student.fullName || '', 
      dob: formatDateForInput(student.dob), // Dùng máy bào ngày
      className: student.className || '',
      email: student.email || '',       
      username: student.username || '', 
      password: '', 
      departmentId: matchedDeptId       
    });
    setShowModal(true);
  };

  const closeModal = () => setShowModal(false);

  // Tính toán danh sách sinh viên sau khi Lọc (Tìm kiếm)
  const filteredStudents = students.filter(student => 
    student.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    student.studentCode.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // ================= 5. GIAO DIỆN CHÍNH =================
  return (
    <div className="card shadow-sm p-4" style={{ borderRadius: '15px' }}>
      
      {/* Header & Thanh Tìm kiếm */}
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <h3 className="text-warning fw-bold mb-0 text-dark">👨‍🎓 Quản lý Sinh viên</h3>
        
        {/* Ô Tìm kiếm xịn sò */}
        <div className="input-group" style={{ maxWidth: '300px' }}>
          <span className="input-group-text bg-white">🔍</span>
          <input 
            type="text" 
            className="form-control" 
            placeholder="Tìm Mã SV hoặc Tên..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <button className="btn btn-warning fw-bold shadow-sm" onClick={openAddModal}>
          + Thêm Sinh viên
        </button>
      </div>

      {/* Table */}
      <div className="table-responsive">
        <table className="table table-hover table-bordered align-middle shadow-sm">
          <thead className="table-dark">
            <tr>
              <th className="text-center" style={{ width: '10%' }}>Mã SV</th>
              <th style={{ width: '20%' }}>Họ và Tên</th>
              <th className="text-center" style={{ width: '10%' }}>Ngày sinh</th>
              <th className="text-center" style={{ width: '10%' }}>Lớp</th>
              <th style={{ width: '15%' }}>Thuộc Khoa</th>
              <th style={{ width: '15%' }}>Tài khoản</th>
              <th className="text-center" style={{ width: '20%' }}>Hành động</th>
            </tr>
          </thead>
          <tbody>
            {filteredStudents.length > 0 ? (
              filteredStudents.map((student) => (
                <tr key={student.id}>
                  <td className="text-center fw-bold text-danger">{student.studentCode}</td>
                  <td className="fw-bold">{student.fullName}</td>
                  <td className="text-center">{formatDateForTable(student.dob)}</td>
                  <td className="text-center">
                    <span className="badge bg-secondary">{student.className || 'Chưa xếp lớp'}</span>
                  </td>
                  <td className="fw-bold text-primary">{student.departmentName || 'N/A'}</td>
                  <td>
                    <div>📧 {student.email || 'N/A'}</div>
                    <div className="text-muted" style={{fontSize: '0.85rem'}}>👤 {student.username || 'N/A'}</div>
                  </td>
                  <td className="text-center">
                    <button className="btn btn-sm btn-outline-primary me-2 fw-bold" onClick={() => openEditModal(student)}>✏️ Sửa</button>
                    <button className="btn btn-sm btn-outline-danger fw-bold" onClick={() => handleDelete(student.id)}>🗑️ Xóa</button>
                  </td>
                </tr>
              ))
            ) : (
              <tr><td colSpan="7" className="text-center text-muted py-4 fst-italic">Không tìm thấy Sinh viên nào...</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ================= MODAL THÊM/SỬA ================= */}
      {showModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content shadow-lg" style={{ borderRadius: '15px' }}>
              
              <div className="modal-header bg-warning text-dark" style={{ borderTopLeftRadius: '15px', borderTopRightRadius: '15px' }}>
                <h5 className="modal-title fw-bold">
                  {isEditMode ? '✏️ Cập nhật Sinh viên' : '✨ Thêm Sinh viên Mới'}
                </h5>
                <button type="button" className="btn-close" onClick={closeModal}></button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="modal-body row">
                  
                  {/* CỘT 1: THÔNG TIN HỌC VỤ */}
                  <div className="col-md-6">
                    <h6 className="text-warning fw-bold mb-3 border-bottom pb-2 text-dark">Thông tin Học vụ</h6>
                    
                    <div className="row">
                      <div className="col-6 mb-3">
                        <label className="form-label fw-bold">Mã SV (*)</label>
                        <input type="text" className="form-control" name="studentCode" value={formData.studentCode} onChange={handleChange} required />
                      </div>
                      <div className="col-6 mb-3">
                        <label className="form-label fw-bold">Lớp</label>
                        <input type="text" className="form-control" name="className" value={formData.className} onChange={handleChange} />
                      </div>
                    </div>

                    <div className="mb-3">
                      <label className="form-label fw-bold">Thuộc Khoa (*)</label>
                      <select className="form-select" name="departmentId" value={formData.departmentId} onChange={handleChange} required>
                        <option value="">-- Chọn Khoa --</option>
                        {departments.map(dept => (
                          <option key={dept.id} value={dept.id}>{dept.name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="mb-3">
                      <label className="form-label fw-bold">Họ và Tên (*)</label>
                      <input type="text" className="form-control" name="fullName" value={formData.fullName} onChange={handleChange} required />
                    </div>

                    <div className="mb-3">
                      <label className="form-label fw-bold">Ngày sinh</label>
                      <input type="date" className="form-control" name="dob" value={formData.dob} onChange={handleChange} />
                    </div>
                  </div>

                  {/* CỘT 2: TÀI KHOẢN ĐĂNG NHẬP */}
                  <div className="col-md-6">
                    <h6 className="text-warning fw-bold mb-3 border-bottom pb-2 text-dark">Tài khoản Sinh viên</h6>
                    
                    <div className="mb-3">
                      <label className="form-label fw-bold">Email (*)</label>
                      <input type="email" className="form-control" name="email" value={formData.email} onChange={handleChange} required />
                    </div>

                    <div className="mb-3">
                      <label className="form-label fw-bold">Tên đăng nhập (*)</label>
                      <input type="text" className="form-control" name="username" value={formData.username} onChange={handleChange} required disabled={isEditMode} />
                    </div>

                    <div className="mb-3">
                      <label className="form-label fw-bold">Mật khẩu {isEditMode ? '(Bỏ trống nếu không đổi)' : '(*)'}</label>
                      <input type="password" className="form-control" name="password" value={formData.password} onChange={handleChange} required={!isEditMode} />
                    </div>
                  </div>

                </div>

                <div className="modal-footer bg-light" style={{ borderBottomLeftRadius: '15px', borderBottomRightRadius: '15px' }}>
                  <button type="button" className="btn btn-secondary fw-bold" onClick={closeModal}>Hủy</button>
                  <button type="submit" className="btn btn-warning fw-bold text-dark">
                    {isEditMode ? 'Lưu Thay Đổi' : 'Tạo Sinh Viên'}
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

export default Students;