import React, { useState, useEffect } from 'react';
import axios from 'axios';

function MyGrades() {
  const [grades, setGrades] = useState([]);
  const [studentInfo, setStudentInfo] = useState(null); // Lưu thông tin sinh viên để hiện tên cho xịn
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDynamicGrades();
  }, []);

  // HÀM MỚI: TỰ ĐỘNG TÌM ID VÀ LẤY ĐIỂM
  const fetchDynamicGrades = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };

      // BƯỚC 1: Lấy thông tin tài khoản đang đăng nhập
      const profileRes = await axios.get('http://localhost:8080/api/v1/auth/profile', config);
      const profileData = profileRes.data.data || profileRes.data;
      
      // Giả định: Tài khoản sinh viên thường dùng Mã SV làm username, hoặc đăng ký chung Email
      const loggedInUsername = profileData.username; 
      const loggedInEmail = profileData.email;

      // BƯỚC 2: Lấy danh sách Sinh viên để đối chiếu
      const studentsRes = await axios.get('http://localhost:8080/api/v1/students', config);
      const studentsList = studentsRes.data.data || studentsRes.data;

      // TÌM KIẾM KHỚP LỆNH: Tìm sinh viên có Mã SV = Username hoặc Email = Email đăng nhập
      const currentStudent = studentsList.find(s => 
        s.studentCode === loggedInUsername || 
        s.email === loggedInEmail ||
        s.user_id === profileData.id // (Phòng hờ nếu Backend của bạn có nối khóa ngoại)
      );

      if (!currentStudent) {
        console.error("Không tìm thấy hồ sơ Sinh viên khớp với tài khoản này!");
        setLoading(false);
        return;
      }

      setStudentInfo(currentStudent); // Lưu tên sinh viên lại để lát in ra màn hình

      // BƯỚC 3: Có ID thật rồi, tiến hành lấy bảng điểm thôi!
      const gradesRes = await axios.get(`http://localhost:8080/api/v1/enrollments/student/${currentStudent.id}`, config);
      setGrades(gradesRes.data.data || gradesRes.data);

    } catch (error) {
      console.error("Lỗi khi tải dữ liệu động:", error);
    } finally {
      setLoading(false);
    }
  };

  const getScoreBadge = (score) => {
    if (score === null || score === undefined || score === '') return <span className="badge bg-secondary">Chưa có điểm</span>;
    if (score < 4.0) return <span className="badge bg-danger text-white">{score} (Trượt)</span>;
    if (score >= 8.0) return <span className="badge bg-success text-white">{score} (Giỏi)</span>;
    return <span className="badge bg-primary text-white">{score} (Đạt)</span>;
  };

  const calculateGPA = () => {
    const gradedSubjects = grades.filter(g => g.score !== null && g.score !== undefined && g.score !== '');
    if (gradedSubjects.length === 0) return 0;
    const totalScore = gradedSubjects.reduce((sum, current) => sum + current.score, 0);
    return (totalScore / gradedSubjects.length).toFixed(2);
  };

  return (
    <div className="card shadow-sm p-4" style={{ borderRadius: '15px', borderTop: '5px solid #ffc107' }}>
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div>
          <h3 className="text-warning fw-bold mb-0 text-dark">📊 Bảng Điểm Cá Nhân</h3>
          {/* In thêm tên Sinh viên ra cho chuyên nghiệp */}
          <p className="text-muted mb-0">
            {studentInfo ? `Sinh viên: ${studentInfo.fullName} (${studentInfo.studentCode})` : 'Đang tải thông tin...'}
          </p>
        </div>
        
        <div className="bg-light p-3 rounded shadow-sm border border-warning">
          <span className="fw-bold text-dark me-2">Điểm Trung Bình (GPA):</span>
          <span className="fs-4 fw-bold text-danger">{calculateGPA()}</span>
        </div>
      </div>

      <div className="table-responsive">
        {loading ? (
          <div className="text-center py-5"><span className="spinner-border text-warning"></span></div>
        ) : (
          <table className="table table-hover table-bordered align-middle shadow-sm">
            <thead className="table-warning border-warning text-dark">
              <tr>
                <th className="text-center">Học kỳ</th>
                <th>Môn học</th>
                <th>Lớp học phần</th>
                <th>Giảng viên</th>
                <th className="text-center">Điểm số</th>
                <th className="text-center">Đánh giá</th>
              </tr>
            </thead>
            <tbody>
              {grades.length > 0 ? (
                grades.map((grade) => (
                  <tr key={grade.id}>
                    <td className="text-center fw-bold text-secondary">{grade.semester}</td>
                    <td className="fw-bold text-primary">{grade.subjectName}</td>
                    <td className="text-dark">{grade.className}</td>
                    <td className="text-success fw-bold">{grade.teacherName}</td>
                    <td className="text-center fs-5 fw-bold text-danger">
                      {grade.score !== null ? grade.score : '-'}
                    </td>
                    <td className="text-center">{getScoreBadge(grade.score)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="text-center py-5 text-muted fw-bold">
                    Bạn chưa có dữ liệu điểm số nào trong hệ thống.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default MyGrades;