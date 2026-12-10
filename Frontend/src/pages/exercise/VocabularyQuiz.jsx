import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axiosClient from '../../api/axiosClient';

function normalizeExerciseQuestion(q) {
  const payload = q.payload || {};
  const qType = q.question_type || q.type || 'trac_nghiem';

  if (qType === 'trac_nghiem') {
    const options = Array.isArray(payload.options) ? payload.options : [];
    const correctAnswer = payload.correct_answer || payload.correct || q.vietnamese_sentence;
    const allOptions = options.includes(correctAnswer)
      ? options
      : [...options, correctAnswer].sort(() => Math.random() - 0.5);

    return {
      type: 'trac_nghiem',
      en: q.english_sentence || '',
      vi: correctAnswer,
      fullVi: q.vietnamese_sentence || '',
      highlight: payload.highlight || '',
      phonetic: payload.phonetic || '',
      options: allOptions,
    };
  }

  if (qType === 'trac_nghiem') {
    const parts = (q.english_sentence || '').split('___');
    return {
      type: 'sap_xep_cau',
      target: payload.target || payload.correct || '',
      sentencePre: payload.sentence_pre || payload.sentencePre || parts[0] || '',
      sentencePost: payload.sentence_post || payload.sentencePost || parts[1] || '',
      vi: q.vietnamese_sentence || '',
    };
  }

  return null;
}

function renderHighlightedSentence(sentence, highlight) {
  const clean = (highlight || '').trim();
  if (!clean) return sentence;
  const escaped = clean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const startBoundary = /^\w/.test(clean) ? '\\b' : '';
  const endBoundary = /\w$/.test(clean) ? '\\b' : '';
  const regex = new RegExp(`(${startBoundary}${escaped}${endBoundary})`, 'gi');
  const parts = sentence.split(regex);

  return parts.map((part, idx) =>
    part.toLowerCase() === clean.toLowerCase() ? (
      <span
        key={idx}
        className="text-pink-600 font-black underline decoration-pink-500 decoration-4 underline-offset-4 bg-pink-100/90 px-1.5 py-0.5 rounded-lg"
      >
        {part}
      </span>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}

export default function VocabularyQuiz() {
  const { lessonId } = useParams();
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [lives, setLives] = useState(3);
  const [streak, setStreak] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isCorrect, setIsCorrect] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fillAnswer, setFillAnswer] = useState('');
  const [isFinished, setIsFinished] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [progressSaved, setProgressSaved] = useState(false);
  const [progressError, setProgressError] = useState('');

  const resetGameState = () => {
    setCurrentQ(0);
    setLives(3);
    setStreak(0);
    setSelectedOption(null);
    setIsCorrect(null);
    setFillAnswer('');
    setIsFinished(false);
    setIsGameOver(false);
    setProgressError('');
  };

  const fetchQuizData = useCallback(async () => {
    setLoading(true);
    setIsLocked(false);
    setProgressSaved(false);
    setProgressError('');
    try {
      const reqs = [
        axiosClient.get('/exercise/chapters'),
        axiosClient.get('/exercise/lessons'),
        axiosClient.get(`/exercise/questions/lesson/${lessonId}`),
      ];
      if (localStorage.getItem('access_token')) {
        reqs.push(axiosClient.get('/exercise/progress/me').catch(() => ({ data: [] })));
      }

      const [chapRes, lesRes, exerciseRes, progRes] = await Promise.all(reqs);

      const chapters = [...(chapRes.data || [])].sort(
        (a, b) => (a.order_index - b.order_index) || (a.id - b.id)
      );
      const lessons = lesRes.data || [];
      const orderedIds = chapters.flatMap((c) =>
        lessons
          .filter((l) => l.chapter_id === c.id)
          .sort((a, b) => (a.order_index - b.order_index) || (a.id - b.id))
          .map((l) => l.id)
      );
      const completedSet = new Set(
        (progRes?.data || []).filter((p) => p.is_completed).map((p) => p.lesson_id)
      );
      const numericId = parseInt(lessonId, 10);
      const idx = orderedIds.indexOf(numericId);

      // Đồng bộ 100% với Roadmap: mọi trạm đứng trước phải đã hoàn thành
      const allPrevCompleted = idx <= 0 || orderedIds.slice(0, idx).every((id) => completedSet.has(id));
      if (idx > 0 && !completedSet.has(numericId) && !allPrevCompleted) {
        setIsLocked(true);
        setLoading(false);
        return;
      }

      const rawData = exerciseRes.data?.data || exerciseRes.data || [];
      const normalized = rawData.map(normalizeExerciseQuestion).filter(Boolean);
      setQuestions(normalized);
    } catch (err) {
      console.error('Lỗi tải câu hỏi từ Exercise Service:', err);
      setQuestions([]);
    } finally {
      setLoading(false);
    }
  }, [lessonId]);

  useEffect(() => {
    resetGameState();
    fetchQuizData();
  }, [fetchQuizData]);

  const saveExerciseProgress = useCallback(async () => {
    if (!localStorage.getItem('access_token')) return;
    setProgressError('');
    try {
      await axiosClient.post('/exercise/progress', {
        lesson_id: parseInt(lessonId, 10),
      });
      setProgressSaved(true);
    } catch (err) {
      console.error('Không thể lưu tiến độ trạm:', err);
      const status = err.response?.status;
      if (status === 401) {
        setProgressError('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại để lưu tiến độ!');
      } else {
        setProgressError(err.response?.data?.detail || 'Không thể lưu tiến độ lên máy chủ.');
      }
    }
  }, [lessonId]);

  const handleCheckMcq = (opt) => {
    if (selectedOption !== null) return;
    const q = questions[currentQ];
    setSelectedOption(opt);
    if (opt === q.vi) {
      setIsCorrect(true);
      setStreak((s) => s + 1);
    } else {
      setIsCorrect(false);
      setStreak(0);
      setLives((l) => Math.max(0, l - 1));
    }
  };

  const handleCheckFill = () => {
    if (isCorrect !== null) return;
    const q = questions[currentQ];
    const correctTarget = q.target || '';
    if (fillAnswer.trim().toLowerCase() === correctTarget.trim().toLowerCase()) {
      setIsCorrect(true);
      setStreak((s) => s + 1);
    } else {
      setIsCorrect(false);
      setStreak(0);
      setLives((l) => Math.max(0, l - 1));
    }
  };

  const handleNext = () => {
    if (lives <= 0) {
      setIsGameOver(true);
      return;
    }
    setSelectedOption(null);
    setIsCorrect(null);
    setFillAnswer('');
    if (currentQ + 1 < questions.length) {
      setCurrentQ((q) => q + 1);
    } else {
      setIsFinished(true);
      saveExerciseProgress();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-7xl animate-bounce mb-4">🦦</div>
          <div className="text-pink-500 font-black text-xl">Đang tải thử thách Rái Cá...</div>
        </div>
      </div>
    );
  }

  if (isLocked) {
    return (
      <div className="min-h-screen bg-pink-50 flex items-center justify-center p-6">
        <div className="bg-white p-10 rounded-3xl shadow-xl border-4 border-pink-200 text-center max-w-md w-full">
          <div className="text-6xl mb-4">🔒</div>
          <h2 className="text-2xl font-black text-slate-800 mb-2">Trạm Chưa Mở Khóa</h2>
          <p className="text-gray-500 font-semibold mb-6">
            Bạn cần hoàn thành các trạm trước đó trên lộ trình để mở khóa trạm này nhé!
          </p>
          <button
            onClick={() => navigate('/exercise/roadmap')}
            className="w-full px-6 py-3 bg-pink-500 text-white font-black rounded-2xl shadow hover:bg-pink-600 cursor-pointer"
          >
            🗺️ Quay lại Bản đồ Lộ trình
          </button>
        </div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-pink-50 flex items-center justify-center p-6">
        <div className="bg-white p-10 rounded-3xl shadow-xl border-4 border-pink-200 text-center max-w-md">
          <div className="text-6xl mb-4">😴</div>
          <h2 className="text-2xl font-black text-pink-400 mb-3">Trạm này chưa có câu hỏi!</h2>
          <p className="text-gray-500 font-semibold mb-6">
            Admin chưa thêm câu hỏi trắc nghiệm hoặc điền từ cho trạm này.
          </p>
          <button
            onClick={() => navigate('/exercise/roadmap')}
            className="w-full px-6 py-3 bg-pink-500 text-white font-black rounded-2xl shadow hover:bg-pink-600 cursor-pointer"
          >
            🗺️ Quay lại Bản đồ Lộ trình
          </button>
        </div>
      </div>
    );
  }

  if (isGameOver) {
    return (
      <div className="min-h-screen bg-pink-50 flex items-center justify-center p-6 text-center">
        <div className="bg-white p-10 rounded-3xl shadow-xl border-4 border-rose-200 max-w-md w-full">
          <div className="text-7xl mb-4">💔</div>
          <h1 className="text-3xl font-black text-rose-500 mb-2">Hết Lượt Rồi!</h1>
          <p className="text-gray-500 font-bold mb-6">
            Đừng nản nhé, thử lại một lượt nữa để chinh phục trạm này nào!
          </p>
          <div className="flex flex-col gap-3">
            <button
              onClick={resetGameState}
              className="px-8 py-3 bg-rose-500 text-white font-black rounded-2xl shadow-lg hover:bg-rose-600 cursor-pointer"
            >
              🔄 Chơi lại trạm này
            </button>
            <button
              onClick={() => navigate('/exercise/roadmap')}
              className="px-8 py-3 bg-gray-100 text-gray-600 font-bold rounded-2xl hover:bg-gray-200 cursor-pointer"
            >
              🗺️ Quay lại Lộ trình
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (isFinished) {
    return (
      <div className="min-h-screen bg-pink-50 flex items-center justify-center p-6 text-center">
        <div className="bg-white p-10 rounded-3xl shadow-xl border-4 border-pink-200 max-w-md w-full">
          <div className="text-7xl mb-4">🦦🏆</div>
          <h1 className="text-4xl font-black text-pink-500 mb-2">Hoàn Thành Xuất Sắc!</h1>
          <p className="text-gray-500 font-bold text-lg mb-4">
            Bạn đã vượt qua {questions.length} câu hỏi của trạm!
          </p>
          {progressSaved ? (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-2 mb-5 text-emerald-700 font-bold text-sm">
              ✓ Đã lưu tiến độ & mở khóa trạm tiếp theo!
            </div>
          ) : progressError ? (
            <div className="bg-rose-50 border border-rose-200 rounded-2xl px-4 py-2 mb-5 text-rose-700 font-bold text-xs">
              ⚠️ {progressError}
            </div>
          ) : !localStorage.getItem('access_token') ? (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-2 mb-5 text-amber-700 font-bold text-xs">
              Đăng nhập để lưu tiến độ & mở khóa trạm tiếp theo.
            </div>
          ) : null}
          <div className="flex flex-col gap-3">
            <button
              onClick={() => navigate('/exercise/roadmap')}
              className="px-8 py-3 bg-pink-500 text-white font-black rounded-2xl shadow-lg hover:bg-pink-600 cursor-pointer"
            >
              🗺️ Quay lại Lộ trình
            </button>
            <button
              onClick={resetGameState}
              className="px-8 py-3 bg-indigo-100 text-indigo-700 font-bold rounded-2xl hover:bg-indigo-200 cursor-pointer"
            >
              🔄 Chơi lại để luyện phản xạ
            </button>
          </div>
        </div>
      </div>
    );
  }

  const q = questions[currentQ];

  return (
    <div className="min-h-screen bg-pink-50 flex justify-center items-center p-6 font-sans">
      <div className="w-full max-w-4xl flex flex-col md:flex-row gap-8 items-center">
        {/* Mascot Rái Cá */}
        <div className="flex-1 flex flex-col items-center">
          <div className="bg-white px-6 py-4 rounded-3xl border-4 border-pink-200 font-extrabold text-gray-700 shadow-md text-center mb-6">
            {streak >= 3 ? '🦦🔥 Đỉnh quá! Đang ăn combo streak!' : '🦦💖 Cố lên nha, Rái cá tin bạn!'}
          </div>
          <div className="text-8xl animate-bounce">🦦</div>
          <div className="mt-4 text-sm text-pink-400 font-bold">Streak: {streak} 🔥</div>
        </div>

        {/* Khung Câu Hỏi */}
        <div className="flex-[1.5] bg-white p-8 rounded-[40px] border-4 border-pink-100 shadow-xl w-full">
          <div className="flex justify-between items-center mb-6">
            <button
              onClick={() => navigate('/exercise/roadmap')}
              className="w-10 h-10 rounded-xl border-2 border-pink-200 flex items-center justify-center text-gray-400 hover:bg-pink-50 cursor-pointer"
              title="Quay lại lộ trình"
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
            <div className="flex-1 mx-4 bg-pink-50 h-4 rounded-full overflow-hidden border border-pink-200">
              <div
                className="bg-pink-400 h-full transition-all duration-500"
                style={{ width: `${((currentQ + 1) / questions.length) * 100}%` }}
              ></div>
            </div>
            <div className="flex gap-1 text-red-400 text-xl">
              {Array(3).fill(0).map((_, i) => (
                <i key={i} className={`fa-solid fa-heart ${i >= lives ? 'text-gray-200' : ''}`}></i>
              ))}
            </div>
          </div>

          <div className="text-center text-xs text-gray-400 font-bold mb-4 uppercase tracking-widest">
            Câu {currentQ + 1} / {questions.length}
          </div>

          {q.type === 'trac_nghiem' && (
            <div>
              <div className="bg-pink-50/50 border-2 border-dashed border-pink-200 rounded-3xl p-6 text-center mb-6">
                <div
                  className={`leading-relaxed mb-1 ${
                    q.highlight
                      ? 'text-2xl font-bold text-slate-700'
                      : 'text-3xl font-black text-pink-500'
                  }`}
                >
                  {renderHighlightedSentence(q.en, q.highlight)}
                </div>
                {q.phonetic && <div className="text-gray-400 font-semibold text-sm">{q.phonetic}</div>}
                <div className="text-gray-400 text-xs mt-2 font-medium">
                  {q.highlight
                    ? 'Chọn nghĩa tiếng Việt của từ được gạch chân ↓'
                    : 'Chọn nghĩa tiếng Việt đúng ↓'}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {q.options.map((opt, i) => {
                  let btnClass = 'bg-white border-2 border-pink-200 text-gray-700 hover:bg-pink-50 hover:border-pink-400';
                  if (selectedOption !== null) {
                    if (opt === q.vi) btnClass = 'bg-emerald-100 border-2 border-emerald-400 text-emerald-700';
                    else if (opt === selectedOption) btnClass = 'bg-rose-100 border-2 border-rose-400 text-rose-700';
                    else btnClass = 'bg-white border-2 border-gray-100 text-gray-400';
                  }
                  return (
                    <button
                      key={i}
                      disabled={selectedOption !== null}
                      onClick={() => handleCheckMcq(opt)}
                      className={`p-4 rounded-2xl font-extrabold text-base shadow-sm cursor-pointer transition-all ${btnClass}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {selectedOption !== null && (
                <div className={`mt-5 p-4 rounded-2xl font-bold text-center ${isCorrect ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'}`}>
                  <div>
                    {isCorrect ? '🎉 Chính xác! Xuất sắc!' : `❌ Chưa đúng! Đáp án là: "${q.vi}"`}
                  </div>
                  {q.fullVi && (
                    <div className="text-xs font-semibold text-slate-500 mt-1.5">
                      Dịch cả câu: "{q.fullVi}"
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {q.type === 'sap_xep_cau' && (
            <div>
              <div className="bg-pink-50/50 border-2 border-dashed border-pink-200 rounded-3xl p-6 text-center mb-6">
                <div className="text-xl font-bold text-gray-800 leading-relaxed">
                  {q.sentencePre}
                  <input
                    type="text"
                    disabled={isCorrect !== null}
                    value={fillAnswer}
                    onChange={(e) => setFillAnswer(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && isCorrect === null && handleCheckFill()}
                    placeholder="___"
                    className="border-b-4 border-pink-400 bg-white px-3 py-1 rounded-lg text-pink-500 font-black w-36 text-center outline-none mx-1 focus:border-pink-600"
                  />
                  {q.sentencePost}
                </div>
                <div className="text-gray-400 text-sm font-semibold mt-4">Ý nghĩa: "{q.vi}"</div>
              </div>
              {isCorrect === null ? (
                <button
                  onClick={handleCheckFill}
                  disabled={!fillAnswer.trim()}
                  className="w-full py-4 bg-amber-400 text-amber-900 font-black rounded-2xl shadow cursor-pointer hover:bg-amber-500 transition disabled:opacity-50"
                >
                  Kiểm tra đáp án 🦦
                </button>
              ) : (
                <div className={`p-4 rounded-2xl font-bold text-center ${isCorrect ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'}`}>
                  {isCorrect ? '🎉 Chính xác! Xuất sắc!' : `❌ Chưa đúng! Đáp án là: "${q.target}"`}
                </div>
              )}
            </div>
          )}

          {(selectedOption !== null || isCorrect !== null) && (
            <button
              onClick={handleNext}
              className={`w-full mt-6 py-4 text-white font-black rounded-2xl shadow-lg cursor-pointer transition ${
                lives <= 0
                  ? 'bg-rose-500 hover:bg-rose-600'
                  : 'bg-emerald-400 hover:bg-emerald-500'
              }`}
            >
              {lives <= 0
                ? '💔 Hết lượt — Xem kết quả'
                : currentQ + 1 < questions.length
                ? 'Tiếp tục! →'
                : '🏁 Xem kết quả!'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}