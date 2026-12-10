import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function ExerciseHubPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-sky-100 flex items-center justify-center p-6 font-sans">
      <div className="max-w-3xl w-full bg-white/90 backdrop-blur-md rounded-[35px] p-8 md:p-12 shadow-2xl border-4 border-pink-100">
        
        {/* Nút quay lại Trang chủ */}
        <button 
          onClick={() => navigate('/')}
          className="flex items-center text-pink-600 font-bold mb-6 hover:text-pink-700 transition cursor-pointer"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Quay lại Trang chủ
        </button>

        <div className="text-center mb-10">
          <span className="px-4 py-1.5 rounded-full bg-pink-100 text-pink-600 text-xs font-black uppercase tracking-wider">
            Hanne English Hub
          </span>
          <h1 className="text-3xl md:text-4xl font-black text-gray-800 mt-3">
            Hôm nay bạn muốn học gì nhỉ? ✨
          </h1>
          <p className="text-gray-500 font-semibold mt-2">Lựa chọn hình thức trải nghiệm bên dưới nhé!</p>
        </div>

        {/* 2 Khung lựa chọn */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* KHUNG 1: BÀI HỌC (LÝ THUYẾT) */}
          <div 
            onClick={() => navigate('/exercise/theory')} // Hoặc trang lý thuyết của Hân
            className="group bg-gradient-to-br from-sky-50 to-blue-50 border-3 border-blue-200 rounded-3xl p-8 cursor-pointer hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col items-center text-center"
          >
            <div className="w-20 h-20 bg-blue-500 rounded-2xl flex items-center justify-center text-4xl shadow-md shadow-blue-200 mb-5 group-hover:scale-110 transition-transform">
              📚
            </div>
            <h3 className="text-2xl font-extrabold text-blue-900 mb-2">Bài Học Lý Thuyết</h3>
            <p className="text-gray-500 text-sm font-medium leading-relaxed">
              Xem tổng hợp từ vựng, ngữ pháp và các cấu trúc câu chi tiết.
            </p>
            <span className="mt-6 inline-flex items-center font-bold text-blue-600 group-hover:translate-x-1 transition-transform">
              Vào học ngay →
            </span>
          </div>

          {/* KHUNG 2: BÀI TẬP (NHẪY VÀO TRANG BẢN ĐỒ LỘ TRÌNH) */}
          <div 
            onClick={() => navigate('/exercise/roadmap')}
            className="group bg-gradient-to-br from-pink-50 to-rose-50 border-3 border-pink-200 rounded-3xl p-8 cursor-pointer hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col items-center text-center"
          >
            <div className="w-20 h-20 bg-pink-500 rounded-2xl flex items-center justify-center text-4xl shadow-md shadow-pink-200 mb-5 group-hover:scale-110 transition-transform">
              🗺️
            </div>
            <h3 className="text-2xl font-extrabold text-pink-900 mb-2">Bản Đồ Bài Tập</h3>
            <p className="text-gray-500 text-sm font-medium leading-relaxed">
              Mở bản đồ lộ trình, chinh phục các trạm thử thách và mini-game hấp dẫn.
            </p>
            <span className="mt-6 inline-flex items-center font-bold text-pink-600 group-hover:translate-x-1 transition-transform">
              Mở bản đồ ngay →
            </span>
          </div>

        </div>

      </div>
    </div>
  );
}