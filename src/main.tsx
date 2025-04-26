import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

// Performance measurement
const startTime = performance.now();

// Hydration function
const hydrate = () => {
  const root = document.getElementById('root');
  if (root) {
    ReactDOM.createRoot(root).render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );

    // Log performance metrics
    const endTime = performance.now();
    console.log(`App rendered in ${endTime - startTime}ms`);
  } else {
    console.error('Root element not found!');
    throw new Error('Failed to find the root element');
  }
};

// Directly hydrate the application without delays
hydrate();
