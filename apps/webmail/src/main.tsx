import React from 'react';
import ReactDOM from 'react-dom/client';
import AppContent from './App';
import { AuthProvider } from './context/AuthContext';
import { MailProvider } from './context/MailContext';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AuthProvider>
      <MailProvider>
        <AppContent />
      </MailProvider>
    </AuthProvider>
  </React.StrictMode>
);
