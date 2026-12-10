import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axiosClient from '../../api/axiosClient';

export default function VocabFlashcard() {
  const navigate = useNavigate();
  const { lessonId } = useParams();

  const [lesson, setLesson] = useState(null);
  const [vocabList, setVocabList] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isCompleted, setIsCompleted] = useState(false);
  const [savingProgress, setSavingProgress] = useState(false);

  useEffect(() => {
    if (lessonId) fetchData();
  }, [lessonId]);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      // Lấy danh sách tất cả bài học để tìm tên bài
      const lessonsRes = await axiosClient.get('/learning/baihoc');
      const allLessons = lessonsRes.data || [];
      const found = allLessons.find(l => String(l.id) === String(lessonId));
      setLesson(found || null);

      // Lấy từ vựng theo bài học
      const vocabRes = await axiosClient.get(`/learning/tuvung/baihoc/${lessonId}`);
      const vocab = vocabRes.data || [];
      setVocabList(vocab);

      // Kiểm tra xem user đã hoàn thành bài này chưa
      if (localStorage.getItem('access_token')) {
        try {
          const progressRes = await axiosClient.get('/learning/tiendo/me');
          const isDone = (progressRes.data || []).some(
            p => String(p.id_bai_hoc) === String(lessonId) && p.trang_thai_hoan_thanh
          );
          setIsCompleted(isDone);
        } catch (_) {}
      }

      if (vocab.length === 0) {
        setError('Bài học này chưa có từ vựng nào. Admin hãy thêm từ vựng!');
      }
    } catch (err) {
      console.error('Lỗi tải từ vựng:', err);
      setError('Không thể tải từ vựng. Vui lòng thử lại!');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkComplete = async () => {
    if (!localStorage.getItem('access_token')) {
      alert('Vui lòng đăng nhập để lưu tiến độ học tập!');
      return;
    }
    setSavingProgress(true);
    try {
      await axiosClient.post('/learning/tiendo', {
        id_bai_hoc: parseInt(lessonId),
        trang_thai_hoan_thanh: true
      });
      setIsCompleted(true);
    } catch (err) {
      console.error('Lỗi lưu tiến độ:', err);
      alert('Không thể lưu tiến độ học. Vui lòng thử lại sau.');
    } finally {
      setSavingProgress(false);
    }
  };

  const goNext = () => {
    setIsFlipped(false);
    setTimeout(() => setCurrentIndex(i => Math.min(i + 1, vocabList.length - 1)), 150);
  };

  const goPrev = () => {
    setIsFlipped(false);
    setTimeout(() => setCurrentIndex(i => Math.max(i - 1, 0)), 150);
  };

  const currentWord = vocabList[currentIndex];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fff0f3] flex items-center justify-center">
        <div className="text-center text-[#b5838d] font-['Quicksand'] font-bold text-xl animate-pulse">
          <i className="fa-solid fa-heart fa-beat text-[#ff9eaa] text-5xl mb-4 block"></i>
          Đang tải thẻ từ vựng...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fff0f3] text-[#6d597a] font-['Quicksand'] p-[2.5rem_1.5rem]">
      <div className="max-w-[1100px] mx-auto">

        {/* Breadcrumb */}
        <ul className="flex gap-[10px] list-none text-[1.05rem] text-[#b5838d] mb-8 font-bold p-0 mt-0">
          <li><a onClick={() => navigate('/')} className="cursor-pointer hover:text-[#ff9eaa]"><i className="fa-solid fa-house-chimney"></i> Trang chủ</a></li>
          <li>🌸</li>
          <li><a onClick={() => navigate('/learning/vocab')} className="cursor-pointer hover:text-[#ff9eaa]">Từ vựng</a></li>
          <li>🌸</li>
          <li className="text-[#ff9eaa]">{lesson ? lesson.tieu_de : `Bài ${lessonId}`}</li>
        </ul>

        {error ? (
          <div className="text-center py-20">
            <i className="fa-solid fa-box-open text-[#ff9eaa] text-6xl mb-6 block opacity-50"></i>
            <p className="text-[#b5838d] font-bold text-xl mb-6">{error}</p>
            <button
              onClick={() => navigate('/learning/vocab')}
              className="bg-[#ff9eaa] text-white px-8 py-3 rounded-[30px] font-bold hover:bg-[#ff7e93] transition cursor-pointer border-none"
            >
              <i className="fa-solid fa-arrow-left mr-2"></i> Quay lại
            </button>
          </div>
        ) : (
          <>
            <div className="flex justify-between items-center max-w-[600px] mx-auto mb-10">
              <h2 className="text-[1.8rem] font-extrabold text-[#6d597a] m-0">Học từ mới 🎀</h2>
              <div className="font-extrabold text-[#ff9eaa] bg-[#ffe5ec] p-[8px_20px] rounded-[30px] border-3 border-white shadow-sm">
                Từ <span>{currentIndex + 1}</span> / {vocabList.length}
              </div>
            </div>

            {/* Flashcard 3D */}
            <div className="max-w-[600px] mx-auto h-[480px] perspective-[1200px] mb-12" style={{ perspective: '1200px' }}>
              <div
                onClick={() => setIsFlipped(!isFlipped)}
                className="w-full h-full relative cursor-pointer"
                style={{
                  transition: 'transform 0.6s',
                  transformStyle: 'preserve-3d',
                  transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                }}
              >
                {/* Mặt trước */}
                <div
                  className="absolute inset-0 w-full h-full bg-white rounded-[50px] shadow-[0_10px_25px_rgba(255,158,170,0.2)] flex flex-col items-center justify-center p-12 border-[6px] border-[#ffe5ec]"
                  style={{ backfaceVisibility: 'hidden' }}
                >
                  {currentWord?.hinhAnh_path ? (
                    <img
                      src={currentWord.hinhAnh_path}
                      alt={currentWord.tiengAnh}
                      className="w-[200px] h-[200px] object-cover rounded-full mb-6 border-[10px] border-[#ffe5ec] shadow-md"
                      onError={e => { e.target.style.display = 'none'; }}
                    />
                  ) : (
                    <div className="w-[200px] h-[200px] rounded-full mb-6 border-[10px] border-[#ffe5ec] bg-[#ffe5ec] flex items-center justify-center">
                      <i className="fa-solid fa-image text-[#ff9eaa] text-6xl opacity-40"></i>
                    </div>
                  )}
                  <div className="text-[3.2rem] font-extrabold text-[#ff9eaa] mb-1">{currentWord?.tiengAnh}</div>
                  <div className="text-[1.3rem] text-[#b5838d] font-semibold tracking-[1px]">
                    {currentWord?.phienAm ? `/${currentWord.phienAm}/` : ''}
                  </div>
                  <div className="mt-4 text-[#b5838d] font-semibold opacity-70 text-sm">
                    <i className="fa-solid fa-rotate mr-1"></i> Nhấn để lật thẻ
                  </div>
                </div>

                {/* Mặt sau */}
                <div
                  className="absolute inset-0 w-full h-full bg-[#ff9eaa] text-white rounded-[50px] shadow-[0_10px_25px_rgba(255,158,170,0.2)] flex flex-col items-center justify-center p-12 border-[6px] border-[#ff7e93] text-center"
                  style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                >
                  <div className="text-[3rem] font-extrabold mb-6">{currentWord?.tiengViet}</div>
                  {(currentWord?.viDu_tiengAnh || currentWord?.dichNghia_tiengViet) && (
                    <div className="bg-white/20 p-[2.2rem] rounded-[35px] w-full border-[3px] border-dashed border-white/50">
                      {currentWord?.viDu_tiengAnh && (
                        <div className="text-[1.1rem] font-semibold mb-3">"{currentWord.viDu_tiengAnh}"</div>
                      )}
                      {currentWord?.dichNghia_tiengViet && (
                        <div className="text-[1rem] font-semibold opacity-90">{currentWord.dichNghia_tiengViet}</div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Nút điều hướng */}
            <div className="flex justify-center gap-6 max-w-[600px] mx-auto">
              <button
                onClick={goPrev}
                disabled={currentIndex === 0}
                className="flex-1 bg-white text-[#b5838d] border-4 border-[#ffe5ec] p-5 rounded-[35px] text-[1.2rem] font-extrabold cursor-pointer shadow-sm hover:border-[#ff9eaa] disabled:opacity-40 disabled:cursor-not-allowed transition"
              >
                <i className="fa-solid fa-arrow-left"></i> Trước
              </button>
              <button
                onClick={() => setIsFlipped(!isFlipped)}
                className="flex-[1.5] bg-[#ff9eaa] text-white border-4 border-white p-5 rounded-[35px] text-[1.2rem] font-extrabold cursor-pointer shadow-md hover:bg-[#ff7e93] transition"
              >
                <i className="fa-solid fa-arrows-rotate"></i> Lật thẻ
              </button>
              <button
                onClick={goNext}
                disabled={currentIndex === vocabList.length - 1}
                className="flex-1 bg-white text-[#b5838d] border-4 border-[#ffe5ec] p-5 rounded-[35px] text-[1.2rem] font-extrabold cursor-pointer shadow-sm hover:border-[#ff9eaa] disabled:opacity-40 disabled:cursor-not-allowed transition"
              >
                Tiếp <i className="fa-solid fa-arrow-right"></i>
              </button>
            </div>

            {/* Khung tương tác kết nối: Đánh dấu hoàn thành & Sang Exercise */}
            <div className="max-w-[600px] mx-auto mt-8 flex flex-col sm:flex-row gap-4 items-center justify-between">
              <button
                onClick={handleMarkComplete}
                disabled={savingProgress || isCompleted}
                className={`w-full sm:w-auto px-6 py-3.5 rounded-[25px] font-bold text-sm flex items-center justify-center gap-2 border-none cursor-pointer transition ${
                  isCompleted
                    ? 'bg-emerald-100 text-emerald-700 cursor-default'
                    : 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-md'
                }`}
              >
                <i className={`fa-solid ${isCompleted ? 'fa-circle-check' : 'fa-check'}`}></i>
                {isCompleted ? 'Đã hoàn thành bài này ✓' : 'Đánh dấu đã thuộc bài này'}
              </button>

              <button
                onClick={() => navigate('/exercise/roadmap')}
                className="w-full sm:w-auto px-6 py-3.5 bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white font-bold text-sm rounded-[25px] shadow-md flex items-center justify-center gap-2 border-none cursor-pointer transition"
                title="Vào Minigame ôn từ vựng vừa học!"
              >
                <i className="fa-solid fa-gamepad"></i>
                Ôn tập Minigame 🦦 →
              </button>
            </div>
          </>
        )}

      </div>
    </div>
  );
}
