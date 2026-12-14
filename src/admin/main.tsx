import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AdminApp } from './AdminApp';
import './admin.css';

const root = document.getElementById('admin-root');
if (!root) throw new Error('Administration root is missing.');
createRoot(root).render(<StrictMode><AdminApp /></StrictMode>);
