import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/fraunces';
import '@fontsource-variable/public-sans';
import '@fontsource/jetbrains-mono';
import App from './App';
import { LiquidBackdrop } from './components/LiquidBackdrop';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LiquidBackdrop />
    <App />
  </StrictMode>,
);
