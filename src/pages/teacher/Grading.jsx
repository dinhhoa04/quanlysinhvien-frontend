import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Grading() {
  const [classes, setClasses] = useState([]);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [enrollments, setEnrollments] = useState([]);

  // TẠM THỜI gán cứng ID của giáo viên (giống trang MyClasses)
  const TEST_TEACHER_ID = 1;

  // 1. Vừa vào trang là lấy danh sách Lớp học của Giáo viên này ngay
  useEffect(() => {
    fetchMyClasses();
  }, []);

  // 2. Lắng nghe: Cứ mỗi khi Thầy/Cô chọn 1 Lớp khác trong Dropdown, thì đi lấy danh sách SV của lớp đó
  useEffect(() => {
    if (selectedClassId) {
      fetchStudentsInClass(selectedClassId);
    } else {
      setEnrollments([]); // Nếu không chọn lớp nào thì xóa trắng bảng
    }
  }, [selectedClassId]);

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

  const fetchStudentsInClass = async (classId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:8080/api/v1/enrollments/class/${classId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Thêm một trường tạm 'editScore' vào dữ liệu để dễ dàng gõ điểm trực tiếp trên bảng
      const studentsData = (response.data.data || response.data).map(en => ({
        ...en,
        editScore: en.score !== null ? en.score : ''
      }));
      setEnrollments(studentsData);
    } catch (error) {
      console.error("Lỗi lấy danh sách sinh viên:", error);
    }
  };

  // Hàm xử lý khi Thầy/Cô gõ số vào ô Nhập điểm
  const handleScoreChange = (enrollmentId, value) => {
    setEnrollments(enrollments.map(en => 
      en.id === enrollmentId ? { ...en, editScore: value } : en
    ));
  };

  // Hàm Gửi điểm lên Backend để lưu
  const handleSaveScore = async (enroll) => {
    try {
      const token = localStorage.getItem('token');
      // Ép kiểu điểm về số thực (Float/Double), nếu rỗng thì gửi null
      const finalScore = enroll.editScore === '' ? null : parseFloat(enroll.editScore);

      // Cấu trúc Request giống hệt lúc làm Admin
      const payload = {
        score: finalScore,
        semester: enroll.semester // Giữ nguyên học kỳ cũ
      };

      await axios.put(`http://localhost:8080/api/v1/enrollments/${enroll.id}`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      alert(`✅ Đã lưu điểm thành công cho SV: ${enroll.studentName}`);
      fetchStudentsInClass(selectedClassId); // Tải lại bảng để cập nhật màu sắc Huy hiệu
    } catch (error) {
      console.error("Lỗi lưu điểm:", error);
      alert("❌ Lỗi khi lưu điểm! Vui lòng thử lại.");
    }
  };

  const getScoreBadge = (score) => {
    if (score === null || score === undefined || score === '') return <span className="badge bg-secondary">Chưa có điểm</span>;
    if (score < 4.0) return <span className="badge bg-danger text-white">{score} (Trượt)</span>;
    if (score >= 8.0) return <span className="badge bg-success text-white">{score} (Giỏi)</span>;
    return <span className="badge bg-primary text-white">{score} (Đạt)</span>;
  };

  return (
    <div className="card shadow-sm p-4" style={{ borderRadius: '15px', borderTop: '5px solid #fd7e14' }}>
      <div className="mb-4">
        <h3 className="text-warning fw-bold mb-0 text-dark">📝 Nhập / Sửa Điểm</h3>
        <p className="text-muted">Vui lòng chọn Lớp học phần để tiến hành nhập điểm cho sinh viên.</p>
      </div>

      {/* BỘ LỌC CHỌN LỚP */}
      <div className="row mb-4">
        <div className="col-md-6">
          <label className="fw-bold mb-2 text-dark">Lớp học phần đang phụ trách:</label>
          <select 
            className="form-select border-warning shadow-sm" 
            value={selectedClassId} 
            onChange={(e) => setSelectedClassId(e.target.value)}
          >
            <option value="">-- Bấm vào đây để Chọn Lớp --</option>
            {classes.map(cls => (
              <option key={cls.id} value={cls.id}>
                {cls.name} (Môn: {cls.subjectName})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* BẢNG NHẬP ĐIỂM (Chỉ hiện khi đã chọn lớp) */}
      {selectedClassId && (
        <div className="table-responsive mt-3">
          <table className="table table-hover table-bordered align-middle shadow-sm">
            <thead className="table-warning border-warning text-dark">
              <tr>
                <th className="text-center">Mã SV</th>
                <th>Họ và Tên Sinh viên</th>
                <th className="text-center">Học kỳ</th>
                <th className="text-center">Trạng thái Điểm</th>
                <th className="text-center" style={{ width: '250px' }}>Nhập điểm</th>
              </tr>
            </thead>
            <tbody>
              {enrollments.length > 0 ? (
                enrollments.map((enroll) => (
                  <tr key={enroll.id}>
                    <td className="text-center fw-bold">{enroll.studentCode}</td>
                    <td className="fw-bold text-primary">{enroll.studentName}</td>
                    <td className="text-center">{enroll.semester}</td>
                    <td className="text-center">{getScoreBadge(enroll.score)}</td>
                    <td>
                      <div className="d-flex justify-content-center align-items-center gap-2">
                        <input 
                          type="number" 
                          step="0.1" 
                          min="0" 
                          max="10" 
                          className="form-control form-control-sm text-center fw-bold text-danger" 
                          style={{ width: '80px' }}
                          value={enroll.editScore}
                          onChange={(e) => handleScoreChange(enroll.id, e.target.value)}
                          placeholder="Điểm"
                        />
                        <button 
                          className="btn btn-sm btn-warning fw-bold text-dark shadow-sm"
                          onClick={() => handleSaveScore(enroll)}
                        >
                          💾 Lưu
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="text-center py-5 text-muted fw-bold">
                    🚀 Lớp học này hiện chưa có sinh viên nào đăng ký.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Grading;