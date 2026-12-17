import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { LangProvider } from './lib/i18n.jsx';
import { installKeyboardHelpers } from './lib/keyboard.js';
import './styles.css';

installKeyboardHelpers();

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <LangProvider><App /></LangProvider>
  </BrowserRouter>
);
