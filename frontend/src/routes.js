import React from 'react'

const Home_page = React.lazy(() => import('./pages/home/home_page.js'))

const routes = [
  { path: '/inicio', name: 'Inicio', element: Home_page },
]

export default routes
