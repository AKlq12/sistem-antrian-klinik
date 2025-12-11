// src/main.tsx

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// --- IMPORT WRAPPER ---
// 1. Import Keycloak Provider (dari file AuthContext.tsx yang baru dibuat)
import { KeycloakProvider } from './AuthContext'; 
// 2. Import Router (dari library react-router-dom)
import { BrowserRouter } from 'react-router-dom'; 

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {/* 1. KeycloakProvider harus di luar */}
    <KeycloakProvider> 
      {/* 2. BrowserRouter harus membungkus App */}
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </KeycloakProvider>
  </React.StrictMode>,
);