import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import ComingSoon from './pages/ComingSoon';
import TerminalPage from './pages/TerminalPage';

const App: React.FC = () => (
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<ComingSoon />} />
      <Route path="/terminal" element={<TerminalPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </BrowserRouter>
);

export default App;
