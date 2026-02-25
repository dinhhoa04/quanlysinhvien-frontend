import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Classes() {
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [teachers, setTeachers] = useState([]);
  
  const [showModal, setShowModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '',
    subjectId: '',
    teacherId: '',
    status: true
  });

  // Vừa vào trang là lấy ngay 3 danh sách: Lớp học, Môn học, Giảng viên
  useEffect(() => {
    fetchClasses();
    fetchSubjects();
    fetchTeachers();
  }, []);

  const getConfig = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
  });

  const fetchClasses = async () => {
    try {
      const res = await axios.get('http://localhost:8080/api/v1/classes', getConfig());
      setClasses(res.data.data || res.data);
    } catch (error) { console.error("Lỗi tải DS Lớp:", error); }
  };

  const fetchSubjects = async () => {
    try {
      const res = await axios.get('http://localhost:8080/api/v1/subjects', getConfig());
      setSubjects(res.data.data || res.data);
    } catch (error) { console.error("Lỗi tải DS Môn học:", error); }
  };

  const fetchTeachers = async () => {
    try {
      const res = await axios.get('http://localhost:8080/api/v1/teachers', getConfig());
      setTeachers(res.data.data || res.data);
    } catch (error) { console.error("Lỗi tải DS Giảng viên:", error); }
  };

  const handleChange = (e) => {
    const value = e.target.name === 'status' ? e.target.value === 'true' : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
  };

  const openAddModal = () => {
    setIsEditMode(false);
    setFormData({ name: '', subjectId: '', teacherId: '', status: true });
    setShowModal(true);
  };

  const openEditModal = (cls) => {
    setIsEditMode(true);
    setCurrentId(cls.id);
    
    // Tìm ID của Môn học và Giảng viên dựa trên tên đang hiển thị (mẹo nhỏ cho frontend)
    const matchedSubject = subjects.find(s => s.name === cls.subjectName);
    const matchedTeacher = teachers.find(t => t.fullName === cls.teacherName);

    setFormData({ 
      name: cls.name, 
      subjectId: matchedSubject ? matchedSubject.id : '', 
      teacherId: matchedTeacher ? matchedTeacher.id : '',
      status: true
    });
    setShowModal(true);
  };

  const closeModal = () => setShowModal(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditMode) {
        await axios.put(`http://localhost:8080/api/v1/classes/${currentId}`, formData, getConfig());
        alert("✅ Cập nhật Lớp học thành công!");
      } else {
        await axios.post('http://localhost:8080/api/v1/classes', formData, getConfig());
        alert("✅ Thêm Lớp học mới thành công!");
      }
      closeModal();
      fetchClasses(); // Tải lại bảng ngay lập tức
    } catch (error) {
      alert("❌ Lỗi lưu dữ liệu. Vui lòng kiểm tra lại!");
      console.error(error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("⚠️ Bạn có chắc chắn muốn xóa lớp học này? Hệ thống có thể báo lỗi nếu lớp đã có sinh viên đăng ký!")) {
      try {
        await axios.delete(`http://localhost:8080/api/v1/classes/${id}`, getConfig());
        alert("✅ Xóa Lớp học thành công!");
        fetchClasses();
      } catch (error) {
        alert("❌ Không thể xóa! Lớp học này đang chứa dữ liệu đăng ký của sinh viên.");
      }
    }
  };

  return (
    <div className="card shadow-sm p-4" style={{ borderRadius: '15px' }}>
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <h3 className="text-primary fw-bold mb-0">🏫 Quản lý Lớp học</h3>
        <button className="btn btn-primary fw-bold shadow-sm" onClick={openAddModal}>+ Thêm Lớp Mới</button>
      </div>

      <div className="table-responsive">
        <table className="table table-hover table-bordered align-middle shadow-sm">
          <thead className="table-primary text-dark">
            <tr>
              <th className="text-center">ID</th>
              <th>Tên Lớp học (Mã)</th>
              <th>Môn học</th>
              <th>Giảng viên phụ trách</th>
              <th className="text-center">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {classes.length > 0 ? (
              classes.map((cls) => (
                <tr key={cls.id}>
                  <td className="text-center fw-bold">{cls.id}</td>
                  <td className="fw-bold text-dark">{cls.name}</td>
                  <td className="text-danger fw-bold">{cls.subjectName}</td>
                  <td className="text-success fw-bold">{cls.teacherName}</td>
                  <td className="text-center">
                    <button className="btn btn-sm btn-warning me-2 fw-bold" onClick={() => openEditModal(cls)}>✏️ Sửa</button>
                    <button className="btn btn-sm btn-outline-danger fw-bold" onClick={() => handleDelete(cls.id)}>🗑️ Xóa</button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="text-center py-4 text-muted">Chưa có dữ liệu Lớp học nào.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* MODAL THÊM / SỬA */}
      {showModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content shadow-lg" style={{ borderRadius: '15px' }}>
              <div className="modal-header bg-primary text-white">
                <h5 className="modal-title fw-bold">{isEditMode ? '✏️ Cập nhật Lớp học' : '✨ Thêm Lớp Mới'}</h5>
                <button type="button" className="btn-close btn-close-white" onClick={closeModal}></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  
                  <div className="mb-3">
                    <label className="form-label fw-bold">Tên Lớp (Mã Lớp) (*)</label>
                    <input type="text" className="form-control" name="name" value={formData.name} onChange={handleChange} required placeholder="Ví dụ: Lớp IT01 - Thầy Hòa" />
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-bold">Môn học (*)</label>
                    <select className="form-select" name="subjectId" value={formData.subjectId} onChange={handleChange} required>
                      <option value="">-- Chọn Môn học --</option>
                      {subjects.map(sub => <option key={sub.id} value={sub.id}>[{sub.subjectCode}] {sub.name}</option>)}
                    </select>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-bold">Giảng viên phụ trách (*)</label>
                    <select className="form-select" name="teacherId" value={formData.teacherId} onChange={handleChange} required>
                      <option value="">-- Chọn Giảng viên --</option>
                      {teachers.map(tc => <option key={tc.id} value={tc.id}>{tc.fullName}</option>)}
                    </select>
                  </div>

                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={closeModal}>Hủy</button>
                  <button type="submit" className="btn btn-primary fw-bold">{isEditMode ? 'Lưu Thay Đổi' : 'Thêm Mới'}</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Classes;