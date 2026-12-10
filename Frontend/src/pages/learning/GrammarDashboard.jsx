import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosClient from '../../api/axiosClient';

export default function GrammarDashboard() {
  const navigate = useNavigate();
  const [topics, setTopics] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [userProgress, setUserProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const requests = [
        axiosClient.get('/learning/chude'),
        axiosClient.get('/learning/baihoc'),
      ];
      if (localStorage.getItem('access_token')) {
        requests.push(axiosClient.get('/learning/tiendo/me').catch(() => ({ data: [] })));
      }
      const results = await Promise.all(requests);
      setTopics(results[0].data || []);
      setLessons(results[1].data || []);
      if (results[2]) {
        setUserProgress(results[2].data || []);
      }
    } catch (err) {
      console.error('Lỗi tải dữ liệu ngữ pháp:', err);
      setError('Không thể kết nối Backend. Vui lòng khởi động Docker và thử lại!');
    } finally {
      setLoading(false);
    }
  };

  // Chỉ lấy bài học loại ngữ pháp và chỉ đếm tiến độ thuộc nhóm ngữ pháp
  const grammarLessons = lessons.filter(l => l.loai_bai_hoc === 'ngu_phap');
  const grammarLessonIds = new Set(grammarLessons.map(l => l.id));
  const completedGrammarIds = new Set(
    userProgress
      .filter(p => p.trang_thai_hoan_thanh && grammarLessonIds.has(p.id_bai_hoc))
      .map(p => p.id_bai_hoc)
  );
  const totalLessons = grammarLessons.length;
  const completedLessons = completedGrammarIds.size;
  const progressPercent = totalLessons > 0 ? Math.min(100, Math.round((completedLessons / totalLessons) * 100)) : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center">
        <div className="text-center text-[#4f46e5] font-['Poppins'] font-bold text-xl animate-pulse">
          <i className="fa-solid fa-book fa-beat text-[#4f46e5] text-5xl mb-4 block"></i>
          Đang tải nội dung ngữ pháp...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-8">
        <div className="bg-white rounded-[20px] p-10 text-center shadow-lg border border-red-100 max-w-md">
          <i className="fa-solid fa-triangle-exclamation text-red-400 text-5xl mb-4 block"></i>
          <p className="text-slate-600 font-['Poppins'] font-semibold">{error}</p>
          <button
            onClick={fetchData}
            className="mt-6 bg-[#4f46e5] text-white px-8 py-3 rounded-[12px] font-semibold hover:bg-indigo-700 transition cursor-pointer border-none"
          >
            <i className="fa-solid fa-rotate-right mr-2"></i> Thử lại
          </button>
        </div>
      </div>
    );
  }

  // Tìm bài học đầu tiên chưa hoàn thành để gợi ý "tiếp tục"
  const firstLesson = grammarLessons.find(l => !completedGrammarIds.has(l.id)) || grammarLessons[0];

  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#0f172a] font-['Poppins'] p-[2.5rem_1.5rem]">
      <div className="max-w-[1000px] mx-auto">

        {/* Breadcrumb */}
        <ul className="flex items-center gap-2 list-none text-[0.9rem] text-[#64748b] mb-6 p-0 mt-0">
          <li>
            <button onClick={() => navigate('/')} className="hover:text-[#4f46e5] cursor-pointer bg-transparent border-none text-[#64748b] p-0 font-medium">
              Trang chủ
            </button>
          </li>
          <li>/</li>
          <li>
            <button onClick={() => navigate('/exercise/hub')} className="hover:text-[#4f46e5] cursor-pointer bg-transparent border-none text-[#64748b] p-0 font-medium">
              Hub học tập
            </button>
          </li>
          <li>/</li>
          <li className="text-[#4f46e5] font-medium">Ngữ pháp</li>
        </ul>

        <div className="flex justify-between items-end mb-8">
          <div>
            <h1 className="text-[2rem] font-bold text-[#0f172a] m-0">Ngữ Pháp Tiếng Anh</h1>
            <p className="text-[#64748b] text-[1rem] mt-2 mb-0">Nắm vững cấu trúc câu và quy tắc từ cơ bản đến nâng cao.</p>
          </div>
        </div>

        {/* Thanh tiến độ */}
        <div className="bg-white rounded-[20px] p-8 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-[#e2e8f0] mb-10 flex items-center justify-between gap-8">
          <div className="flex-1">
            <div className="flex justify-between font-semibold mb-2">
              <span>Tiến độ học tập của bạn</span>
              <span className="text-[#4f46e5]">{progressPercent}% ({completedLessons}/{totalLessons} Bài học)</span>
            </div>
            <div className="w-full h-[10px] bg-[#e2e8f0] rounded-[10px] overflow-hidden">
              <div
                className="h-full bg-[#4f46e5] rounded-[10px] transition-all duration-700"
                style={{ width: `${progressPercent}%` }}
              ></div>
            </div>
          </div>
          {firstLesson && (
            <button
              onClick={() => navigate(`/learning/grammar/lesson/${firstLesson.id}`)}
              className="bg-[#e0e7ff] text-[#4f46e5] p-[0.8rem_1.5rem] rounded-[12px] font-semibold flex items-center gap-2 cursor-pointer border-none hover:bg-[#4f46e5] hover:text-white transition-all whitespace-nowrap"
            >
              Bắt đầu: {firstLesson.tieu_de} <i className="fa-solid fa-arrow-right"></i>
            </button>
          )}
        </div>

        {/* Danh sách bài học ngữ pháp */}
        {grammarLessons.length === 0 ? (
          <div className="text-center py-20 text-slate-400">
            <i className="fa-solid fa-box-open text-5xl mb-4 block opacity-40"></i>
            <p className="font-semibold text-lg">Chưa có bài học ngữ pháp nào. Admin hãy thêm bài học loại "grammar"!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {grammarLessons.map(lesson => {
              const topic = topics.find(t => t.id === lesson.id_chude);
              const isDone = userProgress.some(p => p.id_bai_hoc === lesson.id && p.trang_thai_hoan_thanh);
              return (
                <div
                  key={lesson.id}
                  onClick={() => navigate(`/learning/grammar/lesson/${lesson.id}`)}
                  className={`bg-white border rounded-[20px] p-6 hover:-translate-y-1 hover:shadow-xl transition-all cursor-pointer flex flex-col relative ${
                    isDone ? 'border-emerald-200 bg-emerald-50/20' : 'border-[#e2e8f0] hover:border-[#e0e7ff]'
                  }`}
                >
                  {isDone && (
                    <span className="absolute top-4 right-4 text-xs bg-emerald-100 text-emerald-700 font-bold px-2.5 py-1 rounded-full border border-emerald-200 flex items-center gap-1">
                      <i className="fa-solid fa-check text-xs"></i> Đã học
                    </span>
                  )}
                  <div className={`w-[50px] h-[50px] rounded-[12px] flex items-center justify-center text-[1.5rem] mb-4 ${
                    isDone ? 'bg-emerald-100 text-emerald-600' : 'bg-[#e0e7ff] text-[#4f46e5]'
                  }`}>
                    <i className="fa-solid fa-spell-check"></i>
                  </div>
                  <h3 className="text-[1.2rem] font-semibold mb-2 mt-0 text-slate-800">{lesson.tieu_de}</h3>
                  <p className="text-[0.9rem] text-[#64748b] mb-6 flex-1 mt-0">
                    {lesson.mo_ta || 'Nhấn vào để bắt đầu học bài này.'}
                  </p>
                  <div className="flex justify-between items-center text-[0.85rem] font-medium text-[#64748b] border-t border-[#e2e8f0] pt-4">
                    <span>
                      <i className="fa-regular fa-folder-open mr-1"></i>
                      {topic ? topic.name : `Chủ đề #${lesson.id_chude}`}
                    </span>
                    <span className="bg-[#f1f5f9] text-[#475569] p-[4px_10px] rounded-[20px] text-[0.75rem] font-semibold">Ngữ pháp</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
}
