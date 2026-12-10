import React, { useEffect, useState } from 'react';
import axiosClient from '../../api/axiosClient';
import {
  Target, Plus, Edit2, Trash2, FolderKanban,
  X, CheckCircle2, AlertCircle, ChevronDown, Search,
  Layers, HelpCircle, MessageSquare, FileSpreadsheet
} from 'lucide-react';
import AddQuestionModal from './components/AddQuestionModal';
import EditQuestionModal from './components/EditQuestionModal';
import AddExerciseLessonModal from './components/AddExerciseLessonModal';
import ImportExerciseModal from './components/ImportExerciseModal';
import Pagination from './components/Pagination';

export default function ExerciseManagement() {
  const [activeTab, setActiveTab] = useState('stations'); // 'stations' | 'chapters'

  const [chapters, setChapters] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // Bộ lọc & Accordion cho Tab Trạm & Câu hỏi
  const [expandedLessonId, setExpandedLessonId] = useState(null);
  const [selectedChapterId, setSelectedChapterId] = useState('');
  const [searchKey, setSearchKey] = useState('');

  // Phân trang
  const [stationPage, setStationPage] = useState(1);
  const [stationPageSize, setStationPageSize] = useState(5);
  const [chapterPage, setChapterPage] = useState(1);
  const [chapterPageSize, setChapterPageSize] = useState(5);

  // Modals Câu hỏi
  const [showAddQuestionModal, setShowAddQuestionModal] = useState(false);
  const [defaultLessonForQuestion, setDefaultLessonForQuestion] = useState('');
  const [showEditQuestionModal, setShowEditQuestionModal] = useState(false);
  const [selectedQuestion, setSelectedQuestion] = useState(null);

  // Modal Trạm bài học (dùng chung Thêm / Sửa)
  const [showLessonModal, setShowLessonModal] = useState(false);
  const [selectedLesson, setSelectedLesson] = useState(null);

  // Modal Chương (dùng chung Thêm / Sửa)
  const [showChapterModal, setShowChapterModal] = useState(false);
  const [editingChapter, setEditingChapter] = useState(null);
  const [chapterForm, setChapterForm] = useState({ name: '', order_index: 1 });
  const [savingChapter, setSavingChapter] = useState(false);

  // Modal Import Excel
  const [showImportModal, setShowImportModal] = useState(false);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setLoading(true);
    setError('');
    try {
      const [chapRes, lesRes, qRes] = await Promise.all([
        axiosClient.get('/exercise/chapters'),
        axiosClient.get('/exercise/lessons'),
        axiosClient.get('/exercise/questions')
      ]);
      setChapters(chapRes.data || []);
      setLessons(lesRes.data || []);
      setQuestions(qRes.data || []);
    } catch (err) {
      console.error('Lỗi tải bài tập:', err);
      const detail = err.response?.data?.error || err.response?.data?.detail || err.message || '';
      setError(`Không thể kết nối Exercise Service qua API Gateway. (${detail})`);
    } finally {
      setLoading(false);
    }
  };

  const showNotification = (msg, isErr = false) => {
    if (isErr) {
      setError(msg);
      setTimeout(() => setError(''), 4000);
    } else {
      setMessage(msg);
      setTimeout(() => setMessage(''), 3500);
    }
  };

  // --- CRUD CHAPTERS ---
  const openAddChapter = () => {
    const maxOrder = chapters.length > 0
      ? Math.max(...chapters.map((c) => Number(c.order_index) || 0))
      : 0;
    setEditingChapter(null);
    setChapterForm({ name: '', order_index: maxOrder + 1 });
    setShowChapterModal(true);
  };

  const openEditChapter = (chap) => {
    setEditingChapter(chap);
    setChapterForm({ name: chap.name || '', order_index: chap.order_index ?? 1 });
    setShowChapterModal(true);
  };

  const handleSaveChapter = async (e) => {
    e.preventDefault();
    if (!chapterForm.name.trim()) return;
    setSavingChapter(true);
    try {
      const payload = {
        name: chapterForm.name.trim(),
        order_index: parseInt(chapterForm.order_index, 10) || 0
      };
      if (editingChapter) {
        await axiosClient.put(`/exercise/chapters/${editingChapter.id}`, payload);
        showNotification(`Đã cập nhật chương "${payload.name}"!`);
      } else {
        await axiosClient.post('/exercise/chapters', payload);
        showNotification(`Đã tạo chương "${payload.name}"!`);
      }
      setShowChapterModal(false);
      await fetchInitialData();
    } catch (err) {
      console.error('Lỗi lưu chương:', err);
      showNotification(err.response?.data?.detail || 'Lưu chương thất bại!', true);
    } finally {
      setSavingChapter(false);
    }
  };

  const handleDeleteChapter = async (chap) => {
    if (!window.confirm(`Xóa chương "${chap.name}"? Toàn bộ trạm bài tập và câu hỏi bên trong sẽ bị xóa.`)) return;
    try {
      await axiosClient.delete(`/exercise/chapters/${chap.id}`);
      showNotification(`Đã xóa chương "${chap.name}"!`);
      await fetchInitialData();
    } catch (err) {
      console.error('Lỗi xóa chương:', err);
      showNotification('Xóa chương thất bại!', true);
    }
  };

  // --- CRUD LESSONS & QUESTIONS ---
  const handleDeleteLesson = async (id, title) => {
    if (!window.confirm(`Xóa trạm bài tập "${title}"? Toàn bộ câu hỏi bên trong sẽ bị xóa.`)) return;
    try {
      await axiosClient.delete(`/exercise/lessons/${id}`);
      if (expandedLessonId === id) setExpandedLessonId(null);
      showNotification(`Đã xóa trạm bài tập "${title}"!`);
      await fetchInitialData();
    } catch (err) {
      console.error('Lỗi xóa trạm bài tập:', err);
      showNotification('Xóa trạm bài tập thất bại!', true);
    }
  };

  const handleDeleteQuestion = async (id) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa câu hỏi này?')) return;
    try {
      await axiosClient.delete(`/exercise/questions/${id}`);
      showNotification('Đã xóa câu hỏi bài tập thành công!');
      setQuestions((prev) => prev.filter((q) => q.id !== id));
    } catch (err) {
      console.error('Lỗi xóa câu hỏi:', err);
      showNotification('Xóa câu hỏi thất bại!', true);
    }
  };

  // --- LỌC TRẠM THEO CHƯƠNG & TỪ KHÓA ---
  const filteredLessons = lessons.filter((les) => {
    if (selectedChapterId && String(les.chapter_id) !== String(selectedChapterId)) return false;
    if (searchKey.trim()) {
      const lowerKey = searchKey.trim().toLowerCase();
      const matchLessonTitle = (les.title || '').toLowerCase().includes(lowerKey);
      const matchQuestion = questions.some(
        (q) =>
          q.lesson_id === les.id &&
          ((q.english_sentence || '').toLowerCase().includes(lowerKey) ||
            (q.vietnamese_sentence || '').toLowerCase().includes(lowerKey))
      );
      return matchLessonTitle || matchQuestion;
    }
    return true;
  });

  // Reset trang khi lọc, tìm kiếm, đổi tab hoặc đổi pageSize
  useEffect(() => {
    setStationPage(1);
    setExpandedLessonId(null);
  }, [selectedChapterId, searchKey, stationPageSize]);

  useEffect(() => {
    setChapterPage(1);
  }, [chapterPageSize]);

  useEffect(() => {
    setStationPage(1);
    setChapterPage(1);
    setExpandedLessonId(null);
  }, [activeTab]);

  // Tự lùi trang nếu xóa mục cuối ở trang cuối
  useEffect(() => {
    const totalStationPages = Math.max(1, Math.ceil(filteredLessons.length / stationPageSize));
    if (stationPage > totalStationPages) {
      setStationPage(totalStationPages);
    }
  }, [filteredLessons.length, stationPageSize, stationPage]);

  useEffect(() => {
    const totalChapterPages = Math.max(1, Math.ceil(chapters.length / chapterPageSize));
    if (chapterPage > totalChapterPages) {
      setChapterPage(totalChapterPages);
    }
  }, [chapters.length, chapterPageSize, chapterPage]);

  const paginatedLessons = filteredLessons.slice(
    (stationPage - 1) * stationPageSize,
    stationPage * stationPageSize
  );

  const paginatedChapters = chapters.slice(
    (chapterPage - 1) * chapterPageSize,
    chapterPage * chapterPageSize
  );

  const handleStationPageChange = (newPage) => {
    setStationPage(newPage);
    setExpandedLessonId(null);
  };

  const getQuestionBadge = (type) => {
    if (type === 'chat' || type === 'scramble_order' || type === 'sap_xep_cau') {
      return { text: 'Ghép câu (Chat)', bg: 'bg-blue-50 text-blue-700 border-blue-200' };
    }
    if (type === 'fill_in' || type === 'fill') {
      return { text: 'Điền từ (Fill)', bg: 'bg-amber-50 text-amber-700 border-amber-200' };
    }
    return { text: 'Trắc nghiệm (MCQ)', bg: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
  };

  const renderPayloadPreview = (q) => {
    const p = q.payload || {};
    if (q.question_type === 'chat' || q.question_type === 'scramble_order' || q.question_type === 'sap_xep_cau') {
      const frags = Array.isArray(p.fragments) ? p.fragments : [];
      if (frags.length === 0) return <span className="text-rose-500 text-xs italic">Thiếu mảnh ghép</span>;
      return (
        <div className="flex flex-wrap gap-1">
          {frags.map((f, i) => (
            <span key={i} className="px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-100 rounded text-xs font-mono">
              {f}
            </span>
          ))}
        </div>
      );
    }

    if (q.question_type === 'fill_in' || q.question_type === 'fill') {
      const target = p.target || p.correct || '';
      return target ? (
        <span className="px-2.5 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 rounded-md text-xs font-bold">
          Từ điền: {target}
        </span>
      ) : (
        <span className="text-rose-500 text-xs italic">Thiếu từ cần điền</span>
      );
    }

    const ans = p.correct_answer || p.correct || '';
    const optCount = Array.isArray(p.options) ? p.options.length : 0;
    return (
      <div className="text-xs space-y-0.5">
        <div className="font-bold text-emerald-700">
          Đáp án: {ans || <span className="text-rose-500 italic">Chưa chọn</span>}
        </div>
        <div className="text-slate-400">{optCount} lựa chọn</div>
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in font-sans pb-10">

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-100 gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Quản lý Bài tập & Minigames</h2>
            <p className="text-sm text-slate-500 mt-1">
              Hợp nhất quản lý Chương lộ trình, Trạm bài tập và Câu hỏi Minigames
            </p>
          </div>
        </div>

        <div className="flex gap-3">
          {activeTab === 'stations' ? (
            <>
              <button
                onClick={() => setShowImportModal(true)}
                className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 text-white text-sm font-semibold rounded-xl hover:bg-emerald-700 transition cursor-pointer shadow-sm"
              >
                <FileSpreadsheet className="w-4 h-4" /> Import Excel
              </button>
              <button
                onClick={() => { setSelectedLesson(null); setShowLessonModal(true); }}
                className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition cursor-pointer shadow-sm"
              >
                <Plus className="w-4 h-4" /> Tạo Trạm Bài Tập Mới
              </button>
            </>
          ) : (
            <button
              onClick={openAddChapter}
              className="flex items-center gap-2 px-5 py-2.5 bg-purple-600 text-white text-sm font-semibold rounded-xl hover:bg-purple-700 transition cursor-pointer shadow-sm"
            >
              <Plus className="w-4 h-4" /> Tạo Chương Mới
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('stations')}
          className={`pb-3 px-6 text-sm font-bold border-b-2 transition cursor-pointer flex items-center gap-2 ${
            activeTab === 'stations' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          Trạm Lộ Trình & Câu Hỏi ({lessons.length} trạm • {questions.length} câu)
        </button>
        <button
          onClick={() => setActiveTab('chapters')}
          className={`pb-3 px-6 text-sm font-bold border-b-2 transition cursor-pointer flex items-center gap-2 ${
            activeTab === 'chapters' ? 'border-purple-600 text-purple-600' : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <FolderKanban className="w-4 h-4" /> Chương Lộ Trình ({chapters.length})
        </button>
      </div>

      {/* Thông báo */}
      {message && (
        <div className="p-4 bg-emerald-50 text-emerald-700 font-medium rounded-xl border border-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" /> {message}
        </div>
      )}
      {error && (
        <div className="p-4 bg-rose-50 text-rose-700 font-medium rounded-xl border border-rose-200 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" /> {error}
        </div>
      )}

      {/* ================= TAB 1: TRẠM LỘ TRÌNH & CÂU HỎI (ACCORDION) ================= */}
      {activeTab === 'stations' && (
        <div className="space-y-6">
          {/* Thanh lọc & tìm kiếm */}
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row gap-4 items-center">
            <select
              value={selectedChapterId}
              onChange={(e) => setSelectedChapterId(e.target.value)}
              className="w-full md:w-72 px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-400 cursor-pointer outline-none"
            >
              <option value="">-- Tất cả Chương lộ trình --</option>
              {chapters.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>

            <div className="flex-1 w-full relative">
              <input
                type="text"
                placeholder="Tìm theo tên trạm hoặc nội dung câu hỏi tiếng Anh / tiếng Việt..."
                value={searchKey}
                onChange={(e) => setSearchKey(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-indigo-400 outline-none transition-all"
              />
              <Search className="absolute left-3.5 top-2.5 text-slate-400 w-4 h-4" />
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center text-slate-400 font-medium animate-pulse">Đang tải dữ liệu...</div>
          ) : filteredLessons.length === 0 ? (
            <div className="p-12 text-center text-slate-400 bg-white rounded-2xl border border-slate-100 flex flex-col items-center gap-3">
              <Search className="w-8 h-8 text-slate-300" />
              Không tìm thấy trạm bài tập nào phù hợp.
            </div>
          ) : (
            <>
              <div className="space-y-4">
                {paginatedLessons.map((les) => {
                  const isExpanded = expandedLessonId === les.id;
                  const isVocab = les.lesson_type === 'tu_vung';
                  const stationQuestions = questions.filter((q) => q.lesson_id === les.id);
                  const chapName = chapters.find((c) => c.id === les.chapter_id)?.name || `Chương #${les.chapter_id}`;

                  return (
                    <div key={les.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden transition-all">

                      {/* Header Accordion Trạm */}
                      <div
                        onClick={() => setExpandedLessonId((prev) => (prev === les.id ? null : les.id))}
                        className={`px-6 py-4 flex items-center justify-between cursor-pointer transition-colors ${
                          isExpanded ? 'bg-indigo-50/50 border-b border-indigo-100' : 'hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-4 flex-1 min-w-0">
                          <ChevronDown
                            className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-300 ${
                              isExpanded ? 'rotate-180 text-indigo-600' : ''
                            }`}
                          />

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-0.5 bg-slate-100 text-slate-500 font-mono text-xs font-bold rounded">
                                Thứ tự #{les.order_index}
                              </span>
                              <h3 className="font-bold text-slate-800 text-base truncate">{les.title}</h3>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 mt-1.5">
                              <span className="flex items-center gap-1.5 px-2.5 py-1 bg-purple-50 text-purple-700 rounded-md text-xs font-semibold">
                                <Layers className="w-3.5 h-3.5" />
                                {chapName}
                              </span>

                              <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wide ${
                                isVocab ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-700'
                              }`}>
                                {isVocab ? <HelpCircle className="w-3 h-3" /> : <MessageSquare className="w-3 h-3" />}
                                {isVocab ? 'Quiz Từ Vựng' : 'Chat Ngữ Pháp'}
                              </span>

                              <span className={`text-xs font-semibold ml-1 ${
                                stationQuestions.length === 0 ? 'text-amber-600' : 'text-slate-500'
                              }`}>
                                • {stationQuestions.length === 0 ? 'Chưa có câu hỏi' : `${stationQuestions.length} câu hỏi`}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Thao tác Trạm */}
                        <div className="flex gap-1 ml-4 shrink-0" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => { setSelectedLesson(les); setShowLessonModal(true); }}
                            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition cursor-pointer"
                            title="Sửa trạm bài tập"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteLesson(les.id, les.title)}
                            className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                            title="Xóa trạm bài tập"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Nội dung Accordion: Danh sách Câu hỏi thuộc Trạm */}
                      {isExpanded && (
                        <div className="p-6 bg-slate-50/50 animate-fade-in border-t border-slate-100">
                          <div className="flex justify-between items-center mb-4">
                            <h4 className="font-semibold text-slate-700 flex items-center gap-2 text-sm">
                              {isVocab ? (
                                <HelpCircle className="w-4 h-4 text-amber-600" />
                              ) : (
                                <MessageSquare className="w-4 h-4 text-blue-600" />
                              )}
                              Danh sách Câu hỏi của trạm ({stationQuestions.length})
                            </h4>
                            <button
                              onClick={() => {
                                setDefaultLessonForQuestion(String(les.id));
                                setShowAddQuestionModal(true);
                              }}
                              className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm transition cursor-pointer"
                            >
                              <Plus className="w-4 h-4" /> Thêm Câu Hỏi
                            </button>
                          </div>

                          <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-sm overflow-x-auto">
                            <table className="w-full text-left text-sm">
                              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs uppercase tracking-wider">
                                <tr>
                                  <th className="px-4 py-3 font-semibold w-[70px]">ID</th>
                                  <th className="px-4 py-3 font-semibold w-[150px]">Loại Game</th>
                                  <th className="px-4 py-3 font-semibold">Câu Tiếng Anh & Nghĩa Tiếng Việt</th>
                                  <th className="px-4 py-3 font-semibold w-[26%]">Đáp án / Dữ liệu Game</th>
                                  <th className="px-4 py-3 font-semibold text-right w-[110px]">Thao tác</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                {stationQuestions.length === 0 ? (
                                  <tr>
                                    <td colSpan="5" className="p-8 text-center text-slate-400">
                                      Trạm này chưa có câu hỏi nào. Bấm "Thêm Câu Hỏi" để tạo mới.
                                    </td>
                                  </tr>
                                ) : (
                                  stationQuestions.map((q) => {
                                    const badge = getQuestionBadge(q.question_type);
                                    return (
                                      <tr key={q.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-4 py-3 font-mono text-xs text-slate-400">#{q.id}</td>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${badge.bg}`}>
                                            {badge.text}
                                          </span>
                                        </td>
                                        <td className="px-4 py-3">
                                          <div className="font-bold text-slate-800">{q.english_sentence}</div>
                                          <div className="text-xs text-slate-500 mt-0.5">{q.vietnamese_sentence}</div>
                                        </td>
                                        <td className="px-4 py-3">
                                          {renderPayloadPreview(q)}
                                        </td>
                                        <td className="px-4 py-3 text-right whitespace-nowrap">
                                          <button
                                            onClick={() => { setSelectedQuestion(q); setShowEditQuestionModal(true); }}
                                            className="text-blue-600 hover:text-blue-800 mr-3 cursor-pointer font-medium"
                                          >
                                            Sửa
                                          </button>
                                          <button
                                            onClick={() => handleDeleteQuestion(q.id)}
                                            className="text-rose-500 hover:text-rose-700 cursor-pointer font-medium"
                                          >
                                            Xóa
                                          </button>
                                        </td>
                                      </tr>
                                    );
                                  })
                                )}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <Pagination
                currentPage={stationPage}
                totalItems={filteredLessons.length}
                pageSize={stationPageSize}
                onPageChange={handleStationPageChange}
                onPageSizeChange={setStationPageSize}
                itemLabel="trạm bài tập"
              />
            </>
          )}
        </div>
      )}

      {/* ================= TAB 2: CHƯƠNG LỘ TRÌNH ================= */}
      {activeTab === 'chapters' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            {chapters.length === 0 ? (
              <div className="p-12 text-center text-slate-400">Chưa có chương lộ trình nào.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 text-xs uppercase tracking-wider font-semibold">
                      <th className="px-6 py-4">Thứ tự</th>
                      <th className="px-6 py-4">Tên Chương</th>
                      <th className="px-6 py-4">Số trạm bài tập</th>
                      <th className="px-6 py-4 text-center">Thao Tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {paginatedChapters.map((chap) => {
                      const lesCount = lessons.filter((l) => l.chapter_id === chap.id).length;
                      return (
                        <tr key={chap.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="px-6 py-4 font-mono text-xs font-bold text-slate-500">#{chap.order_index}</td>
                          <td className="px-6 py-4 font-bold text-slate-800">{chap.name}</td>
                          <td className="px-6 py-4">
                            <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-semibold">
                              {lesCount} trạm
                            </span>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                onClick={() => openEditChapter(chap)}
                                className="p-2 text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition cursor-pointer"
                                title="Sửa chương"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteChapter(chap)}
                                className="p-2 text-rose-600 bg-rose-50 rounded-lg hover:bg-rose-100 transition cursor-pointer"
                                title="Xóa chương"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <Pagination
            currentPage={chapterPage}
            totalItems={chapters.length}
            pageSize={chapterPageSize}
            onPageChange={setChapterPage}
            onPageSizeChange={setChapterPageSize}
            itemLabel="chương"
          />
        </div>
      )}

      {/* ================= MODALS ================= */}
      {showAddQuestionModal && (
        <AddQuestionModal
          lessons={lessons}
          defaultLessonId={defaultLessonForQuestion}
          onClose={() => setShowAddQuestionModal(false)}
          onSuccess={(msg) => { setShowAddQuestionModal(false); showNotification(msg); fetchInitialData(); }}
          onError={(msg) => showNotification(msg, true)}
        />
      )}

      {showEditQuestionModal && selectedQuestion && (
        <EditQuestionModal
          questionItem={selectedQuestion}
          lessons={lessons}
          onClose={() => setShowEditQuestionModal(false)}
          onSuccess={(msg) => { setShowEditQuestionModal(false); showNotification(msg); fetchInitialData(); }}
          onError={(msg) => showNotification(msg, true)}
        />
      )}

      {showLessonModal && (
        <AddExerciseLessonModal
          chapters={chapters}
          lessons={lessons}
          lessonItem={selectedLesson}
          defaultChapterId={selectedChapterId}
          onClose={() => { setShowLessonModal(false); setSelectedLesson(null); }}
          onSuccess={(msg) => { setShowLessonModal(false); setSelectedLesson(null); showNotification(msg); fetchInitialData(); }}
          onError={(msg) => showNotification(msg, true)}
        />
      )}

      {showImportModal && (
        <ImportExerciseModal
          onClose={() => setShowImportModal(false)}
          onSuccess={(msg) => {
            setShowImportModal(false);
            showNotification(msg);
            fetchInitialData();
          }}
        />
      )}

      {showChapterModal && (
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-50"
          onClick={() => setShowChapterModal(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-800">
                {editingChapter ? 'Sửa Chương Lộ Trình' : 'Tạo Chương Lộ Trình Mới'}
              </h3>
              <button onClick={() => setShowChapterModal(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveChapter} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                  Tên chương *
                </label>
                <input
                  type="text"
                  required
                  placeholder="VD: CHƯƠNG 4: GIAO TIẾP NÂNG CAO"
                  value={chapterForm.name}
                  onChange={(e) => setChapterForm({ ...chapterForm, name: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-purple-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                  Thứ tự hiển thị *
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={chapterForm.order_index}
                  onChange={(e) => setChapterForm({ ...chapterForm, order_index: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-purple-500 outline-none"
                />
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowChapterModal(false)}
                  className="px-5 py-2.5 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition cursor-pointer"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={savingChapter}
                  className="px-6 py-2.5 text-sm font-semibold text-white bg-purple-600 rounded-xl hover:bg-purple-700 transition cursor-pointer disabled:opacity-50"
                >
                  {savingChapter ? 'Đang lưu...' : (editingChapter ? 'Lưu Thay Đổi' : 'Tạo Chương')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}