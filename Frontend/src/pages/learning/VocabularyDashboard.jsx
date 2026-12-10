import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosClient from '../../api/axiosClient';

export default function VocabularyDashboard() {
  const navigate = useNavigate();
  const [topics, setTopics] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [userProgress, setUserProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchKey, setSearchKey] = useState('');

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
      console.error('Lỗi tải dữ liệu từ vựng:', err);
      setError('Không thể kết nối Backend. Vui lòng khởi động Docker và thử lại!');
    } finally {
      setLoading(false);
    }
  };

  // Chỉ lấy bài học loại từ vựng
  const vocabLessons = lessons.filter(l => l.loai_bai_hoc === 'tu_vung');
  const vocabLessonIds = new Set(vocabLessons.map(l => l.id));
  const completedVocabIds = new Set(
    userProgress
      .filter(p => p.trang_thai_hoan_thanh && vocabLessonIds.has(p.id_bai_hoc))
      .map(p => p.id_bai_hoc)
  );

  // Lấy bài học từ vựng thuộc chủ đề tương ứng
  const getTopicLessons = (topicId) => {
    return vocabLessons.filter(l => l.id_chude === topicId);
  };

  // Chỉ hiển thị chủ đề có bài từ vựng và khớp từ khóa tìm kiếm
  const filteredTopics = topics.filter(topic => {
    const topicVocabs = getTopicLessons(topic.id);
    if (topicVocabs.length === 0) return false;

    if (!searchKey.trim()) return true;
    const keyword = searchKey.trim().toLowerCase();
    const topicMatch = topic.name.toLowerCase().includes(keyword);
    const lessonMatch = topicVocabs.some(l => l.tieu_de.toLowerCase().includes(keyword));
    return topicMatch || lessonMatch;
  });

  // Tính tiến độ riêng cho nhóm bài từ vựng
  const totalLessons = vocabLessons.length;
  const completedLessons = completedVocabIds.size;
  const progressPercent = totalLessons > 0 ? Math.min(100, Math.round((completedLessons / totalLessons) * 100)) : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fff0f3] flex items-center justify-center">
        <div className="text-center text-[#b5838d] font-['Quicksand'] font-bold text-xl animate-pulse">
          <i className="fa-solid fa-heart fa-beat text-[#ff9eaa] text-5xl mb-4 block"></i>
          Đang tải dữ liệu...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#fff0f3] flex items-center justify-center p-8">
        <div className="bg-white rounded-[30px] p-10 text-center shadow-lg border-4 border-[#ffe5ec] max-w-md">
          <i className="fa-solid fa-triangle-exclamation text-[#ff9eaa] text-5xl mb-4 block"></i>
          <p className="text-[#b5838d] font-bold font-['Quicksand'] text-lg">{error}</p>
          <button
            onClick={fetchData}
            className="mt-6 bg-[#ff9eaa] text-white px-8 py-3 rounded-[30px] font-bold hover:bg-[#ff7e93] transition cursor-pointer border-none"
          >
            <i className="fa-solid fa-rotate-right mr-2"></i> Thử lại
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fff0f3] text-[#6d597a] font-['Quicksand'] p-[2.5rem_1.5rem] overflow-x-hidden">
      <div className="max-w-[1100px] mx-auto">

        {/* Breadcrumb */}
        <ul className="flex items-center gap-[10px] list-none text-[1.05rem] text-[#b5838d] mb-8 font-bold p-0 mt-0">
          <li>
            <button onClick={() => navigate('/')} className="hover:text-[#ff9eaa] flex items-center gap-1.5 cursor-pointer bg-transparent border-none text-[#b5838d] font-bold">
              <i className="fa-solid fa-house-chimney"></i> Trang chủ
            </button>
          </li>
          <li>🌸</li>
          <li>
            <button onClick={() => navigate('/exercise/hub')} className="hover:text-[#ff9eaa] cursor-pointer bg-transparent border-none text-[#b5838d] font-bold">
              Hub học tập
            </button>
          </li>
          <li>🌸</li>
          <li className="text-[#ff9eaa]">Từ vựng</li>
        </ul>

        {/* Hero Banner */}
        <div className="bg-gradient-to-br from-[#ffb3c6] to-[#ff9eaa] rounded-[40px] p-[3.5rem_3rem] text-white flex items-center justify-between shadow-[0_15px_35px_rgba(255,158,170,0.3)] mb-[3.5rem] relative overflow-hidden border-4 border-white">
          <div className="z-10 flex-1 pr-12">
            <h1 className="text-[2.4rem] font-extrabold mb-2 mt-0">Từ Vựng Mỗi Ngày 🎀</h1>
            <p className="text-[1.15rem] opacity-95 mb-8 font-semibold">
              {totalLessons > 0
                ? `Đã hoàn thành ${completedLessons}/${totalLessons} bài từ vựng! Hãy học thêm mỗi ngày nhé!`
                : 'Chưa có bài học từ vựng nào. Hãy để Admin thêm nội dung!'}
            </p>
            <div className="w-full bg-white/30 h-[24px] rounded-[30px] overflow-hidden border-2 border-white/50">
              <div
                className="h-full bg-white rounded-[30px] transition-all duration-700"
                style={{ width: `${progressPercent}%` }}
              ></div>
            </div>
          </div>
          <div className="bg-white border-4 border-[#ffe5ec] p-[1.5rem_2.5rem] rounded-[35px] text-center z-10 shadow-md transform rotate-[3deg]">
            <div className="text-[3.5rem] font-extrabold leading-none mb-1 text-[#ff9eaa]">{progressPercent}%</div>
            <div className="text-[1rem] font-bold uppercase tracking-[1px] text-[#b5838d]">Hoàn thành</div>
          </div>
        </div>

        {/* Ô tìm kiếm */}
        <div className="mb-[3rem] relative max-w-[650px] mx-auto">
          <i className="fa-solid fa-magnifying-glass absolute left-8 top-1/2 -translate-y-1/2 text-[#ff9eaa] text-[1.5rem]"></i>
          <input
            type="text"
            value={searchKey}
            onChange={e => setSearchKey(e.target.value)}
            placeholder="Tìm chủ đề hoặc tên bài từ vựng..."
            className="w-full p-[1.4rem_1.4rem_1.4rem_4.5rem] border-4 border-[#ffe5ec] rounded-[50px] text-[1.1rem] outline-none bg-white shadow-[0_10px_25px_rgba(255,158,170,0.2)] font-bold text-[#6d597a] focus:border-[#ff9eaa]"
          />
        </div>

        {/* Danh sách chủ đề */}
        {filteredTopics.length === 0 ? (
          <div className="text-center py-20 text-[#b5838d] font-bold text-xl">
            <i className="fa-solid fa-box-open text-5xl mb-4 block opacity-40"></i>
            {searchKey ? 'Không tìm thấy chủ đề hoặc bài từ vựng phù hợp.' : 'Chưa có bài học từ vựng nào. Admin hãy thêm dữ liệu!'}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {filteredTopics.map(topic => {
              const topicLessons = getTopicLessons(topic.id);
              return (
                <div
                  key={topic.id}
                  className="bg-white rounded-[40px] p-[2.5rem] border-4 border-[#ffe5ec] shadow-[0_10px_25px_rgba(255,158,170,0.2)]"
                >
                  <div className="flex justify-between items-center mb-8">
                    <h2 className="text-[1.5rem] font-extrabold text-[#6d597a] flex items-center gap-3 m-0">
                      <i className="fa-solid fa-bookmark text-[#ff9eaa]"></i> {topic.name}
                    </h2>
                    <div className="text-[1rem] font-bold text-[#ff7e93] bg-[#ffe5ec] p-[8px_18px] rounded-[30px] border-2 border-dashed border-[#ffc2d1]">
                      🌸 {topicLessons.length} Bài
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {topicLessons.map((lesson) => {
                      const isDone = completedVocabIds.has(lesson.id);
                      return (
                        <div
                          key={lesson.id}
                          onClick={() => navigate(`/learning/vocab/flashcard/${lesson.id}`)}
                          className={`p-4 min-h-[110px] border-4 rounded-[25px] flex flex-col items-center justify-center cursor-pointer hover:-translate-y-1.5 transition-all font-extrabold text-[0.95rem] text-center relative ${
                            isDone
                              ? 'border-[#bbf7d0] bg-[#f0fdf4] text-[#15803d]'
                              : 'border-[#ffe5ec] text-[#b5838d] bg-white hover:border-[#ff9eaa] hover:bg-[#ffe5ec]'
                          }`}
                          title={lesson.tieu_de}
                        >
                          {isDone && (
                            <span className="absolute top-2 right-2 text-xs bg-emerald-500 text-white rounded-full w-5 h-5 flex items-center justify-center shadow-xs">
                              ✓
                            </span>
                          )}
                          <i className={`fa-solid fa-book-open text-[1.8rem] mb-2 ${isDone ? 'text-emerald-500' : 'text-[#ff9eaa]'}`}></i>
                          <span className="line-clamp-2 leading-tight">{lesson.tieu_de}</span>
                        </div>
                      );
                    })}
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