import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axiosClient from '../../api/axiosClient';

export default function GrammarChatPage() {
  const { lessonId } = useParams();
  const navigate = useNavigate();
  const chatEndRef = useRef(null);
  const timersRef = useRef([]);

  const [questions, setQuestions] = useState([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [selectedWords, setSelectedWords] = useState([]);
  const [wordPool, setWordPool] = useState([]);
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [isQuestionSolved, setIsQuestionSolved] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [progressSaved, setProgressSaved] = useState(false);
  const [progressError, setProgressError] = useState('');
  const [loading, setLoading] = useState(true);

  const clearAllTimers = () => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
  };

  const schedule = (fn, ms) => {
    const id = setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  };

  useEffect(() => {
    return () => clearAllTimers();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  useEffect(() => {
    initLesson();
  }, [lessonId]);

  const initLesson = async () => {
    clearAllTimers();
    setLoading(true);
    setIsLocked(false);
    setIsFinished(false);
    setIsQuestionSolved(false);
    setIsResetting(false);
    setProgressSaved(false);
    setProgressError('');
    setCurrentQ(0);
    setMessages([]);

    try {
      const reqs = [
        axiosClient.get('/exercise/chapters'),
        axiosClient.get('/exercise/lessons'),
        axiosClient.get(`/exercise/questions/lesson/${lessonId}`),
      ];
      if (localStorage.getItem('access_token')) {
        reqs.push(axiosClient.get('/exercise/progress/me').catch(() => ({ data: [] })));
      }

      const [chapRes, lesRes, qRes, progRes] = await Promise.all(reqs);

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

      const raw = qRes.data?.data || qRes.data || [];
      const validChatQuestions = raw.filter(
        (q) => Array.isArray(q.payload?.fragments) && q.payload.fragments.length > 0
      );

      setQuestions(validChatQuestions);
      if (validChatQuestions.length > 0) {
        setupQuestion(validChatQuestions[0]);
      }
    } catch (err) {
      console.error('Lỗi tải câu hỏi chat:', err);
      setQuestions([]);
    } finally {
      setLoading(false);
    }
  };

  const setupQuestion = (q) => {
    clearAllTimers();
    const frags = q.payload?.fragments || [];
    const shuffled = [...frags].sort(() => Math.random() - 0.5);

    // Reset ngay lập tức để không bao giờ bấm đúp qua câu tiếp theo trong lúc đang typing
    setMessages([]);
    setIsQuestionSolved(false);
    setIsResetting(false);
    setWordPool(shuffled.map((text, idx) => ({ id: idx, text, inCompose: false })));
    setSelectedWords([]);

    setIsTyping(true);
    schedule(() => {
      setMessages([
        { sender: 'bear', text: 'Sắp xếp các từ thành câu đúng giúp Gấu nha! 🐻‍❄️' },
        { sender: 'bear', text: `Dịch câu này nè: "${q.vietnamese_sentence || q.vi}"` },
      ]);
      setIsTyping(false);
    }, 450);
  };

  const saveExerciseProgress = async () => {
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
  };

  const handleToggleWord = (wordItem) => {
    if (isTyping || isResetting || isQuestionSolved || isFinished) return;
    if (!wordItem.inCompose) {
      setWordPool((prev) => prev.map((w) => (w.id === wordItem.id ? { ...w, inCompose: true } : w)));
      setSelectedWords((prev) => [...prev, wordItem]);
    } else {
      setWordPool((prev) => prev.map((w) => (w.id === wordItem.id ? { ...w, inCompose: false } : w)));
      setSelectedWords((prev) => prev.filter((w) => w.id !== wordItem.id));
    }
  };

  const normalizeText = (str) => (str || '').trim().replace(/\s+/g, ' ');

  const handleSendMessage = () => {
    if (isTyping || isResetting || isQuestionSolved || selectedWords.length === 0) return;
    const q = questions[currentQ];
    const correctAns = normalizeText(q.payload?.correct || q.english_sentence);
    const userSentence = normalizeText(selectedWords.map((w) => w.text).join(' '));

    if (userSentence === correctAns) {
      setMessages((prev) => [...prev, { sender: 'user', text: userSentence, status: 'Đã xem ✔️' }]);
      setIsTyping(true);
      schedule(() => {
        setIsTyping(false);
        setIsQuestionSolved(true);
        setMessages((prev) => [
          ...prev,
          { sender: 'bear', text: 'Chính xác tuyệt đối! Quá xuất sắc luôn! 🎉', isSuccess: true },
        ]);
      }, 600);
    } else {
      setMessages((prev) => [
        ...prev,
        { sender: 'user', text: userSentence, isWrong: true, status: 'Gấu không thích ❌' },
      ]);
      setIsTyping(true);
      setIsResetting(true);
      schedule(() => {
        setIsTyping(false);
        setMessages((prev) => [
          ...prev,
          { sender: 'bear', text: 'Chưa chuẩn rồi! Gấu trả lại chữ cho bạn ghép lại đó 😿' },
        ]);
        schedule(() => {
          setWordPool((prev) => prev.map((w) => ({ ...w, inCompose: false })));
          setSelectedWords([]);
          setIsResetting(false);
        }, 800);
      }, 600);
    }
  };

  const handleNextQuestion = () => {
    if (!isQuestionSolved || isTyping) return;
    if (currentQ + 1 < questions.length) {
      const nextIdx = currentQ + 1;
      setCurrentQ(nextIdx);
      setupQuestion(questions[nextIdx]);
    } else {
      setIsFinished(true);
      saveExerciseProgress();
    }
  };

  const handleReplay = () => {
    setIsFinished(false);
    setProgressError('');
    setCurrentQ(0);
    if (questions.length > 0) setupQuestion(questions[0]);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-sky-100 flex items-center justify-center font-bold text-blue-600 text-lg">
        Đang khởi tạo khung chat với Gấu Trắng... 🐻‍❄️
      </div>
    );
  }

  if (isLocked) {
    return (
      <div className="min-h-screen bg-sky-100 flex items-center justify-center p-6">
        <div className="bg-white p-10 rounded-3xl shadow-xl border-4 border-sky-200 text-center max-w-md w-full">
          <div className="text-6xl mb-4">🔒</div>
          <h2 className="text-2xl font-black text-slate-800 mb-2">Trạm Chưa Mở Khóa</h2>
          <p className="text-slate-500 font-semibold mb-6">
            Bạn cần hoàn thành các trạm trước đó trên lộ trình để mở khóa thử thách này nhé!
          </p>
          <button
            onClick={() => navigate('/exercise/roadmap')}
            className="w-full px-6 py-3 bg-blue-600 text-white font-black rounded-2xl shadow hover:bg-blue-700 cursor-pointer"
          >
            🗺️ Quay lại Bản đồ Lộ trình
          </button>
        </div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-sky-100 flex items-center justify-center p-6">
        <div className="bg-white p-10 rounded-3xl shadow-xl border-4 border-sky-200 text-center max-w-md w-full">
          <div className="text-6xl mb-4">🐻‍❄️💤</div>
          <h2 className="text-2xl font-black text-blue-600 mb-2">Trạm này chưa có câu hỏi!</h2>
          <p className="text-slate-500 font-semibold mb-6">
            Admin chưa thêm câu hỏi xếp chữ cho trạm này.
          </p>
          <button
            onClick={() => navigate('/exercise/roadmap')}
            className="w-full px-6 py-3 bg-blue-600 text-white font-black rounded-2xl shadow hover:bg-blue-700 cursor-pointer"
          >
            🗺️ Quay lại Bản đồ Lộ trình
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-sky-100 min-h-screen flex justify-center items-center p-4 font-sans">
      <div className="phone-frame w-full max-w-[420px] h-[90vh] max-h-[850px] bg-gray-100 rounded-[40px] shadow-2xl flex flex-col overflow-hidden relative border-8 border-white">
        {/* Header */}
        <div className="bg-white/95 px-5 py-4 flex items-center gap-4 border-b border-gray-200">
          <button
            onClick={() => navigate('/exercise/roadmap')}
            className="text-blue-500 font-bold text-lg cursor-pointer"
            title="Quay lại lộ trình"
          >
            <i className="fa-solid fa-chevron-left"></i>
          </button>
          <div className="w-10 h-10 bg-sky-100 rounded-full flex items-center justify-center text-xl shadow-sm">
            🐻‍❄️
          </div>
          <div className="flex-1">
            <div className="font-extrabold text-gray-800">Gấu Trắng Học Bá</div>
            <div className="text-xs text-emerald-500 font-bold flex items-center gap-1">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span> Đang online
            </div>
          </div>
          <div className="w-11 h-11 rounded-full border-2 border-gray-200 flex items-center justify-center font-bold text-blue-500 text-xs">
            {currentQ + 1}/{questions.length}
          </div>
        </div>

        {/* Chat Body */}
        <div className="flex-1 p-5 overflow-y-auto flex flex-col gap-4">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex flex-col max-w-[85%] ${m.sender === 'user' ? 'self-end items-end' : 'self-start'}`}
            >
              <div
                className={`p-3.5 rounded-2xl text-base font-bold leading-relaxed ${
                  m.sender === 'user'
                    ? m.isWrong
                      ? 'bg-red-500 text-white'
                      : 'bg-blue-500 text-white rounded-br-sm'
                    : 'bg-white text-gray-800 border border-gray-200 rounded-bl-sm'
                }`}
              >
                {m.text}
              </div>
              {m.status && <span className="text-[10px] text-gray-500 mt-1 font-bold">{m.status}</span>}
            </div>
          ))}

          {isTyping && (
            <div className="bg-white p-3 rounded-2xl border border-gray-200 w-fit flex gap-1 items-center">
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100"></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200"></div>
            </div>
          )}

          {isFinished && (
            <div className="bg-white rounded-3xl p-6 text-center shadow-md border-2 border-blue-100 my-4">
              <div className="text-5xl mb-3">🐻‍❄️🏆</div>
              <h2 className="text-xl font-black text-blue-600 mb-1">HOÀN THÀNH XUẤT SẮC!</h2>
              <p className="text-gray-500 text-sm font-semibold mb-4">
                Gấu Trắng rất tự hào về bạn!
              </p>

              {progressSaved ? (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold py-2 px-3 rounded-xl mb-4">
                  ✓ Đã lưu tiến độ & mở khóa trạm tiếp theo!
                </div>
              ) : progressError ? (
                <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold py-2 px-3 rounded-xl mb-4">
                  ⚠️ {progressError}
                </div>
              ) : !localStorage.getItem('access_token') ? (
                <div className="bg-amber-50 border border-amber-200 text-amber-700 text-xs font-bold py-2 px-3 rounded-xl mb-4">
                  Đăng nhập để lưu tiến độ & mở khóa trạm tiếp theo.
                </div>
              ) : null}

              <div className="flex flex-col gap-2.5">
                <button
                  onClick={() => navigate('/exercise/roadmap')}
                  className="w-full py-3 bg-blue-600 text-white font-black rounded-2xl hover:bg-blue-700 transition cursor-pointer"
                >
                  🗺️ Quay lại Bản đồ Lộ trình
                </button>
                <button
                  onClick={handleReplay}
                  className="w-full py-2.5 bg-slate-100 text-slate-700 font-bold rounded-2xl hover:bg-slate-200 transition cursor-pointer"
                >
                  🔄 Chơi lại trạm này
                </button>
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Keyboard Area */}
        {!isFinished && (
          <div className="bg-white p-4 border-t border-gray-200 flex flex-col gap-3 rounded-b-[32px]">
            <div
              className={`min-h-[50px] bg-gray-50 border-2 ${
                selectedWords.length > 0
                  ? 'border-blue-500 bg-blue-50/50 border-solid'
                  : 'border-dashed border-gray-300'
              } rounded-2xl p-2 flex flex-wrap gap-2 items-center`}
            >
              {selectedWords.map((w) => (
                <button
                  key={w.id}
                  disabled={isTyping || isResetting || isQuestionSolved}
                  onClick={() => handleToggleWord(w)}
                  className="bg-blue-600 text-white px-3 py-1.5 rounded-xl text-sm font-bold shadow cursor-pointer disabled:opacity-75 disabled:cursor-default"
                >
                  {w.text}
                </button>
              ))}
            </div>

            {!isQuestionSolved && (
              <div className="flex flex-wrap gap-2 justify-center min-h-[70px]">
                {wordPool.map(
                  (w) =>
                    !w.inCompose && (
                      <button
                        key={w.id}
                        disabled={isTyping || isResetting}
                        onClick={() => handleToggleWord(w)}
                        className="bg-white border-2 border-gray-200 text-gray-800 px-3 py-1.5 rounded-xl text-sm font-bold shadow-sm hover:border-blue-400 cursor-pointer disabled:opacity-50"
                      >
                        {w.text}
                      </button>
                    )
                )}
              </div>
            )}

            {!isQuestionSolved ? (
              <button
                onClick={handleSendMessage}
                disabled={selectedWords.length === 0 || isTyping || isResetting}
                className="w-full py-3 bg-blue-600 text-white font-black rounded-2xl shadow-lg hover:bg-blue-700 disabled:bg-gray-300 cursor-pointer transition"
              >
                Gửi Tin Nhắn <i className="fa-solid fa-paper-plane ml-1"></i>
              </button>
            ) : (
              <button
                onClick={handleNextQuestion}
                className="w-full py-3 bg-emerald-500 text-white font-black rounded-2xl shadow-lg hover:bg-emerald-600 cursor-pointer transition"
              >
                {currentQ + 1 < questions.length ? (
                  <>Câu Tiếp Theo <i className="fa-solid fa-arrow-right ml-1"></i></>
                ) : (
                  <>Hoàn Thành Trạm <i className="fa-solid fa-flag-checkered ml-1"></i></>
                )}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}