import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axiosClient from '../../api/axiosClient';

export default function LessonDetailView() {
  const navigate = useNavigate();
  const { lessonId } = useParams();

  const [lesson, setLesson] = useState(null);
  const [congThucList, setCongThucList] = useState([]);
  const [cauHoiMap, setCauHoiMap] = useState({}); // { congthuc_id: [cauhoi, ...] }
  const [luaChonMap, setLuaChonMap] = useState({}); // { cauhoi_id: [luachon, ...] }
  const [completedQuestionIds, setCompletedQuestionIds] = useState([]); // [id_cauhoi, ...]

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isCompleted, setIsCompleted] = useState(false);
  const [savingProgress, setSavingProgress] = useState(false);

  // States cho Modal Bài tập
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [selectedOptionId, setSelectedOptionId] = useState(null);
  const [isAnswerCorrect, setIsAnswerCorrect] = useState(null);
  const [justCompletedLesson, setJustCompletedLesson] = useState(false);

  useEffect(() => {
    if (lessonId) fetchData();
  }, [lessonId]);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      // 1. Lấy thông tin bài học
      const lessonsRes = await axiosClient.get('/learning/baihoc');
      const allLessons = lessonsRes.data || [];
      const found = allLessons.find(l => String(l.id) === String(lessonId));
      setLesson(found || null);

      // 2. Lấy danh sách công thức của bài học
      const congThucRes = await axiosClient.get(`/learning/congthuc/baihoc/${lessonId}`);
      const congThucs = congThucRes.data || [];
      setCongThucList(congThucs);

      // 3. Lấy câu hỏi & lựa chọn cho từng công thức
      const mapObj = {};
      const optionsObj = {};

      await Promise.all(
        congThucs.map(async (ct) => {
          try {
            const cauHoiRes = await axiosClient.get(`/learning/cauhoi/congthuc/${ct.id}`);
            const cauHois = cauHoiRes.data || [];
            mapObj[ct.id] = cauHois;

            await Promise.all(
              cauHois.map(async (ch) => {
                try {
                  const lcRes = await axiosClient.get(`/learning/luachon/cauhoi/${ch.id}`);
                  optionsObj[ch.id] = lcRes.data || [];
                } catch {
                  optionsObj[ch.id] = [];
                }
              })
            );
          } catch {
            mapObj[ct.id] = [];
          }
        })
      );
      setCauHoiMap(mapObj);
      setLuaChonMap(optionsObj);

      // 4. Lấy tiến độ bài học & tiến độ từng câu hỏi của user
      if (localStorage.getItem('access_token')) {
        const [lessonProgRes, questionProgRes] = await Promise.all([
          axiosClient.get('/learning/tiendo/me').catch(() => ({ data: [] })),
          axiosClient.get(`/learning/tiendo-cauhoi/me?id_baihoc=${lessonId}`).catch(() => ({ data: [] }))
        ]);

        const isDone = (lessonProgRes.data || []).some(
          p => String(p.id_bai_hoc) === String(lessonId) && p.trang_thai_hoan_thanh
        );
        setIsCompleted(isDone);

        const doneIds = (questionProgRes.data || [])
          .filter(q => q.da_lam_dung)
          .map(q => q.id_cauhoi);
        setCompletedQuestionIds(doneIds);
      }
    } catch (err) {
      console.error('Lỗi tải nội dung bài học:', err);
      setError('Không thể tải nội dung bài học. Vui lòng thử lại!');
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
        id_bai_hoc: parseInt(lessonId, 10),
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

  const handleOpenQuestion = (ch) => {
    setSelectedQuestion(ch);
    setSelectedOptionId(null);
    setIsAnswerCorrect(null);
    setJustCompletedLesson(false);
  };

  const handleRetryQuestion = () => {
    setSelectedOptionId(null);
    setIsAnswerCorrect(null);
  };

  const handleSelectOption = async (opt) => {
    if (selectedOptionId !== null) return;
    const isCorrect = Boolean(opt.co_dung_khong);
    setSelectedOptionId(opt.id);
    setIsAnswerCorrect(isCorrect);

    // Chỉ gọi API lưu khi user làm đúng (quy tắc 1 chiều, không tước tích xanh nếu ôn lại làm sai)
    if (isCorrect && localStorage.getItem('access_token') && selectedQuestion) {
      try {
        const res = await axiosClient.post('/learning/tiendo-cauhoi', {
          id_cauhoi: selectedQuestion.id,
          da_lam_dung: true
        });

        setCompletedQuestionIds(prev =>
          prev.includes(selectedQuestion.id) ? prev : [...prev, selectedQuestion.id]
        );

        if (res.data?.lesson_completed && !isCompleted) {
          setIsCompleted(true);
          setJustCompletedLesson(true);
        }
      } catch (err) {
        console.error('Lỗi lưu tiến độ câu hỏi:', err);
      }
    }
  };

  // Tổng số câu hỏi của toàn bài để hiển thị thanh tóm tắt
  const allLessonQuestions = Object.values(cauHoiMap).flat();
  const totalQuestionCount = allLessonQuestions.length;
  const doneQuestionCount = allLessonQuestions.filter(q => completedQuestionIds.includes(q.id)).length;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center">
        <div className="text-center text-[#4f46e5] font-['Poppins'] font-bold text-xl animate-pulse">
          <i className="fa-solid fa-book fa-beat text-[#4f46e5] text-5xl mb-4 block"></i>
          Đang tải nội dung bài học...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#0f172a] font-['Poppins'] p-[2.5rem_1.5rem] relative">
      <div className="max-w-[1000px] mx-auto">

        {/* Breadcrumb */}
        <ul className="flex gap-2 list-none text-[0.9rem] text-[#64748b] mb-6 p-0 mt-0">
          <li>
            <button onClick={() => navigate('/')} className="cursor-pointer hover:text-[#4f46e5] bg-transparent border-none p-0 font-medium text-[#64748b]">
              Trang chủ
            </button>
          </li>
          <li>/</li>
          <li>
            <button onClick={() => navigate('/learning/grammar')} className="cursor-pointer hover:text-[#4f46e5] bg-transparent border-none p-0 font-medium text-[#64748b]">
              Ngữ pháp
            </button>
          </li>
          <li>/</li>
          <li className="text-[#4f46e5] font-medium">{lesson ? lesson.tieu_de : `Bài ${lessonId}`}</li>
        </ul>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="text-[2rem] font-bold text-[#0f172a] m-0">
              {lesson ? lesson.tieu_de : 'Bài học'}
            </h1>
            {lesson?.mo_ta && (
              <p className="text-[#64748b] mt-2 mb-0">{lesson.mo_ta}</p>
            )}
          </div>

          {totalQuestionCount > 0 && (
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl shadow-xs text-sm font-semibold text-slate-700 shrink-0">
              <i className={`fa-solid fa-circle-check ${doneQuestionCount === totalQuestionCount ? 'text-emerald-500' : 'text-indigo-500'}`}></i>
              <span>Bài tập: {doneQuestionCount}/{totalQuestionCount} câu</span>
            </div>
          )}
        </div>

        {error ? (
          <div className="bg-red-50 border border-red-200 rounded-[16px] p-8 text-center">
            <i className="fa-solid fa-triangle-exclamation text-red-400 text-4xl mb-4 block"></i>
            <p className="text-red-600 font-semibold">{error}</p>
            <button
              onClick={fetchData}
              className="mt-4 bg-red-500 text-white px-6 py-2 rounded-[10px] font-semibold hover:bg-red-600 transition cursor-pointer border-none"
            >
              Thử lại
            </button>
          </div>
        ) : congThucList.length === 0 ? (
          <div className="text-center py-20 text-slate-400">
            <i className="fa-solid fa-box-open text-5xl mb-4 block opacity-40"></i>
            <p className="font-semibold text-lg">Bài học này chưa có công thức nào. Admin hãy thêm nội dung!</p>
            <button
              onClick={() => navigate('/learning/grammar')}
              className="mt-6 bg-[#4f46e5] text-white px-6 py-3 rounded-[12px] font-semibold hover:bg-indigo-700 transition cursor-pointer border-none"
            >
              <i className="fa-solid fa-arrow-left mr-2"></i> Quay lại
            </button>
          </div>
        ) : (
          <>
            {congThucList.map((ct, idx) => {
              const cauHois = cauHoiMap[ct.id] || [];
              const formulaDoneCount = cauHois.filter(q => completedQuestionIds.includes(q.id)).length;
              const colors = [
                { bg: '#e0e7ff', text: '#4f46e5', border: '#4f46e5' },
                { bg: '#e0f2fe', text: '#0ea5e9', border: '#0ea5e9' },
                { bg: '#dcfce7', text: '#16a34a', border: '#16a34a' },
                { bg: '#fef9c3', text: '#ca8a04', border: '#ca8a04' },
                { bg: '#fce7f3', text: '#db2777', border: '#db2777' },
              ];
              const color = colors[idx % colors.length];

              return (
                <div
                  key={ct.id}
                  className="bg-white rounded-[20px] shadow-[0_4px_20px_rgba(0,0,0,0.04)] mb-10 overflow-hidden border border-black/5 hover:shadow-lg transition-all"
                >
                  <div className="p-8">
                    <h3
                      className="text-[1.25rem] font-semibold mb-4 flex items-center gap-[10px] mt-0"
                      style={{ color: color.text }}
                    >
                      <i className="fa-solid fa-bolt"></i> {idx + 1}. {ct.tieu_de}
                    </h3>

                    <div
                      className="inline-block p-[0.8rem_1.5rem] rounded-[12px] text-[1.4rem] font-bold tracking-[2px] mb-4"
                      style={{ backgroundColor: color.bg, color: color.text }}
                    >
                      {ct.noi_dung}
                    </div>

                    {ct.phan_tich && (
                      <div className="text-[0.95rem] text-[#64748b] mt-4 leading-relaxed whitespace-pre-wrap">
                        {ct.phan_tich}
                      </div>
                    )}
                  </div>

                  {/* Phần câu hỏi kèm trạng thái tích xanh */}
                  {cauHois.length > 0 && (
                    <div className="bg-[#f8fafc] p-[1.5rem_2rem] border-t border-dashed border-[#e2e8f0]">
                      <div className="flex items-center justify-between mb-4">
                        <div className="text-[0.95rem] font-semibold text-[#0f172a] m-0">
                          Bài tập ({cauHois.length} câu hỏi):
                        </div>
                        <span className="text-xs font-semibold text-slate-500">
                          Đã hoàn thành {formulaDoneCount}/{cauHois.length}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-[15px]">
                        {cauHois.map((ch, qIdx) => {
                          const isQuestionDone = completedQuestionIds.includes(ch.id);
                          return (
                            <button
                              key={ch.id}
                              onClick={() => handleOpenQuestion(ch)}
                              className={`relative rounded-[12px] p-[1rem_1.5rem] text-center font-medium text-[0.9rem] flex flex-col items-center gap-2 cursor-pointer transition-all group shadow-xs border ${
                                isQuestionDone
                                  ? 'bg-emerald-50 border-emerald-400 text-emerald-800 hover:bg-emerald-500 hover:text-white hover:border-emerald-500'
                                  : 'bg-white border-[#cbd5e1] text-[#0f172a] hover:border-[#4f46e5] hover:bg-[#4f46e5] hover:text-white'
                              }`}
                              title={ch.cau}
                            >
                              {isQuestionDone && (
                                <span className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-emerald-500 text-white text-[11px] flex items-center justify-center shadow-sm">
                                  <i className="fa-solid fa-check"></i>
                                </span>
                              )}
                              <i
                                className={`text-[1.2rem] group-hover:text-white ${
                                  isQuestionDone
                                    ? 'fa-solid fa-circle-check text-emerald-500'
                                    : 'fa-regular fa-pen-to-square text-[#64748b]'
                                }`}
                              ></i>
                              Câu {qIdx + 1}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Khung điều hướng & Kết nối sang Exercise */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 mb-12 bg-white p-6 rounded-[20px] border border-slate-200 shadow-sm">
              <button
                onClick={() => navigate('/learning/grammar')}
                className="w-full sm:w-auto bg-slate-100 text-slate-700 px-6 py-3 rounded-[12px] font-semibold hover:bg-slate-200 transition cursor-pointer border-none"
              >
                <i className="fa-solid fa-arrow-left mr-2"></i> Danh sách bài
              </button>

              <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                <button
                  onClick={handleMarkComplete}
                  disabled={savingProgress || isCompleted}
                  className={`px-6 py-3 rounded-[12px] font-semibold text-sm flex items-center justify-center gap-2 border-none cursor-pointer transition ${
                    isCompleted
                      ? 'bg-emerald-100 text-emerald-700 cursor-default'
                      : 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-xs'
                  }`}
                >
                  <i className={`fa-solid ${isCompleted ? 'fa-circle-check' : 'fa-check'}`}></i>
                  {isCompleted ? 'Đã hoàn thành bài này ✓' : 'Đánh dấu đã hiểu bài'}
                </button>

                <button
                  onClick={() => navigate('/exercise/roadmap')}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-[12px] font-semibold text-sm flex items-center justify-center gap-2 border-none cursor-pointer shadow-xs transition"
                >
                  <i className="fa-solid fa-comments"></i>
                  Luyện tập Ngữ pháp với AI →
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* ============ MODAL CÂU HỎI TRẮC NGHIỆM ======= */}
      {selectedQuestion && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-fade-in"
          onClick={() => setSelectedQuestion(null)}
        >
          <div
            className="bg-white rounded-[24px] shadow-2xl w-full max-w-lg overflow-hidden border border-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Modal */}
            <div className="px-6 py-4 flex justify-between items-center border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-2 text-indigo-600 font-bold">
                <i className="fa-solid fa-puzzle-piece"></i>
                <span>Luyện Tập Ngữ Pháp</span>
                {completedQuestionIds.includes(selectedQuestion.id) && (
                  <span className="ml-1 text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">
                    Đã hoàn thành
                  </span>
                )}
              </div>
              <button
                onClick={() => setSelectedQuestion(null)}
                className="w-8 h-8 flex items-center justify-center rounded-full text-slate-400 hover:bg-slate-200 hover:text-slate-600 transition cursor-pointer border-none bg-transparent"
              >
                <i className="fa-solid fa-xmark text-lg"></i>
              </button>
            </div>

            {/* Nội dung câu hỏi */}
            <div className="p-6">
              <h4 className="text-lg font-bold text-slate-800 mb-6 leading-relaxed">
                {selectedQuestion.cau}
              </h4>

              <div className="space-y-3">
                {(luaChonMap[selectedQuestion.id] || []).length === 0 ? (
                  <p className="text-slate-400 text-center italic">Câu hỏi này chưa có đáp án nào.</p>
                ) : (
                  (luaChonMap[selectedQuestion.id] || []).map((opt, i) => {
                    let btnClass = 'border-slate-200 text-slate-700 bg-white hover:border-indigo-400 hover:bg-indigo-50';
                    let icon = (
                      <span className="w-6 h-6 rounded-full bg-slate-100 text-slate-500 text-xs flex items-center justify-center font-bold">
                        {String.fromCharCode(65 + i)}
                      </span>
                    );

                    if (selectedOptionId !== null) {
                      if (selectedOptionId === opt.id) {
                        if (opt.co_dung_khong) {
                          btnClass = 'border-emerald-500 bg-emerald-50 text-emerald-800 font-bold shadow-sm';
                          icon = <i className="fa-solid fa-circle-check text-emerald-500 text-xl"></i>;
                        } else {
                          btnClass = 'border-rose-500 bg-rose-50 text-rose-800 font-bold shadow-sm';
                          icon = <i className="fa-solid fa-circle-xmark text-rose-500 text-xl"></i>;
                        }
                      } else if (opt.co_dung_khong) {
                        btnClass = 'border-emerald-300 bg-emerald-50/50 text-emerald-700 opacity-80 border-dashed';
                        icon = <i className="fa-solid fa-check text-emerald-400"></i>;
                      } else {
                        btnClass = 'border-slate-100 text-slate-400 bg-slate-50 opacity-50 cursor-not-allowed';
                      }
                    }

                    return (
                      <button
                        key={opt.id}
                        onClick={() => handleSelectOption(opt)}
                        disabled={selectedOptionId !== null}
                        className={`w-full text-left px-5 py-3.5 border-2 rounded-xl flex items-center gap-4 transition-all cursor-pointer ${btnClass}`}
                      >
                        {icon}
                        <span className="flex-1 text-[0.95rem]">{opt.dap_an}</span>
                      </button>
                    );
                  })
                )}
              </div>

              {/* Kết quả & Giải thích */}
              {selectedOptionId && (
                <div className={`mt-6 p-5 rounded-xl border ${isAnswerCorrect ? 'bg-emerald-50 border-emerald-100' : 'bg-rose-50 border-rose-100'} animate-fade-in`}>
                  <div className={`font-bold text-[1.05rem] mb-2 flex items-center gap-2 ${isAnswerCorrect ? 'text-emerald-700' : 'text-rose-700'}`}>
                    {isAnswerCorrect ? (
                      <><i className="fa-solid fa-circle-check"></i> Chính xác! Đã lưu tiến độ câu này.</>
                    ) : (
                      <><i className="fa-solid fa-face-frown-open"></i> Chưa chính xác, bạn xem lại giải thích nhé.</>
                    )}
                  </div>

                  {justCompletedLesson && (
                    <div className="mt-2 px-3 py-2 bg-emerald-100 text-emerald-800 rounded-lg text-xs font-bold">
                      Chúc mừng! Bạn đã làm đúng toàn bộ câu hỏi và tự động hoàn thành bài học này.
                    </div>
                  )}

                  {(() => {
                    const selectedOpt = (luaChonMap[selectedQuestion.id] || []).find(o => o.id === selectedOptionId);
                    if (selectedOpt && selectedOpt.giai_thich) {
                      return (
                        <div className="text-slate-600 text-sm mt-3 pt-3 border-t border-black/5">
                          <strong className="text-slate-700 block mb-1">Giải thích:</strong>
                          {selectedOpt.giai_thich}
                        </div>
                      );
                    }
                    return null;
                  })()}

                  <div className="mt-5 flex justify-end gap-2">
                    {!isAnswerCorrect && (
                      <button
                        onClick={handleRetryQuestion}
                        className="px-4 py-2 bg-white text-slate-700 border border-slate-300 font-semibold rounded-lg text-sm hover:bg-slate-100 transition cursor-pointer"
                      >
                        Thử lại
                      </button>
                    )}
                    <button
                      onClick={() => setSelectedQuestion(null)}
                      className="px-5 py-2 bg-slate-800 text-white font-semibold rounded-lg text-sm hover:bg-slate-700 transition border-none cursor-pointer shadow-sm"
                    >
                      Đóng lại
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}