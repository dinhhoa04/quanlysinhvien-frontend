import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Enrollments() {
  const [enrollments, setEnrollments] = useState([]);
  const [students, setStudents] = useState([]); 
  const [classes, setClasses] = useState([]); // ĐỔI TỪ subjects THÀNH classes
  
  const [searchTerm, setSearchTerm] = useState(''); 
  const [showModal, setShowModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  
  const [formData, setFormData] = useState({
    studentId: '',
    classId: '', // ĐỔI TỪ subjectId THÀNH classId
    semester: '',
    score: '' 
  });

  useEffect(() => {
    fetchEnrollments();
    fetchStudents();
    fetchClasses(); // Gọi hàm lấy Lớp học
  }, []);

  const fetchEnrollments = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:8080/api/v1/enrollments', { headers: { Authorization: `Bearer ${token}` } });
      setEnrollments(response.data.data || response.data); 
    } catch (error) { console.error("Lỗi lấy danh sách Đăng ký:", error); }
  };

  const fetchStudents = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:8080/api/v1/students', { headers: { Authorization: `Bearer ${token}` } });
      setStudents(response.data.data || response.data);
    } catch (error) { console.error("Lỗi lấy DS Sinh viên:", error); }
  };

  const fetchClasses = async () => {
    try {
      const token = localStorage.getItem('token');
      // GỌI API LỚP HỌC MỚI TẠO
      const response = await axios.get('http://localhost:8080/api/v1/classes', { headers: { Authorization: `Bearer ${token}` } });
      setClasses(response.data.data || response.data);
    } catch (error) { console.error("Lỗi lấy DS Lớp học:", error); }
  };

  const handleDelete = async (id) => {
    if (window.confirm("⚠️ Bạn có chắc chắn muốn hủy đăng ký này?")) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`http://localhost:8080/api/v1/enrollments/${id}`, { headers: { Authorization: `Bearer ${token}` } });
        alert("Hủy thành công!");
        fetchEnrollments();
      } catch (error) { console.error("Lỗi xóa Đăng ký:", error); }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const payload = { ...formData, score: formData.score === '' ? null : parseFloat(formData.score) };

      if (isEditMode) {
        await axios.put(`http://localhost:8080/api/v1/enrollments/${currentId}`, payload, config);
        alert("Cập nhật thành công!");
      } else {
        await axios.post('http://localhost:8080/api/v1/enrollments', payload, config);
        alert("Đăng ký thành công!");
      }
      closeModal();
      fetchEnrollments();
    } catch (error) {
      alert("Lỗi! Sinh viên này đã có trong lớp rồi.");
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const openAddModal = () => {
    setIsEditMode(false);
    setFormData({ studentId: '', classId: '', semester: '', score: '' });
    setShowModal(true);
  };

  const openEditModal = (enrollment) => {
    setIsEditMode(true);
    setCurrentId(enrollment.id);
    
    // Tìm ID sinh viên
    const matchedStudent = students.find(s => s.studentCode === enrollment.studentCode);
    
    // Vì backend chưa trả ID lớp, tạm thời ta không gán classId lúc Sửa (vì đằng nào cũng bị disabled)
    setFormData({ 
      studentId: matchedStudent ? matchedStudent.id : '',
      classId: '', 
      semester: enrollment.semester || '',
      score: enrollment.score !== null ? enrollment.score : '' 
    });
    setShowModal(true);
  };

  const closeModal = () => setShowModal(false);

  const filteredEnrollments = enrollments.filter(e => {
    const searchLower = searchTerm.toLowerCase();
    return (e.studentName && e.studentName.toLowerCase().includes(searchLower)) ||
           (e.className && e.className.toLowerCase().includes(searchLower)) ||
           (e.subjectName && e.subjectName.toLowerCase().includes(searchLower));
  });

  const getScoreBadge = (score) => {
    if (score === null || score === undefined) return <span className="badge bg-secondary">Chưa có điểm</span>;
    if (score < 4.0) return <span className="badge bg-danger">{score} (Trượt)</span>;
    if (score >= 8.0) return <span className="badge bg-success">{score} (Giỏi)</span>;
    return <span className="badge bg-primary">{score} (Đạt)</span>;
  };

  return (
    <div className="card shadow-sm p-4" style={{ borderRadius: '15px' }}>
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <h3 className="text-info fw-bold mb-0 text-dark">📝 Quản lý Điểm & Đăng ký</h3>
        <button className="btn btn-info fw-bold shadow-sm text-white" onClick={openAddModal}>+ Đăng ký Lớp</button>
      </div>

      <div className="table-responsive">
        <table className="table table-hover table-bordered align-middle shadow-sm">
          <thead className="table-dark">
            <tr>
              <th className="text-center">ID</th>
              <th>Sinh viên</th>
              <th>Lớp học (Môn)</th>
              <th>Giảng viên</th>
              <th className="text-center">Điểm số</th>
              <th className="text-center">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {filteredEnrollments.map((enroll) => (
              <tr key={enroll.id}>
                <td className="text-center fw-bold">{enroll.id}</td>
                <td>
                  <div className="fw-bold text-primary">{enroll.studentName}</div>
                  <div className="text-muted" style={{fontSize: '0.85rem'}}>Mã: {enroll.studentCode}</div>
                </td>
                <td>
                  <div className="fw-bold text-danger">{enroll.className}</div>
                  <div className="text-muted" style={{fontSize: '0.85rem'}}>Môn: {enroll.subjectName}</div>
                </td>
                <td className="fw-bold text-success">{enroll.teacherName}</td>
                <td className="text-center">{getScoreBadge(enroll.score)}</td>
                <td className="text-center">
                  <button className="btn btn-sm btn-warning me-2 fw-bold" onClick={() => openEditModal(enroll)}>✏️ Chấm điểm</button>
                  <button className="btn btn-sm btn-outline-danger fw-bold" onClick={() => handleDelete(enroll.id)}>🗑️ Xóa</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content shadow-lg" style={{ borderRadius: '15px' }}>
              <div className="modal-header bg-info text-white">
                <h5 className="modal-title fw-bold">{isEditMode ? '✏️ Cập nhật Điểm' : '✨ Xếp lớp cho Sinh viên'}</h5>
                <button type="button" className="btn-close" onClick={closeModal}></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  
                  <div className="mb-3">
                    <label className="form-label fw-bold">Sinh viên (*)</label>
                    <select className="form-select" name="studentId" value={formData.studentId} onChange={handleChange} required disabled={isEditMode}>
                      <option value="">-- Chọn Sinh viên --</option>
                      {students.map(st => <option key={st.id} value={st.id}>[{st.studentCode}] - {st.fullName}</option>)}
                    </select>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-bold">Lớp học (*)</label>
                    <select className="form-select" name="classId" value={formData.classId} onChange={handleChange} required disabled={isEditMode}>
                      <option value="">-- Chọn Lớp --</option>
                      {/* HIỂN THỊ DANH SÁCH LỚP HỌC */}
                      {classes.map(cls => <option key={cls.id} value={cls.id}>{cls.name} (Môn: {cls.subjectName} - {cls.teacherName})</option>)}
                    </select>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-bold">Học kỳ (*)</label>
                    <input type="text" className="form-control" name="semester" value={formData.semester} onChange={handleChange} required />
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-bold text-danger">Điểm số</label>
                    <input type="number" step="0.1" min="0" max="10" className="form-control" name="score" value={formData.score} onChange={handleChange} />
                  </div>

                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={closeModal}>Hủy</button>
                  <button type="submit" className="btn btn-info text-white fw-bold">{isEditMode ? 'Lưu' : 'Đăng ký'}</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Enrollments;