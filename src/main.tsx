import React from 'react';
import ReactDOM from 'react-dom/client';
import { App, AppProviders } from './app';
import { initAnalytics } from './shared/lib';
import '@mantine/core/styles.css';
import '@mantine/notifications/styles.css';
import './index.css';

initAnalytics();

const rootElement = document.getElementById('root');

if (rootElement) {
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <AppProviders>
        <App />
      </AppProviders>
    </React.StrictMode>
  );
}
