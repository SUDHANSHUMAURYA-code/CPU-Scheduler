/**
 * App.jsx — Root component. Imports global styles and renders Dashboard.
 */

import React from 'react';
import Dashboard from './components/Dashboard.jsx';
import './styles/global.css';
import './styles/theme.css';

export default function App() {
  return <Dashboard />;
}
