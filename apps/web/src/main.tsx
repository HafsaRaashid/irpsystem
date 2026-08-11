import React from 'react'
import ReactDOM from 'react-dom/client'
import { configureClient } from '@packages/client'
import { AuthProvider } from './lib/AuthContext'
import App from './App'
import './index.css'

configureClient({ baseUrl: import.meta.env.VITE_API_URL ?? 'http://localhost:4000' })

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </React.StrictMode>
)
