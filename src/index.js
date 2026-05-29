import React from 'react';
import { createRoot } from 'react-dom/client';
import './index.scss';
import App from './App';
import { PrimeReactProvider } from 'primereact/api'

const container = document.getElementById('root');
const root = createRoot(container);
root.render(<PrimeReactProvider><App /></PrimeReactProvider>);