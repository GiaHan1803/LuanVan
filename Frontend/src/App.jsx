import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import HomePage from './pages/user/HomePage';
import ProfilePage from './pages/user/ProfilePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import UserStatistics from './pages/admin/UserStatistics';
import LeaderboardManagement from './pages/admin/LeaderboardManagement';
import UserManagement from './pages/admin/UserManagement';
import LessonContentManagement from './pages/admin/LessonContentManagement'; // Đã thêm component mới
import ExerciseManagement from './pages/admin/ExerciseManagement';

import ExerciseHubPage from './pages/exercise/ExerciseHubPage';
import RoadmapPage from './pages/exercise/RoadmapPage';
import GrammarChatPage from './pages/exercise/GrammarChatPage';
import VocabularyQuiz from './pages/exercise/VocabularyQuiz';

import EnglishLearningApp from './pages/learning/EnglishLearningApp';
import VocabFlashcard from './pages/learning/VocabFlashcard';
import LessonDetailView from './pages/learning/LessonDetailView';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        
        {/* Module Bài tập & Luyện tập */}
        <Route path="/exercise/hub" element={<ExerciseHubPage />} />
        <Route path="/exercise/roadmap" element={<RoadmapPage />} />
        <Route path="/exercise/chat/:lessonId" element={<GrammarChatPage />} />
        <Route path="/exercise/quiz/:lessonId" element={<VocabularyQuiz />} />

        {/* Module Lý thuyết & Học tập (Learning) */}
        <Route path="/exercise/theory" element={<EnglishLearningApp />} />
        <Route path="/learning" element={<EnglishLearningApp />} />
        <Route path="/learning/vocab" element={<EnglishLearningApp initialTab="vocab" />} />
        <Route path="/learning/grammar" element={<EnglishLearningApp initialTab="grammar" />} />
        <Route path="/learning/vocab/flashcard/:lessonId" element={<VocabFlashcard />} />
        <Route path="/learning/grammar/lesson/:lessonId" element={<LessonDetailView />} />
        
        {/* Cấu trúc Nested Routes cho Admin */}
        <Route path="/admin" element={<AdminLayout />}>
          
          {/* Khi truy cập /admin sẽ tự động chuyển hướng sang /admin/users */}
          <Route index element={<Navigate to="dashboard" replace />} />

          <Route path="dashboard" element={<AdminDashboard />} />

          <Route path="users" element={<UserManagement />} />

          <Route path="statistics" element={<UserStatistics />} />

          <Route path="leaderboardmanagement" element={<LeaderboardManagement />} />
          
          <Route path="content" element={<LessonContentManagement />} />
          
          <Route path="exercises" element={<ExerciseManagement />} />
          
        </Route>

        

        {/* Fallback: Mọi đường dẫn không tồn tại thì đẩy về Trang chủ */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}