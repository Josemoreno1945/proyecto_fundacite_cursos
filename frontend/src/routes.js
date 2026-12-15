import React from 'react'

const Home_page = React.lazy(() => import('./pages/home/home_page.js'))
const Cursos_page = React.lazy(() => import('./pages/home/cursos_page.js'))
const Areas_page = React.lazy(() => import('./pages/home/areas_page.js'))
const Quienes_somos_page = React.lazy(() => import('./pages/home/quienes_somos_page.js'))
const Contacto_page = React.lazy(() => import('./pages/home/contacto_page.js'))
const Panel_page = React.lazy(() => import('./pages/admin/panel_page.js'))

const routes = [
  { path: '/inicio', name: 'Inicio', element: Home_page },
  { path: '/cursos', name: 'Cursos / Talleres', element: Cursos_page },
  { path: '/areas', name: 'Áreas de Formación', element: Areas_page },
  { path: '/quienes-somos', name: 'Quiénes Somos', element: Quienes_somos_page },
  { path: '/contacto', name: 'Contacto', element: Contacto_page },
  { path: '/panel', name: 'Panel Administrativo', element: Panel_page },
]

export default routes
