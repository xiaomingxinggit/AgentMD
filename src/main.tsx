import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import NativeApp from './native/NativeApp';

createRoot(document.getElementById('root')!).render(<StrictMode><NativeApp /></StrictMode>);
