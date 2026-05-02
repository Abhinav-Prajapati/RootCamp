import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import RootCampLanding from './pages/RootCampLanding';
// import TerminalPage from './pages/TerminalPage';
import TerminalPage from './pages/TerminalPage1';
import ModulesPage from './pages/ModulesPage';

const App: React.FC = () => (
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<RootCampLanding />} />
      {/* <Route path="/terminaltest" element={<TerminalPage />} /> */}
      <Route path="/modules" element={<ModulesPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
      <Route path="/terminal" element={<TerminalPage />} />
    </Routes>
  </BrowserRouter>
);

export default App;