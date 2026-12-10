import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import VocabularyDashboard from './VocabularyDashboard';
import GrammarDashboard from './GrammarDashboard';

export default function EnglishLearningApp({ initialTab = 'vocab' }) {
  const [activeTab, setActiveTab] = useState(initialTab); // 'vocab' hoặc 'grammar'
  const navigate = useNavigate();

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  return (
    <div className={`min-h-screen transition-colors duration-300 overflow-x-hidden ${activeTab === 'vocab' ? 'bg-[#fff0f3]' : 'bg-[#f8fafc]'}`}>
      
      {/* ==========================================
         GLOBAL NAVBAR (Thanh điều hướng chuyển tab)
         ========================================== */}
      <nav className="flex items-center justify-between px-6 py-4 bg-white shadow-[0_4px_15px_rgba(0,0,0,0.05)] sticky top-0 z-[1000] font-['Poppins']">
        <button
          onClick={() => navigate('/exercise/hub')}
          className="flex items-center text-gray-600 hover:text-pink-500 font-bold transition text-sm cursor-pointer"
        >
          <i className="fa-solid fa-arrow-left mr-2"></i> Quay lại Hub
        </button>

        <div className="flex justify-center gap-4">
          <button 
            onClick={() => setActiveTab('vocab')}
            className={`px-[25px] py-[8px] rounded-[30px] cursor-pointer font-bold transition-all border-2 flex items-center gap-2 text-sm ${
              activeTab === 'vocab' 
                ? 'bg-[#ff9eaa] text-white border-[#ff9eaa] shadow-[0_5px_15px_rgba(255,158,170,0.3)]' 
                : 'text-[#ff9eaa] bg-[#ffe5ec] border-transparent hover:bg-[#ff9eaa] hover:text-white'
            }`}
          >
            <i className="fa-solid fa-heart"></i> Từ Vựng
          </button>
          <button 
            onClick={() => setActiveTab('grammar')}
            className={`px-[25px] py-[8px] rounded-[30px] cursor-pointer font-bold transition-all border-2 flex items-center gap-2 text-sm ${
              activeTab === 'grammar' 
                ? 'bg-[#4f46e5] text-white border-[#4f46e5] shadow-[0_5px_15px_rgba(79,70,229,0.3)]' 
                : 'text-[#4f46e5] bg-[#e0e7ff] border-transparent hover:bg-[#4f46e5] hover:text-white'
            }`}
          >
            <i className="fa-solid fa-book"></i> Ngữ Pháp
          </button>
        </div>

        <button
          onClick={() => navigate('/')}
          className="flex items-center text-gray-500 hover:text-pink-600 font-semibold text-sm cursor-pointer"
        >
          <i className="fa-solid fa-house mr-1.5"></i> Trang chủ
        </button>
      </nav>

      {/* ==========================================
         RENDER VIEW TƯƠNG TỨNG VỚI TAB ĐANG CHỌN
         ========================================== */}
      <main>
        {activeTab === 'vocab' ? <VocabularyDashboard /> : <GrammarDashboard />}
      </main>

    </div>
  );
}