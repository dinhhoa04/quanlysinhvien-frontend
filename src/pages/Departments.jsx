import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Departments() {
  // 1. Hộp chứa danh sách Khoa
  const [departments, setDepartments] = useState([]);

  // 2. Các hộp chứa dùng cho Hộp thoại (Modal) Thêm/Sửa
  const [showModal, setShowModal] = useState(false); // Ẩn/hiện modal
  const [isEditMode, setIsEditMode] = useState(false); // Xác định đang Thêm hay Sửa
  const [currentId, setCurrentId] = useState(null); // Lưu ID của Khoa đang sửa
  
  // Hộp chứa dữ liệu đang gõ trong form
  const [formData, setFormData] = useState({
    name: '',
    description: ''
  });

  useEffect(() => {
    fetchDepartments();
  }, []);

  // ================= CÁC HÀM GỌI API =================

  // Hàm Lấy danh sách (Read)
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

  // Hàm Xóa (Delete)
  const handleDelete = async (id) => {
    // Hiện cảnh báo xác nhận
    if (window.confirm("⚠️ Bạn có chắc chắn muốn xóa Khoa này không?")) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`http://localhost:8080/api/v1/departments/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        alert("Xóa thành công!");
        fetchDepartments(); // Gọi lại API để tự động cập nhật bảng
      } catch (error) {
        console.error("Lỗi xóa khoa:", error);
        alert("Xóa thất bại! Có thể khoa này đang có sinh viên.");
      }
    }
  };

  // Hàm Lưu dữ liệu (Create / Update)
  const handleSubmit = async (e) => {
    e.preventDefault(); // Chặn việc web tự tải lại trang khi bấm submit
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };

      if (isEditMode) {
        // Nếu là chế độ Sửa -> Gọi API PUT
        await axios.put(`http://localhost:8080/api/v1/departments/${currentId}`, formData, config);
        alert("Cập nhật Khoa thành công!");
      } else {
        // Nếu là chế độ Thêm mới -> Gọi API POST
        await axios.post('http://localhost:8080/api/v1/departments', formData, config);
        alert("Thêm Khoa mới thành công!");
      }

      // Làm xong thì đóng hộp thoại và tải lại bảng
      closeModal();
      fetchDepartments();
    } catch (error) {
      console.error("Lỗi lưu dữ liệu:", error);
      alert("Có lỗi xảy ra, vui lòng thử lại!");
    }
  };

  // ================= CÁC HÀM XỬ LÝ GIAO DIỆN =================

  // Bắt sự kiện khi gõ vào ô input
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Mở modal để Thêm mới
  const openAddModal = () => {
    setIsEditMode(false);
    setFormData({ name: '', description: '' }); // Xóa trắng form
    setShowModal(true);
  };

  // Mở modal để Sửa
  const openEditModal = (dept) => {
    setIsEditMode(true);
    setCurrentId(dept.id);
    setFormData({ name: dept.name, description: dept.description }); // Đổ dữ liệu cũ vào form
    setShowModal(true);
  };

  // Đóng modal
  const closeModal = () => setShowModal(false);

  // ================= GIAO DIỆN CHÍNH =================
  return (
    <div className="card shadow-sm p-4" style={{ borderRadius: '15px' }}>
      
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3 className="text-primary fw-bold mb-0">🏢 Quản lý Khoa</h3>
        <button className="btn btn-success fw-bold shadow-sm" onClick={openAddModal}>
          + Thêm Khoa Mới
        </button>
      </div>

      {/* Table */}
      <div className="table-responsive">
        <table className="table table-hover table-bordered align-middle shadow-sm">
          <thead className="table-dark">
            <tr>
              <th scope="col" className="text-center" style={{ width: '10%' }}>ID</th>
              <th scope="col" style={{ width: '30%' }}>Tên Khoa</th>
              <th scope="col" style={{ width: '40%' }}>Mô tả</th>
              <th scope="col" className="text-center" style={{ width: '20%' }}>Hành động</th>
            </tr>
          </thead>
          <tbody>
            {departments && departments.length > 0 ? (
              departments.map((dept) => (
                <tr key={dept.id}>
                  <td className="text-center fw-bold text-secondary">{dept.id}</td>
                  <td className="fw-bold text-primary">{dept.name}</td>
                  <td>{dept.description}</td>
                  <td className="text-center">
                    <button 
                      className="btn btn-sm btn-warning me-2 fw-bold text-dark"
                      onClick={() => openEditModal(dept)}
                    >
                      ✏️ Sửa
                    </button>
                    <button 
                      className="btn btn-sm btn-danger fw-bold"
                      onClick={() => handleDelete(dept.id)}
                    >
                      🗑️ Xóa
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="text-center text-muted py-4 fst-italic">
                  Đang tải dữ liệu hoặc chưa có Khoa nào trong hệ thống...
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ================= MODAL THÊM/SỬA ================= */}
      {showModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content shadow-lg" style={{ borderRadius: '15px' }}>
              
              <div className="modal-header bg-primary text-white" style={{ borderTopLeftRadius: '15px', borderTopRightRadius: '15px' }}>
                <h5 className="modal-title fw-bold">
                  {isEditMode ? '✏️ Cập nhật Khoa' : '✨ Thêm Khoa Mới'}
                </h5>
                <button type="button" className="btn-close btn-close-white" onClick={closeModal}></button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label fw-bold">Tên Khoa (*)</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="VD: Khoa Kinh tế..."
                      required 
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-bold">Mô tả</label>
                    <textarea 
                      className="form-control" 
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      rows="3" 
                      placeholder="Nhập mô tả khoa..."
                    ></textarea>
                  </div>
                </div>

                <div className="modal-footer bg-light" style={{ borderBottomLeftRadius: '15px', borderBottomRightRadius: '15px' }}>
                  <button type="button" className="btn btn-secondary fw-bold" onClick={closeModal}>Hủy</button>
                  <button type="submit" className="btn btn-primary fw-bold">
                    {isEditMode ? 'Lưu Thay Đổi' : 'Thêm Mới'}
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

export default Departments;