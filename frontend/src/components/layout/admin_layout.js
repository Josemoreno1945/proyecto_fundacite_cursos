import { useEffect, useState } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { CContainer } from '@coreui/react'
import Admin_sidebar from './admin_sidebar.js'
import Admin_header from './admin_header.js'
import Admin_footer from './admin_footer.js'
import '../css/admin_layout.css'

const CLAVE_TEMA_STORAGE = 'fundacite_admin_tema'

const leer_tema_inicial = () => {
  try {
    return localStorage.getItem(CLAVE_TEMA_STORAGE) === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

const tiene_sesion_activa = () => {
  try {
    const token = localStorage.getItem('token')
    const usuario_raw = localStorage.getItem('usuario')
    if (!token || !usuario_raw) return false
    const usuario = JSON.parse(usuario_raw)
    return Boolean(usuario && typeof usuario === 'object' && usuario.id)
  } catch {
    return false
  }
}

// Layout contenedor: sidebar + header + contenido (Outlet) + footer.
const Admin_layout = () => {
  const [sidebar_colapsado, set_sidebar_colapsado] = useState(false)
  const [drawer_abierto, set_drawer_abierto] = useState(false)
  const [tema, set_tema] = useState(leer_tema_inicial)
  const sesion_activa = tiene_sesion_activa()

  useEffect(() => {
    if (!sesion_activa) return undefined

    document.body.setAttribute('data-admin_tema', tema)
    try {
      localStorage.setItem(CLAVE_TEMA_STORAGE, tema)
    } catch {
      // Ignorar errores de almacenamiento privado
    }

    return () => document.body.removeAttribute('data-admin_tema')
  }, [tema, sesion_activa])

  useEffect(() => {
    if (!sesion_activa || !drawer_abierto) return undefined

    const manejar_escape = (e) => {
      if (e.key === 'Escape') set_drawer_abierto(false)
    }
    const media_desktop = window.matchMedia('(min-width: 992px)')
    const manejar_cambio_pantalla = (e) => {
      if (e.matches) set_drawer_abierto(false)
    }

    const overflow_previo = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', manejar_escape)
    media_desktop.addEventListener('change', manejar_cambio_pantalla)

    return () => {
      document.body.style.overflow = overflow_previo
      window.removeEventListener('keydown', manejar_escape)
      media_desktop.removeEventListener('change', manejar_cambio_pantalla)
    }
  }, [drawer_abierto, sesion_activa])

  if (!sesion_activa) {
    return <Navigate to="/login" replace />
  }

  return (
    <CContainer
      fluid
      className={`admin_layout p-0 ${sidebar_colapsado ? 'admin_layout--colapsado' : ''} ${
        drawer_abierto ? 'admin_layout--drawer_abierto' : ''
      }`}
      data-theme={tema}
    >
      <CContainer
        fluid
        className={`admin_backdrop p-0 ${drawer_abierto ? 'admin_backdrop--visible' : ''}`}
        onClick={() => set_drawer_abierto(false)}
        aria-hidden="true"
      />

      <Admin_sidebar
        colapsado={sidebar_colapsado}
        on_alternar_colapsado={() => set_sidebar_colapsado((prev) => !prev)}
        on_cerrar_drawer={() => set_drawer_abierto(false)}
      />

      <CContainer fluid className="admin_workspace p-0">
        <Admin_header
          sidebar_colapsado={sidebar_colapsado}
          drawer_abierto={drawer_abierto}
          tema={tema}
          on_alternar_sidebar={() => set_sidebar_colapsado((prev) => !prev)}
          on_alternar_drawer={() => set_drawer_abierto((prev) => !prev)}
          on_alternar_tema={() => set_tema((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        />

        <main className="admin_content">
          <CContainer fluid className="admin_content_inner p-0">
            <Outlet />
          </CContainer>
        </main>

        <Admin_footer />
      </CContainer>
    </CContainer>
  )
}

export default Admin_layout
