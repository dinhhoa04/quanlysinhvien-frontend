import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Subjects() {
  const [subjects, setSubjects] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  
  // 1. BỔ SUNG subjectCode VÀO HỘP CHỨA
  const [formData, setFormData] = useState({
    subjectCode: '',
    name: '',
    credits: '' 
  });

  useEffect(() => {
    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:8080/api/v1/subjects', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSubjects(response.data.data);
    } catch (error) {
      console.error("Lỗi lấy danh sách môn học:", error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("⚠️ Bạn có chắc chắn muốn xóa Môn học này không?")) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`http://localhost:8080/api/v1/subjects/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        alert("Xóa thành công!");
        fetchSubjects();
      } catch (error) {
        console.error("Lỗi xóa môn học:", error);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };

      if (isEditMode) {
        await axios.put(`http://localhost:8080/api/v1/subjects/${currentId}`, formData, config);
        alert("Cập nhật Môn học thành công!");
      } else {
        await axios.post('http://localhost:8080/api/v1/subjects', formData, config);
        alert("Thêm Môn học mới thành công!");
      }

      closeModal();
      fetchSubjects();
    } catch (error) {
      console.error("Lỗi lưu dữ liệu:", error);
      alert("Có lỗi xảy ra! Hãy kiểm tra xem Mã Môn Học có bị trùng không nhé.");
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const openAddModal = () => {
    setIsEditMode(false);
    // 2. NHỚ RESET subjectCode KHI THÊM MỚI
    setFormData({ subjectCode: '', name: '', credits: '' }); 
    setShowModal(true);
  };

  const openEditModal = (subject) => {
    setIsEditMode(true);
    setCurrentId(subject.id);
    // 3. ĐỔ DỮ LIỆU CŨ VÀO FORM (Bao gồm subjectCode)
    setFormData({ 
      subjectCode: subject.subjectCode, 
      name: subject.name, 
      credits: subject.credits 
    }); 
    setShowModal(true);
  };

  const closeModal = () => setShowModal(false);

  return (
    <div className="card shadow-sm p-4" style={{ borderRadius: '15px' }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3 className="text-danger fw-bold mb-0">📚 Quản lý Môn học</h3>
        <button className="btn btn-danger fw-bold shadow-sm" onClick={openAddModal}>
          + Thêm Môn Học
        </button>
      </div>

      <div className="table-responsive">
        <table className="table table-hover table-bordered align-middle shadow-sm">
          <thead className="table-dark">
            <tr>
              <th scope="col" className="text-center" style={{ width: '5%' }}>ID</th>
              <th scope="col" className="text-center" style={{ width: '15%' }}>Mã Môn</th> {/* THÊM CỘT MÃ MÔN */}
              <th scope="col" style={{ width: '35%' }}>Tên Môn Học</th>
              <th scope="col" className="text-center" style={{ width: '15%' }}>Số tín chỉ</th>
              <th scope="col" className="text-center" style={{ width: '30%' }}>Hành động</th>
            </tr>
          </thead>
          <tbody>
            {subjects && subjects.length > 0 ? (
              subjects.map((sub) => (
                <tr key={sub.id}>
                  <td className="text-center fw-bold text-secondary">{sub.id}</td>
                  {/* HIỂN THỊ MÃ MÔN */}
                  <td className="text-center fw-bold text-danger">{sub.subjectCode}</td> 
                  <td className="fw-bold text-dark">{sub.name}</td>
                  <td className="text-center">
                    <span className="badge bg-info text-dark fs-6">{sub.credits} tín chỉ</span>
                  </td>
                  <td className="text-center">
                    <button className="btn btn-sm btn-warning me-2 fw-bold text-dark" onClick={() => openEditModal(sub)}>✏️ Sửa</button>
                    <button className="btn btn-sm btn-outline-danger fw-bold" onClick={() => handleDelete(sub.id)}>🗑️ Xóa</button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="text-center text-muted py-4 fst-italic">
                  Đang tải dữ liệu hoặc chưa có Môn học nào...
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content shadow-lg" style={{ borderRadius: '15px' }}>
              
              <div className="modal-header bg-danger text-white" style={{ borderTopLeftRadius: '15px', borderTopRightRadius: '15px' }}>
                <h5 className="modal-title fw-bold">
                  {isEditMode ? '✏️ Cập nhật Môn học' : '✨ Thêm Môn Học'}
                </h5>
                <button type="button" className="btn-close btn-close-white" onClick={closeModal}></button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  
                  {/* 4. THÊM Ô NHẬP MÃ MÔN HỌC */}
                  <div className="mb-3">
                    <label className="form-label fw-bold">Mã Môn Học (*)</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      name="subjectCode"
                      value={formData.subjectCode}
                      onChange={handleChange}
                      placeholder="VD: IT001, ENG102..."
                      required 
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-bold">Tên Môn Học (*)</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="VD: Lập trình Java..."
                      required 
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-bold">Số tín chỉ (*)</label>
                    <input 
                      type="number" 
                      className="form-control" 
                      name="credits"
                      value={formData.credits}
                      onChange={handleChange}
                      min="1" max="10"
                      required
                    />
                  </div>
                </div>

                <div className="modal-footer bg-light" style={{ borderBottomLeftRadius: '15px', borderBottomRightRadius: '15px' }}>
                  <button type="button" className="btn btn-secondary fw-bold" onClick={closeModal}>Hủy</button>
                  <button type="submit" className="btn btn-danger fw-bold">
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

export default Subjects;