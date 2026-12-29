import { syncDeviceClock } from './core/security/deviceClock';
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import '@fontsource-variable/nunito/index.css';
import './index.css';
import './i18n/locale.css';

void syncDeviceClock().then(() =>
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  )
);
