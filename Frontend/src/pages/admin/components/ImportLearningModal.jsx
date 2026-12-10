import React, { useState } from 'react';
import axiosClient from '../../../api/axiosClient';

export default function ImportLearningModal({ onClose, onSuccess }) {
  const [importType, setImportType] = useState('tu-vung'); // 'tu-vung' | 'ngu-phap'
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [errorList, setErrorList] = useState([]);

  const handleDownloadTemplate = async () => {
    setDownloading(true);
    setErrorMessage('');
    try {
      const response = await axiosClient.get(`/learning/import/template/${importType}`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute(
        'download',
        importType === 'tu-vung'
          ? 'mau_import_tu_vung_learning.xlsx'
          : 'mau_import_ngu_phap_learning.xlsx'
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Lỗi tải file mẫu:', err);
      setErrorMessage('Không thể tải file mẫu. Vui lòng kiểm tra kết nối backend!');
    } finally {
      setDownloading(false);
    }
  };

  const handleImport = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setErrorMessage('Vui lòng chọn file Excel (.xlsx) trước khi import.');
      return;
    }

    setUploading(true);
    setErrorMessage('');
    setErrorList([]);

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const res = await axiosClient.post(`/learning/import/${importType}`, formData);
      const summary = res.data?.summary || {};
      const detailText =
        importType === 'tu-vung'
          ? `Thêm ${summary.lessons_created || 0} bài mới (gộp ${summary.lessons_merged || 0} bài cũ), thêm ${summary.vocabs_created || 0} từ vựng mới (bỏ qua ${summary.vocabs_skipped || 0} từ trùng).`
          : `Thêm ${summary.lessons_created || 0} bài mới (gộp ${summary.lessons_merged || 0} bài cũ), ${summary.formulas_created || 0} công thức mới, thêm ${summary.questions_created || 0} câu hỏi mới (bỏ qua ${summary.questions_skipped || 0} câu trùng).`;

      onSuccess(`${res.data?.message || 'Import thành công!'} ${detailText}`);
    } catch (err) {
      console.error('Lỗi import Excel:', err);
      const detail = err.response?.data?.detail;
      if (detail && typeof detail === 'object') {
        setErrorMessage(detail.message || 'Import thất bại do lỗi dữ liệu.');
        setErrorList(Array.isArray(detail.errors) ? detail.errors : []);
      } else {
        setErrorMessage(typeof detail === 'string' ? detail : 'Import thất bại! Vui lòng thử lại.');
      }
    } finally {
      setUploading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-50"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <span>📊</span> Import Bài Học Từ Excel
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 cursor-pointer">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleImport} className="p-6 space-y-5">
          {/* Chọn loại import */}
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
              1. Chọn loại nội dung cần Import
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setImportType('tu-vung');
                  setErrorMessage('');
                  setErrorList([]);
                }}
                className={`py-2.5 px-4 rounded-xl text-sm font-semibold border transition cursor-pointer ${
                  importType === 'tu-vung'
                    ? 'bg-pink-50 border-pink-500 text-pink-700'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                🔤 Bài học Từ vựng
              </button>
              <button
                type="button"
                onClick={() => {
                  setImportType('ngu-phap');
                  setErrorMessage('');
                  setErrorList([]);
                }}
                className={`py-2.5 px-4 rounded-xl text-sm font-semibold border transition cursor-pointer ${
                  importType === 'ngu-phap'
                    ? 'bg-blue-50 border-blue-500 text-blue-700'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                📘 Bài học Ngữ pháp
              </button>
            </div>
          </div>

          {/* Tải file mẫu */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between gap-3">
            <div className="text-xs text-slate-600">
              <p className="font-bold text-slate-700 mb-0.5">Chưa có file đúng định dạng?</p>
              <p>Tải file mẫu chuẩn (tự động gộp nếu trùng tên Chủ đề / Bài học).</p>
            </div>
            <button
              type="button"
              onClick={handleDownloadTemplate}
              disabled={downloading}
              className="shrink-0 px-3.5 py-2 bg-white border border-slate-300 text-slate-700 text-xs font-bold rounded-lg hover:bg-slate-100 transition cursor-pointer disabled:opacity-50"
            >
              {downloading ? 'Đang tải...' : '⬇ Tải File Mẫu'}
            </button>
          </div>

          {/* Chọn file upload */}
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
              2. Chọn file Excel (.xlsx) *
            </label>
            <input
              type="file"
              accept=".xlsx"
              onChange={(e) => {
                setSelectedFile(e.target.files?.[0] || null);
                setErrorMessage('');
                setErrorList([]);
              }}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer"
            />
          </div>

          {/* Hiển thị lỗi chi tiết nếu có */}
          {errorMessage && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs space-y-2">
              <p className="font-bold">✕ {errorMessage}</p>
              {errorList.length > 0 && (
                <ul className="list-disc pl-4 space-y-1 max-h-40 overflow-y-auto text-rose-600">
                  {errorList.map((errItem, idx) => (
                    <li key={idx}>{errItem}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={uploading}
              className="px-5 py-2.5 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition cursor-pointer"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              disabled={uploading || !selectedFile}
              className="px-6 py-2.5 text-sm font-semibold text-white bg-emerald-600 rounded-xl hover:bg-emerald-700 shadow-sm shadow-emerald-200 transition cursor-pointer disabled:opacity-50"
            >
              {uploading ? 'Đang Import...' : 'Tiến Hành Import'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}