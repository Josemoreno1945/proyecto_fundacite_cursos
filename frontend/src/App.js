import React, { Suspense } from 'react'
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { CContainer, CSpinner } from '@coreui/react'
import routes from './routes.js'
import './index.css'

const Login_page = React.lazy(() => import('./pages/auth/login.page.js'))

const App = () => {
  return (
    <HashRouter>
      <Suspense
        fallback={
          <CContainer className="py-5 text-center">
            <CSpinner color="primary" />
          </CContainer>
        }
      >
        <Routes>
          <Route path="/" element={<Navigate to="/inicio" replace />} />
          <Route path="/login" element={<Login_page key="login" modo_inicial="login" />} />
          <Route path="/register" element={<Login_page key="register" modo_inicial="register" />} />
          {routes.map((route) => {
            const Element = route.element
            return <Route key={route.path} path={route.path} element={<Element />} />
          })}
          <Route path="*" element={<Navigate to="/inicio" replace />} />
        </Routes>
      </Suspense>
    </HashRouter>
  )
}

export default App
