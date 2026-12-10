import React, { useEffect, useRef, useState } from 'react';
import axiosClient from '../../api/axiosClient';
import {
  BookOpen, Tags, Search, Plus, Edit2, Trash2,
  ChevronDown, ChevronRight, Layers, Type, FileText,
  HelpCircle, AlertCircle, CheckCircle2, FileSpreadsheet
} from 'lucide-react';

import AddFormulaModal from './components/AddFormulaModal';
import FormulaQuestionsDrawer from './components/FormulaQuestionsDrawer';

import AddTopicModal from './components/AddTopicModal';
import EditTopicModal from './components/EditTopicModal';

import AddLessonModal from './components/AddLessonModal';
import EditLessonModal from './components/EditLessonModal';

import AddVocabModal from './components/AddVocabModal';
import EditVocabModal from './components/EditVocabModal';

import ImportLearningModal from './components/ImportLearningModal';
import Pagination from './components/Pagination';

export default function LessonContentManagement() {
  const [activeTab, setActiveTab] = useState('lessons');

  const [topics, setTopics] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [vocabularies, setVocabularies] = useState([]);
  const [formulas, setFormulas] = useState([]);
  const [questionCounts, setQuestionCounts] = useState({}); // { [formulaId]: number }

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const notifyTimerRef = useRef(null);

  // States - Tìm kiếm & Accordion
  const [expandedLessonId, setExpandedLessonId] = useState(null);
  const [selectedTopicId, setSelectedTopicId] = useState('');
  const [searchKey, setSearchKey] = useState('');

  // States - Phân trang
  const [lessonPage, setLessonPage] = useState(1);
  const [lessonPageSize, setLessonPageSize] = useState(5);
  const [topicPage, setTopicPage] = useState(1);
  const [topicPageSize, setTopicPageSize] = useState(5);

  // States - Modal Chủ Đề
  const [showAddTopicModal, setShowAddTopicModal] = useState(false);
  const [showEditTopicModal, setShowEditTopicModal] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState(null);

  // States - Modal Bài Học
  const [showAddLessonModal, setShowAddLessonModal] = useState(false);
  const [showEditLessonModal, setShowEditLessonModal] = useState(false);
  const [selectedLesson, setSelectedLesson] = useState(null);

  // States - Modal Từ Vựng
  const [showAddVocabModal, setShowAddVocabModal] = useState(false);
  const [showEditVocabModal, setShowEditVocabModal] = useState(false);
  const [selectedVocab, setSelectedVocab] = useState(null);

  // States - Modal Công Thức & Drawer Câu Hỏi
  const [showFormulaModal, setShowFormulaModal] = useState(false);
  const [selectedFormula, setSelectedFormula] = useState(null);
  const [defaultLessonForFormula, setDefaultLessonForFormula] = useState('');
  const [activeFormulaDrawer, setActiveFormulaDrawer] = useState(null);

  // State - Modal Import Excel
  const [showImportModal, setShowImportModal] = useState(false);

  const showNotification = (msg, isErr = false) => {
    if (notifyTimerRef.current) {
      clearTimeout(notifyTimerRef.current);
    }
    if (isErr) {
      setMessage('');
      setError(msg);
      notifyTimerRef.current = setTimeout(() => setError(''), 4000);
    } else {
      setError('');
      setMessage(msg);
      notifyTimerRef.current = setTimeout(() => setMessage(''), 4000);
    }
  };

  useEffect(() => {
    fetchInitialData();
    return () => {
      if (notifyTimerRef.current) clearTimeout(notifyTimerRef.current);
    };
  }, []);

  // Lazy-load số lượng câu hỏi cho các công thức của bài học đang mở
  useEffect(() => {
    if (!expandedLessonId) return;
    const lessonFormulas = formulas.filter((f) => f.id_baihoc === expandedLessonId);
    if (lessonFormulas.length === 0) return;

    const loadCounts = async () => {
      const updates = {};
      await Promise.all(
        lessonFormulas.map(async (f) => {
          try {
            const res = await axiosClient.get(`/learning/cauhoi/congthuc/${f.id}`);
            updates[f.id] = Array.isArray(res.data) ? res.data.length : 0;
          } catch {
            updates[f.id] = 0;
          }
        })
      );
      setQuestionCounts((prev) => ({ ...prev, ...updates }));
    };

    loadCounts();
  }, [expandedLessonId, formulas]);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const [topicsRes, lessonsRes] = await Promise.all([
        axiosClient.get('/learning/chude').catch(() => ({ data: [] })),
        axiosClient.get('/learning/baihoc').catch(() => ({ data: [] }))
      ]);
      setTopics(topicsRes.data || []);
      setLessons(lessonsRes.data || []);

      const [vocabRes, formulaRes] = await Promise.all([
        axiosClient.get('/learning/tuvung').catch(() => ({ data: [] })),
        axiosClient.get('/learning/congthuc').catch(() => ({ data: [] }))
      ]);
      setVocabularies(vocabRes.data || []);
      setFormulas(formulaRes.data || []);
    } catch (err) {
      console.error('Lỗi khi tải dữ liệu:', err);
      showNotification('Không thể tải dữ liệu học tập. Vui lòng kiểm tra kết nối backend!', true);
    } finally {
      setLoading(false);
    }
  };

  // --- LOGIC XÓA DỮ LIỆU ---
  const handleDeleteTopic = async (id, name) => {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa chủ đề "${name}"? Tất cả bài học bên trong cũng sẽ bị xóa.`)) return;
    try {
      await axiosClient.delete(`/learning/chude/${id}`);
      showNotification(`Đã xóa chủ đề "${name}" thành công!`);
      fetchInitialData();
    } catch (err) {
      console.error('Lỗi xóa chủ đề:', err);
      showNotification('Xóa chủ đề thất bại!', true);
    }
  };

  const handleDeleteLesson = async (id, title) => {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa bài học "${title}"?`)) return;
    try {
      await axiosClient.delete(`/learning/baihoc/${id}`);
      if (expandedLessonId === id) setExpandedLessonId(null);
      showNotification(`Đã xóa bài học "${title}" thành công!`);
      fetchInitialData();
    } catch (err) {
      console.error('Lỗi xóa bài học:', err);
      showNotification('Xóa bài học thất bại!', true);
    }
  };

  const handleDeleteVocab = async (id, word) => {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa từ vựng "${word}"?`)) return;
    try {
      await axiosClient.delete(`/learning/tuvung/${id}`);
      showNotification(`Đã xóa từ vựng "${word}" thành công!`);
      fetchInitialData();
    } catch (err) {
      console.error('Lỗi xóa từ vựng:', err);
      showNotification('Xóa từ vựng thất bại!', true);
    }
  };

  const handleDeleteFormula = async (id, title) => {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa công thức "${title}"? Toàn bộ câu hỏi thuộc công thức này sẽ bị xóa theo.`)) return;
    try {
      await axiosClient.delete(`/learning/congthuc/${id}`);
      showNotification(`Đã xóa công thức "${title}" thành công!`);
      fetchInitialData();
    } catch (err) {
      console.error('Lỗi xóa công thức:', err);
      showNotification('Xóa công thức thất bại!', true);
    }
  };

  // --- LOGIC LỌC TÌM KIẾM ---
  const filteredLessons = lessons.filter((les) => {
    if (selectedTopicId && String(les.id_chude) !== String(selectedTopicId)) return false;
    if (searchKey) {
      const lowerKey = searchKey.toLowerCase();
      const matchLessonTitle = les.tieu_de.toLowerCase().includes(lowerKey);
      const matchVocab = vocabularies.some(
        (v) =>
          v.id_baihoc === les.id &&
          (v.tiengAnh.toLowerCase().includes(lowerKey) || v.tiengViet.toLowerCase().includes(lowerKey))
      );
      const matchFormula = formulas.some(
        (f) =>
          f.id_baihoc === les.id &&
          (f.tieu_de.toLowerCase().includes(lowerKey) || (f.noi_dung && f.noi_dung.toLowerCase().includes(lowerKey)))
      );
      return matchLessonTitle || matchVocab || matchFormula;
    }
    return true;
  });

  // Reset trang khi lọc, tìm kiếm, đổi tab hoặc đổi pageSize
  useEffect(() => {
    setLessonPage(1);
    setExpandedLessonId(null);
  }, [selectedTopicId, searchKey, lessonPageSize]);

  useEffect(() => {
    setTopicPage(1);
  }, [topicPageSize]);

  useEffect(() => {
    setLessonPage(1);
    setTopicPage(1);
    setExpandedLessonId(null);
  }, [activeTab]);

  // Tự lùi trang nếu xóa mục cuối ở trang cuối
  useEffect(() => {
    const totalLessonPages = Math.max(1, Math.ceil(filteredLessons.length / lessonPageSize));
    if (lessonPage > totalLessonPages) {
      setLessonPage(totalLessonPages);
    }
  }, [filteredLessons.length, lessonPageSize, lessonPage]);

  useEffect(() => {
    const totalTopicPages = Math.max(1, Math.ceil(topics.length / topicPageSize));
    if (topicPage > totalTopicPages) {
      setTopicPage(totalTopicPages);
    }
  }, [topics.length, topicPageSize, topicPage]);

  const paginatedLessons = filteredLessons.slice(
    (lessonPage - 1) * lessonPageSize,
    lessonPage * lessonPageSize
  );

  const paginatedTopics = topics.slice(
    (topicPage - 1) * topicPageSize,
    topicPage * topicPageSize
  );

  const handleLessonPageChange = (newPage) => {
    setLessonPage(newPage);
    setExpandedLessonId(null);
  };

  return (
    <div className="space-y-6 animate-fade-in font-sans pb-10">

      {/* Header */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Quản lý Nội dung Học tập</h2>
            <p className="text-sm text-slate-500 mt-1">Hợp nhất quản lý Chủ đề, Bài học, Từ vựng, Công thức và Câu hỏi</p>
          </div>
        </div>

        {activeTab === 'lessons' ? (
          <div className="flex items-center gap-3">
            <button
              className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 text-white text-sm font-semibold rounded-xl hover:bg-emerald-700 transition shadow-sm cursor-pointer"
              onClick={() => setShowImportModal(true)}
            >
              <FileSpreadsheet className="w-4 h-4" /> Import Excel
            </button>
            <button
              className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition shadow-sm cursor-pointer"
              onClick={() => setShowAddLessonModal(true)}
            >
              <Plus className="w-4 h-4" /> Thêm Bài Học Mới
            </button>
          </div>
        ) : (
          <button
            className="flex items-center gap-2 px-5 py-2.5 bg-purple-600 text-white text-sm font-semibold rounded-xl hover:bg-purple-700 transition shadow-sm cursor-pointer"
            onClick={() => setShowAddTopicModal(true)}
          >
            <Plus className="w-4 h-4" /> Thêm Chủ Đề Mới
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('lessons')}
          className={`pb-3 px-6 text-sm font-bold border-b-2 transition flex items-center gap-2 cursor-pointer ${
            activeTab === 'lessons' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <BookOpen className="w-4 h-4" /> Quản lý Bài Học & Nội dung
        </button>
        <button
          onClick={() => setActiveTab('topics')}
          className={`pb-3 px-6 text-sm font-bold border-b-2 transition flex items-center gap-2 cursor-pointer ${
            activeTab === 'topics' ? 'border-purple-600 text-purple-600' : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Tags className="w-4 h-4" /> Quản lý Chủ Đề ({topics.length})
        </button>
      </div>

      {/* Thông báo Banner */}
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

      {/* ================= TAB 1: BÀI HỌC VÀ NỘI DUNG ================= */}
      {activeTab === 'lessons' && (
        <div className="space-y-6">
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row gap-4 items-center">
            <select
              value={selectedTopicId}
              onChange={(e) => setSelectedTopicId(e.target.value)}
              className="w-full md:w-64 px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-400 cursor-pointer outline-none"
            >
              <option value="">-- Tất cả Chủ đề --</option>
              {topics.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>

            <div className="flex-1 w-full relative">
              <input
                type="text"
                placeholder="Tìm theo tên bài học, từ vựng, hoặc công thức..."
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
              Không tìm thấy kết quả phù hợp.
            </div>
          ) : (
            <>
              <div className="space-y-4">
                {paginatedLessons.map((les) => {
                  const isExpanded = expandedLessonId === les.id;
                  const isVocab = les.loai_bai_hoc === 'tu_vung' || les.loai_bai_hoc === 'giao_tiep';

                  const lessonVocabs = vocabularies.filter((v) => v.id_baihoc === les.id);
                  const lessonFormulas = formulas.filter((f) => f.id_baihoc === les.id);
                  const topicName = topics.find((t) => t.id === les.id_chude)?.name || 'Chưa rõ';

                  return (
                    <div key={les.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden transition-all">

                      {/* Header Accordion */}
                      <div
                        onClick={() => setExpandedLessonId((prev) => (prev === les.id ? null : les.id))}
                        className={`px-6 py-4 flex items-center justify-between cursor-pointer transition-colors ${
                          isExpanded ? 'bg-indigo-50/50 border-b border-indigo-100' : 'hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-4 flex-1">
                          <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform duration-300 ${isExpanded ? 'rotate-180 text-indigo-600' : ''}`} />

                          <div className="flex-1">
                            <h3 className="font-bold text-slate-800 text-base">{les.tieu_de}</h3>
                            <div className="flex flex-wrap items-center gap-2 mt-1.5">
                              <span className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 text-slate-600 rounded-md text-xs font-semibold">
                                <Layers className="w-3.5 h-3.5" />
                                {topicName}
                              </span>

                              <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wide ${
                                isVocab ? 'bg-pink-100 text-pink-700' : 'bg-blue-100 text-blue-700'
                              }`}>
                                {isVocab ? <Type className="w-3 h-3" /> : <FileText className="w-3 h-3" />}
                                {isVocab ? 'Từ vựng' : 'Ngữ pháp'}
                              </span>

                              <span className="text-xs font-medium text-slate-500 ml-1">
                                • {isVocab ? `${lessonVocabs.length} từ vựng` : `${lessonFormulas.length} công thức`}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Thao tác bài học */}
                        <div className="flex gap-1 ml-4" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => { setSelectedLesson(les); setShowEditLessonModal(true); }}
                            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition cursor-pointer"
                            title="Sửa bài học"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteLesson(les.id, les.tieu_de)}
                            className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                            title="Xóa bài học"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Nội dung Accordion */}
                      {isExpanded && (
                        <div className="p-6 bg-slate-50/50 animate-fade-in border-t border-slate-100">
                          <div className="flex justify-between items-center mb-4">
                            <h4 className="font-semibold text-slate-700 flex items-center gap-2">
                              {isVocab ? <Type className="w-4 h-4 text-pink-600" /> : <FileText className="w-4 h-4 text-blue-600" />}
                              {isVocab ? 'Danh sách Từ vựng' : 'Danh sách Công thức'}
                            </h4>
                            <button
                              onClick={() => {
                                if (isVocab) {
                                  setShowAddVocabModal(true);
                                } else {
                                  setSelectedFormula(null);
                                  setDefaultLessonForFormula(les.id);
                                  setShowFormulaModal(true);
                                }
                              }}
                              className={`flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg text-white shadow-sm transition cursor-pointer ${
                                isVocab ? 'bg-pink-500 hover:bg-pink-600' : 'bg-blue-500 hover:bg-blue-600'
                              }`}
                            >
                              <Plus className="w-4 h-4" /> {isVocab ? 'Thêm Từ Mới' : 'Thêm Công Thức'}
                            </button>
                          </div>

                          <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-sm overflow-x-auto">
                            {isVocab ? (
                              <table className="w-full text-left text-sm">
                                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                                  <tr>
                                    <th className="px-4 py-3 font-semibold">Tiếng Anh</th>
                                    <th className="px-4 py-3 font-semibold">Phiên âm</th>
                                    <th className="px-4 py-3 font-semibold">Tiếng Việt</th>
                                    <th className="px-4 py-3 font-semibold text-right">Thao tác</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                  {lessonVocabs.length === 0 && (
                                    <tr><td colSpan="4" className="p-8 text-center text-slate-400">Chưa có từ vựng nào.</td></tr>
                                  )}
                                  {lessonVocabs.map((v) => (
                                    <tr key={v.id} className="hover:bg-slate-50 transition-colors">
                                      <td className="px-4 py-3 font-bold text-slate-800">{v.tiengAnh}</td>
                                      <td className="px-4 py-3 text-pink-600 font-mono text-xs">{v.phienAm}</td>
                                      <td className="px-4 py-3 text-slate-600">{v.tiengViet}</td>
                                      <td className="px-4 py-3 text-right whitespace-nowrap">
                                        <button onClick={() => { setSelectedVocab(v); setShowEditVocabModal(true); }} className="text-blue-600 hover:text-blue-800 mr-3 cursor-pointer font-medium">Sửa</button>
                                        <button onClick={() => handleDeleteVocab(v.id, v.tiengAnh)} className="text-rose-500 hover:text-rose-700 cursor-pointer font-medium">Xóa</button>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            ) : (
                              <table className="w-full text-left text-sm">
                                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                                  <tr>
                                    <th className="px-4 py-3 font-semibold w-[28%]">Tên công thức</th>
                                    <th className="px-4 py-3 font-semibold">Nội dung / Cấu trúc</th>
                                    <th className="px-4 py-3 font-semibold w-[170px]">Câu hỏi củng cố</th>
                                    <th className="px-4 py-3 font-semibold text-right w-[120px]">Thao tác</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                  {lessonFormulas.length === 0 && (
                                    <tr><td colSpan="4" className="p-8 text-center text-slate-400">Chưa có công thức nào.</td></tr>
                                  )}
                                  {lessonFormulas.map((f) => {
                                    const count = questionCounts[f.id];
                                    const isEmpty = count === 0;
                                    return (
                                      <tr key={f.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-4 py-3 font-bold text-slate-800">{f.tieu_de}</td>
                                        <td className="px-4 py-3 text-blue-600 font-mono text-xs font-semibold tracking-wide">
                                          {f.noi_dung}
                                        </td>
                                        <td className="px-4 py-3">
                                          <button
                                            onClick={() => setActiveFormulaDrawer(f)}
                                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer border ${
                                              isEmpty
                                                ? 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                                                : 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100'
                                            }`}
                                            title="Mở quản lý câu hỏi & đáp án"
                                          >
                                            {isEmpty ? (
                                              <AlertCircle className="w-3.5 h-3.5" />
                                            ) : (
                                              <HelpCircle className="w-3.5 h-3.5" />
                                            )}
                                            <span>{count === undefined ? '...' : `${count} câu hỏi`}</span>
                                            <ChevronRight className="w-3.5 h-3.5" />
                                          </button>
                                        </td>
                                        <td className="px-4 py-3 text-right whitespace-nowrap">
                                          <button
                                            onClick={() => {
                                              setSelectedFormula(f);
                                              setDefaultLessonForFormula(les.id);
                                              setShowFormulaModal(true);
                                            }}
                                            className="text-blue-600 hover:text-blue-800 mr-3 cursor-pointer font-medium"
                                          >
                                            Sửa
                                          </button>
                                          <button
                                            onClick={() => handleDeleteFormula(f.id, f.tieu_de)}
                                            className="text-rose-500 hover:text-rose-700 cursor-pointer font-medium"
                                          >
                                            Xóa
                                          </button>
                                        </td>
                                      </tr>
                                    );
                                  })}
                                </tbody>
                              </table>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <Pagination
                currentPage={lessonPage}
                totalItems={filteredLessons.length}
                pageSize={lessonPageSize}
                onPageChange={handleLessonPageChange}
                onPageSizeChange={setLessonPageSize}
                itemLabel="bài học"
              />
            </>
          )}
        </div>
      )}

      {/* ================= TAB 2: BẢNG CHỦ ĐỀ ================= */}
      {activeTab === 'topics' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            {topics.length === 0 ? (
              <div className="p-12 text-center text-slate-400 flex flex-col items-center gap-3">
                <Tags className="w-8 h-8 text-slate-300" />
                Chưa có chủ đề nào.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 text-xs uppercase tracking-wider font-semibold">
                      <th className="px-6 py-4">ID</th>
                      <th className="px-6 py-4">Tên Chủ Đề</th>
                      <th className="px-6 py-4">Số lượng bài học</th>
                      <th className="px-6 py-4 text-center">Thao Tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {paginatedTopics.map((top) => (
                      <tr key={top.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-6 py-4 font-mono text-xs text-slate-400">#{top.id}</td>
                        <td className="px-6 py-4 font-bold text-slate-800 text-base">{top.name}</td>
                        <td className="px-6 py-4">
                          <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full font-semibold text-xs inline-flex items-center gap-1.5">
                            <BookOpen className="w-3.5 h-3.5" />
                            {lessons.filter((l) => l.id_chude === top.id).length} bài học
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <div className="flex items-center justify-center space-x-2">
                            <button onClick={() => { setSelectedTopic(top); setShowEditTopicModal(true); }} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition cursor-pointer" title="Sửa">
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleDeleteTopic(top.id, top.name)} className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer" title="Xóa">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <Pagination
            currentPage={topicPage}
            totalItems={topics.length}
            pageSize={topicPageSize}
            onPageChange={setTopicPage}
            onPageSizeChange={setTopicPageSize}
            itemLabel="chủ đề"
          />
        </div>
      )}

      {/* ================= MODALS & DRAWER ================= */}
      {showAddTopicModal && (
        <AddTopicModal
          onClose={() => setShowAddTopicModal(false)}
          onSuccess={(msg) => { setShowAddTopicModal(false); showNotification(msg); fetchInitialData(); }}
          onError={(msg) => showNotification(msg, true)}
        />
      )}
      {showEditTopicModal && selectedTopic && (
        <EditTopicModal
          topicItem={selectedTopic}
          onClose={() => setShowEditTopicModal(false)}
          onSuccess={(msg) => { setShowEditTopicModal(false); showNotification(msg); fetchInitialData(); }}
          onError={(msg) => showNotification(msg, true)}
        />
      )}
      {showAddLessonModal && (
        <AddLessonModal
          topics={topics}
          onClose={() => setShowAddLessonModal(false)}
          onSuccess={(msg) => { setShowAddLessonModal(false); showNotification(msg); fetchInitialData(); }}
          onError={(msg) => showNotification(msg, true)}
        />
      )}
      {showEditLessonModal && selectedLesson && (
        <EditLessonModal
          lessonItem={selectedLesson}
          topics={topics}
          onClose={() => setShowEditLessonModal(false)}
          onSuccess={(msg) => { setShowEditLessonModal(false); showNotification(msg); fetchInitialData(); }}
          onError={(msg) => showNotification(msg, true)}
        />
      )}
      {showAddVocabModal && (
        <AddVocabModal
          lessons={lessons}
          onClose={() => setShowAddVocabModal(false)}
          onSuccess={(msg) => { setShowAddVocabModal(false); showNotification(msg); fetchInitialData(); }}
          onError={(msg) => showNotification(msg, true)}
        />
      )}
      {showEditVocabModal && selectedVocab && (
        <EditVocabModal
          vocabItem={selectedVocab}
          lessons={lessons}
          onClose={() => setShowEditVocabModal(false)}
          onSuccess={(msg) => { setShowEditVocabModal(false); showNotification(msg); fetchInitialData(); }}
          onError={(msg) => showNotification(msg, true)}
        />
      )}

      {showFormulaModal && (
        <AddFormulaModal
          lessons={lessons}
          formulaItem={selectedFormula}
          defaultLessonId={defaultLessonForFormula}
          onClose={() => { setShowFormulaModal(false); setSelectedFormula(null); }}
          onSuccess={(msg) => { setShowFormulaModal(false); setSelectedFormula(null); showNotification(msg); fetchInitialData(); }}
          onError={(msg) => showNotification(msg, true)}
        />
      )}

      {activeFormulaDrawer && (
        <FormulaQuestionsDrawer
          formula={activeFormulaDrawer}
          onClose={() => setActiveFormulaDrawer(null)}
          onCountChange={(formulaId, newCount) =>
            setQuestionCounts((prev) => ({ ...prev, [formulaId]: newCount }))
          }
        />
      )}

      {showImportModal && (
        <ImportLearningModal
          onClose={() => setShowImportModal(false)}
          onSuccess={(msg) => {
            setShowImportModal(false);
            showNotification(msg);
            fetchInitialData();
          }}
        />
      )}
    </div>
  );
}