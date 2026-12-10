import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosClient from '../../api/axiosClient';

export default function RoadmapPage() {
  const [roadmapData, setRoadmapData] = useState([]);
  const [summary, setSummary] = useState({ completed: 0, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sessionExpired, setSessionExpired] = useState(false);
  const [lockNotice, setLockNotice] = useState('');
  const lockTimerRef = useRef(null);
  const navigate = useNavigate();

  const isLoggedIn = Boolean(localStorage.getItem('access_token'));

  useEffect(() => {
    fetchRoadmap();
    return () => {
      if (lockTimerRef.current) clearTimeout(lockTimerRef.current);
    };
  }, []);

  const fetchRoadmap = async () => {
    try {
      setLoading(true);
      setError('');
      setSessionExpired(false);

      const requests = [
        axiosClient.get('/exercise/chapters'),
        axiosClient.get('/exercise/lessons'),
      ];
      if (localStorage.getItem('access_token')) {
        requests.push(
          axiosClient.get('/exercise/progress/me').catch((err) => {
            if (err.response?.status === 401) setSessionExpired(true);
            return { data: [] };
          })
        );
      }

      const [chapRes, lesRes, progRes] = await Promise.all(requests);
      const chaptersList = [...(chapRes.data || [])].sort(
        (a, b) => (a.order_index - b.order_index) || (a.id - b.id)
      );
      const lessonsList = lesRes.data || [];
      const completedSet = new Set(
        (progRes?.data || [])
          .filter((p) => p.is_completed)
          .map((p) => p.lesson_id)
      );

      // Duyệt tuần tự xuyên suốt các chương để gán trạng thái (không nhảy cóc)
      let foundCurrent = false;
      let totalCount = 0;
      let completedCount = 0;

      const structured = chaptersList.map((chap) => {
        const chapLessons = lessonsList
          .filter((l) => l.chapter_id === chap.id)
          .sort((a, b) => (a.order_index - b.order_index) || (a.id - b.id))
          .map((les) => {
            totalCount += 1;
            let status = 'locked';
            if (completedSet.has(les.id)) {
              status = 'completed';
              completedCount += 1;
            } else if (!foundCurrent) {
              status = 'current';
              foundCurrent = true;
            }

            return {
              id: les.id,
              type: les.lesson_type || 'tu_vung',
              name: les.title,
              status,
            };
          });

        return {
          chapterId: chap.id,
          title: chap.name,
          lessons: chapLessons,
        };
      });

      setRoadmapData(structured);
      setSummary({ completed: completedCount, total: totalCount });
    } catch (err) {
      console.error('Lỗi tải dữ liệu bản đồ lộ trình:', err);
      setError('Không thể tải dữ liệu lộ trình từ Exercise Service. Vui lòng thử lại!');
    } finally {
      setLoading(false);
    }
  };

  const handleNodeClick = (lesson) => {
    if (lesson.status === 'locked') {
      setLockNotice('Trạm này đang khóa! Hãy hoàn thành trạm hiện tại để mở khóa nhé.');
      if (lockTimerRef.current) clearTimeout(lockTimerRef.current);
      lockTimerRef.current = setTimeout(() => setLockNotice(''), 3000);
      return;
    }
    const type = (lesson.type || '').toLowerCase();
    if (type === 'tu_vung') {
      navigate(`/exercise/quiz/${lesson.id}`);
    } else {
      navigate(`/exercise/chat/${lesson.id}`);
    }
  };

  const progressPercent = summary.total > 0
    ? Math.round((summary.completed / summary.total) * 100)
    : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-pink-200 via-purple-200 to-indigo-300 flex items-center justify-center font-black text-purple-700 text-xl">
        Đang đồng bộ dữ liệu bản đồ từ Backend... 🗺️
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-pink-200 via-purple-200 to-indigo-300 flex items-center justify-center p-6">
        <div className="bg-white rounded-3xl p-8 text-center shadow-xl max-w-md w-full border-2 border-rose-200">
          <div className="text-5xl mb-3">⚠️</div>
          <p className="text-rose-600 font-bold mb-5">{error}</p>
          <button
            onClick={fetchRoadmap}
            className="px-6 py-2.5 bg-purple-600 text-white font-bold rounded-xl hover:bg-purple-700 cursor-pointer transition"
          >
            Thử lại
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-200 via-purple-200 to-indigo-300 overflow-y-auto overflow-x-hidden p-6 relative flex flex-col items-center font-sans">
      {/* Nền sao */}
      <div className="absolute inset-0 pointer-events-none opacity-40 bg-[radial-gradient(rgba(255,255,255,0.7)_2px,transparent_2px)] bg-[size:50px_50px] z-0"></div>

      {/* Toast báo trạm bị khóa */}
      {lockNotice && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 bg-slate-900/90 text-white px-5 py-3 rounded-2xl shadow-xl text-sm font-bold flex items-center gap-2 border border-white/20">
          <i className="fa-solid fa-lock text-amber-400"></i>
          <span>{lockNotice}</span>
        </div>
      )}

      {/* Thanh điều hướng */}
      <div className="w-full max-w-xl flex justify-between items-center relative z-20 pt-2 mb-4">
        <button
          onClick={() => navigate('/exercise/hub')}
          className="flex items-center bg-white/90 hover:bg-white text-purple-700 font-bold px-4 py-2 rounded-full shadow-md text-sm cursor-pointer transition"
        >
          <i className="fa-solid fa-arrow-left mr-2"></i> Quay lại Hub
        </button>
        <button
          onClick={() => navigate('/')}
          className="flex items-center bg-white/90 hover:bg-white text-purple-700 font-bold px-4 py-2 rounded-full shadow-md text-sm cursor-pointer transition"
        >
          <i className="fa-solid fa-house mr-1.5"></i> Trang chủ
        </button>
      </div>

      <div className="w-full max-w-xl py-4 flex flex-col items-center relative z-10">
        <h1 className="text-3xl font-black text-purple-800 mb-3 uppercase tracking-wider drop-shadow-sm text-center">
          Lộ Trình Học Tập
        </h1>

        {/* Thanh tổng tiến độ lộ trình */}
        <div className="w-full max-w-md bg-white/85 backdrop-blur-sm rounded-2xl px-5 py-3.5 shadow-md border border-white mb-6">
          <div className="flex justify-between text-xs font-extrabold text-purple-700 mb-1.5">
            <span>Tiến độ chinh phục</span>
            <span>{summary.completed}/{summary.total} trạm ({progressPercent}%)</span>
          </div>
          <div className="w-full h-3 bg-purple-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-pink-500 to-purple-600 rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>
          {sessionExpired ? (
            <p className="text-[11px] text-rose-600 font-bold mt-2 text-center">
              Phiên đăng nhập đã hết hạn — hãy đăng nhập lại để đồng bộ tiến độ của bạn.
            </p>
          ) : !isLoggedIn ? (
            <p className="text-[11px] text-amber-700 font-semibold mt-2 text-center">
              Bạn chưa đăng nhập — hãy đăng nhập để lưu tiến độ và mở khóa các trạm tiếp theo.
            </p>
          ) : null}
        </div>

        {/* Danh sách các chương & trạm */}
        {roadmapData.map((chapter, cIndex) => (
          <div key={chapter.chapterId || cIndex} className="w-full flex flex-col items-center mb-14">
            {/* Thanh tiêu đề chương */}
            <div className="bg-white px-7 py-3 rounded-full font-black text-fuchsia-600 shadow-md mb-10 uppercase tracking-wide text-center border-2 border-fuchsia-100 text-sm md:text-base">
              <i className="fa-solid fa-ribbon mr-2"></i> {chapter.title}
            </div>

            {chapter.lessons.length === 0 ? (
              <div className="px-5 py-2.5 bg-white/60 rounded-2xl text-xs font-bold text-purple-600/80 border border-white">
                Chưa có trạm bài tập trong chương này
              </div>
            ) : (
              <div className="w-full flex flex-col items-center gap-10 relative">
                {chapter.lessons.map((lesson, lIndex) => {
                  // Sắp xếp so le trái - phải nhẹ nhàng không tràn khung
                  let posClass = 'translate-x-0';
                  if (lIndex % 4 === 1) posClass = 'translate-x-16 sm:translate-x-24';
                  else if (lIndex % 4 === 3) posClass = '-translate-x-16 sm:-translate-x-24';

                  const isCurrent = lesson.status === 'current';
                  const isCompleted = lesson.status === 'completed';
                  const isLocked = lesson.status === 'locked';
                  const isVocab = ['tu_vung', 'ngu_phap'].includes((lesson.type || '').toLowerCase());

                  return (
                    <div
                      key={lesson.id}
                      className={`flex flex-col items-center transition-transform ${posClass}`}
                    >
                      {/* Nhãn vị trí hiện tại (nằm gọn phía trên nút, không đè chữ) */}
                      {isCurrent && (
                        <div className="mb-2.5 px-3 py-1 bg-rose-500 text-white text-xs font-black rounded-full shadow-md flex items-center gap-1.5 animate-bounce">
                          <span>🐕</span>
                          <span>Đang ở đây</span>
                        </div>
                      )}

                      {/* Nút Trạm Bài Học */}
                      <button
                        onClick={() => handleNodeClick(lesson)}
                        className={`rounded-3xl flex items-center justify-center transition-all shadow-xl relative ${
                          isCompleted
                            ? 'w-20 h-20 bg-emerald-400 hover:bg-emerald-500 text-white text-2xl shadow-emerald-500/40 cursor-pointer active:translate-y-1 border-4 border-white'
                            : isCurrent
                            ? 'w-24 h-24 bg-rose-500 hover:bg-rose-600 text-white text-3xl shadow-rose-500/50 ring-4 ring-rose-200 cursor-pointer active:translate-y-1 border-4 border-white'
                            : 'w-20 h-20 bg-slate-200/80 text-slate-400 text-2xl border-4 border-white/80 shadow-sm cursor-not-allowed'
                        }`}
                        title={isLocked ? 'Hoàn thành trạm trước để mở khóa' : lesson.name}
                      >
                        {isCompleted && <i className="fa-solid fa-check"></i>}
                        {isCurrent && (
                          <i className={`fa-solid ${isVocab ? 'fa-otter' : 'fa-comments'}`}></i>
                        )}
                        {isLocked && <i className="fa-solid fa-lock"></i>}
                      </button>

                      {/* Thẻ tên trạm đặt gọn bên dưới nút */}
                      <div
                        className={`mt-3 px-3.5 py-1.5 rounded-xl shadow-sm text-center max-w-[220px] border ${
                          isLocked
                            ? 'bg-white/65 border-white/70 text-slate-400'
                            : isCurrent
                            ? 'bg-white border-rose-200 text-rose-700'
                            : 'bg-white border-emerald-200 text-slate-700'
                        }`}
                      >
                        <div className="font-extrabold text-xs md:text-sm leading-snug">
                          {lesson.name}
                        </div>
                        <div className="text-[10px] font-bold uppercase tracking-wide opacity-70 mt-0.5">
                          {isVocab ? 'Quiz Từ vựng' : 'Chat Ngữ pháp'}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}