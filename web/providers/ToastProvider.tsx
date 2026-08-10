'use client';

import { Toaster } from 'react-hot-toast';

export default function ToastProvider() {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 4000,
        style: {
          background: 'var(--color-surface)',
          color: 'var(--color-slate-900)',
          border: '1px solid var(--color-slate-200)',
          boxShadow: 'var(--shadow-md)',
          borderRadius: 'var(--radius-md)',
        },
        success: {
          iconTheme: {
            primary: 'var(--color-success-500)',
            secondary: '#fff',
          },
        },
        error: {
          iconTheme: {
            primary: 'var(--color-danger-500)',
            secondary: '#fff',
          },
        },
      }}
    />
  );
}
