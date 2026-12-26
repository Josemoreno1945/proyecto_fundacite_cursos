import React, { Suspense } from 'react'
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { CContainer, CSpinner } from '@coreui/react'
import routes from './routes.js'
import Ruta_protegida from './components/layout/ruta_protegida.js'
import './index.css'

const Login_page = React.lazy(() => import('./pages/auth/login.page.js'))
const Admin_layout = React.lazy(() => import('./components/layout/admin_layout.js'))
const Panel_page = React.lazy(() => import('./pages/admin/panel_page.js'))
const Cursos_talleres_page = React.lazy(() => import('./pages/admin/cursos_talleres/cursos_talleres_page.js'))
const Usuarios_page = React.lazy(() => import('./pages/admin/usuarios/usuarios_page.js'))
const Menores_page = React.lazy(() => import('./pages/admin/menores/menores_page.js'))
const Instituciones_page = React.lazy(() => import('./pages/admin/instituciones/instituciones_page.js'))
const Geografia_page = React.lazy(() => import('./pages/admin/geografia/geografia_page.js'))
const Roles_permisos_page = React.lazy(() => import('./pages/admin/roles_permisos/roles_permisos_page.js'))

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
          <Route path="/panel" element={<Admin_layout />}>
            <Route element={<Ruta_protegida />}>
              <Route index element={<Panel_page />} />
              <Route path="cursos_talleres" element={<Cursos_talleres_page />} />
              <Route path="usuarios" element={<Usuarios_page />} />
              <Route path="menores" element={<Menores_page />} />
              <Route path="instituciones" element={<Instituciones_page />} />
              <Route path="geografia" element={<Geografia_page />} />
              <Route path="roles_permisos" element={<Roles_permisos_page />} />
              <Route path="*" element={<Panel_page />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/inicio" replace />} />
        </Routes>
      </Suspense>
    </HashRouter>
  )
}

export default App
