import React, { useState, useEffect } from 'react';
import axios from 'axios';

function MyClasses() {
  const [classes, setClasses] = useState([]);
  
  // Các state dùng cho Modal hiển thị danh sách sinh viên
  const [showModal, setShowModal] = useState(false);
  const [classStudents, setClassStudents] = useState([]);
  const [selectedClassName, setSelectedClassName] = useState('');

  const TEST_TEACHER_ID = 1; 

  useEffect(() => {
    fetchMyClasses();
  }, []);

  const fetchMyClasses = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:8080/api/v1/classes/teacher/${TEST_TEACHER_ID}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setClasses(response.data.data || response.data);
    } catch (error) {
      console.error("Lỗi lấy danh sách lớp:", error);
    }
  };

  // Hàm xử lý khi bấm nút "Xem danh sách Sinh viên"
  const handleViewStudents = async (cls) => {
    setSelectedClassName(cls.name); // Lưu tên lớp để hiển thị lên tiêu đề Popup
    try {
      const token = localStorage.getItem('token');
      // Gọi API mới vừa tạo ở Backend
      const response = await axios.get(`http://localhost:8080/api/v1/enrollments/class/${cls.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setClassStudents(response.data.data || response.data);
      setShowModal(true); // Mở Popup lên
    } catch (error) {
      console.error("Lỗi lấy danh sách sinh viên:", error);
    }
  };

  const closeModal = () => setShowModal(false);

  return (
    <div className="card shadow-sm p-4" style={{ borderRadius: '15px', borderTop: '5px solid #198754' }}>
      <div className="mb-4">
        <h3 className="text-success fw-bold mb-0">📚 Lớp học của tôi</h3>
        <p className="text-muted">Danh sách các lớp học phần được phân công giảng dạy trong học kỳ này.</p>
      </div>

      <div className="table-responsive">
        <table className="table table-hover table-bordered align-middle shadow-sm">
          <thead className="table-success">
            <tr>
              <th className="text-center">ID Lớp</th>
              <th>Tên Lớp (Mã Lớp)</th>
              <th>Môn học phụ trách</th>
              <th className="text-center">Sĩ số (Thực tế)</th>
              <th className="text-center">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {classes.length > 0 ? (
              classes.map((cls) => (
                <tr key={cls.id}>
                  <td className="text-center fw-bold">{cls.id}</td>
                  <td className="fw-bold text-primary">{cls.name}</td>
                  <td className="text-danger fw-bold">{cls.subjectName}</td>
                  <td className="text-center">
                    <span className="badge bg-info text-dark">Bấm xem chi tiết</span>
                  </td>
                  <td className="text-center">
                    {/* Gắn sự kiện onClick vào nút này */}
                    <button 
                      className="btn btn-sm btn-outline-success fw-bold shadow-sm"
                      onClick={() => handleViewStudents(cls)}
                    >
                      👨‍🎓 Xem danh sách Sinh viên
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="text-center py-4 text-muted">
                  Thầy/Cô chưa được phân công dạy lớp nào.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ================= MODAL HIỂN THỊ DANH SÁCH SINH VIÊN ================= */}
      {showModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content shadow-lg" style={{ borderRadius: '15px' }}>
              <div className="modal-header bg-success text-white">
                <h5 className="modal-title fw-bold">📋 Danh sách Sinh viên - {selectedClassName}</h5>
                <button type="button" className="btn-close btn-close-white" onClick={closeModal}></button>
              </div>
              <div className="modal-body">
                {classStudents.length > 0 ? (
                  <table className="table table-striped table-hover border">
                    <thead className="table-light">
                      <tr>
                        <th>Mã SV</th>
                        <th>Họ và Tên</th>
                        <th className="text-center">Điểm số hiện tại</th>
                      </tr>
                    </thead>
                    <tbody>
                      {classStudents.map((enroll) => (
                        <tr key={enroll.id}>
                          <td className="fw-bold">{enroll.studentCode}</td>
                          <td>{enroll.studentName}</td>
                          <td className="text-center">
                            {enroll.score !== null ? (
                              <span className="fw-bold text-primary">{enroll.score}</span>
                            ) : (
                              <span className="badge bg-secondary">Chưa có điểm</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="text-center py-4 text-muted">
                    Lớp này hiện chưa có sinh viên nào đăng ký.
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary fw-bold" onClick={closeModal}>Đóng</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MyClasses;