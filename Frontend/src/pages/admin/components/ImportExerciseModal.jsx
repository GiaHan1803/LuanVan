import React, { useState } from 'react';
import axiosClient from '../../../api/axiosClient';
import { FileSpreadsheet, Download, X } from 'lucide-react';

export default function ImportExerciseModal({ onClose, onSuccess }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [errorList, setErrorList] = useState([]);

  const handleDownloadTemplate = async () => {
    setDownloading(true);
    setErrorMessage('');
    try {
      const response = await axiosClient.get('/exercise/import/template', {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'mau_import_bai_tap_exercise.xlsx');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Lỗi tải file mẫu Exercise:', err);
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
      const res = await axiosClient.post('/exercise/import/bai-tap', formData);
      const summary = res.data?.summary || {};
      const detailText = `Thêm ${summary.stations_created || 0} trạm mới (gộp ${summary.stations_merged || 0} trạm cũ), thêm ${summary.questions_created || 0} câu hỏi mới (bỏ qua ${summary.questions_skipped || 0} câu trùng).`;
      onSuccess(`${res.data?.message || 'Import thành công!'} ${detailText}`);
    } catch (err) {
      console.error('Lỗi import Excel Exercise:', err);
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
            <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
            Import Bài Tập & Minigames Từ Excel
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleImport} className="p-6 space-y-5">
          {/* Khu vực tải file mẫu */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between gap-3">
            <div className="text-xs text-slate-600 space-y-1">
              <p className="font-bold text-slate-700">File mẫu 1 Sheet chuẩn (Trắc nghiệm & Sắp xếp câu)</p>
              <p>Tự động gộp trạm trùng tên và bỏ qua các câu hỏi đã tồn tại.</p>
            </div>
            <button
              type="button"
              onClick={handleDownloadTemplate}
              disabled={downloading}
              className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-300 text-slate-700 text-xs font-bold rounded-lg hover:bg-slate-100 transition cursor-pointer disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" />
              {downloading ? 'Đang tải...' : 'Tải File Mẫu'}
            </button>
          </div>

          {/* Chọn file Excel */}
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
              Chọn file Excel (.xlsx) *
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

          {/* Hiển thị lỗi chi tiết từng dòng nếu có */}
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

          {/* Nút thao tác */}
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
              className="px-6 py-2.5 text-sm font-semibold text-white bg-emerald-600 rounded-xl hover:bg-emerald-700 shadow-sm transition cursor-pointer disabled:opacity-50"
            >
              {uploading ? 'Đang Import...' : 'Tiến Hành Import'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}