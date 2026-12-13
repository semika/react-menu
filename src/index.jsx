import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './app/App';
import reportWebVitals from './reportWebVitals';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);

// Pass a function to log results (e.g. reportWebVitals(console.log)).
// Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
