// import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#1d2436',
            color: '#e8ecf4',
            border: '1px solid #252d3f',
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            fontSize: '13.5px',
            borderRadius: '10px',
          },
          success: { iconTheme: { primary: '#34d399', secondary: '#1d2436' } },
          error:   { iconTheme: { primary: '#f87171', secondary: '#1d2436' } },
          duration: 3500,
        }}
      />
    </BrowserRouter>
  </React.StrictMode>
)