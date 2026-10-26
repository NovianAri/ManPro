
import React from 'react';
import { createRoot } from 'react-dom/client';
import AuthForm from './components/auth/AuthForm';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Elemen root tidak ditemukan.');
}

createRoot(rootElement).render(
  <React.StrictMode>
    <AuthForm />
  </React.StrictMode>
);
