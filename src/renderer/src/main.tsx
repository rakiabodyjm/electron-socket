import './assets/main.css'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import AppProvider from '@renderer/provider'
import { BrowserRouter, Route, Routes } from 'react-router'
import RegisterPage from '@renderer/components/auth/RegisterPage'
import LoginPage from '@renderer/components/auth/LoginPage'
import GuardedRoute from '@renderer/components/auth/Guarded'

const originalFetch = fetch.bind(window)
window.fetch = (...args: Parameters<typeof fetch>) => {
  return originalFetch(args[0], {
    ...args[1],
    headers: {
      Authorization: `Bearer ${window.localStorage.getItem('_at') || ''}`,
      'Content-Type': 'application/json',
      ...(args[1]?.headers || {})
    }
  }).then((res) => {
    if (res.status === 401 && !/auth|user$/.test(res.url)) {
      window.localStorage.removeItem('_at')
      window.location.href = '/login'
    }
    return res
  })
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AppProvider>
        <Routes>
          <Route
            path="/"
            element={
              <GuardedRoute>
                <App />
              </GuardedRoute>
            }
          />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Routes>
      </AppProvider>
    </BrowserRouter>
  </StrictMode>
)
