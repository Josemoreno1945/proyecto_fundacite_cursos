import PropTypes from 'prop-types'
import { NavLink, useLocation } from 'react-router-dom'
import { CContainer, CNav, CNavGroup, CNavItem, CNavTitle } from '@coreui/react'
import CIcon from '@coreui/icons-react'

// Renderiza el menú devuelto por _nav(rol): CNavTitle, CNavItem y CNavGroup
const Admin_sidebar_nav = ({ items, colapsado, on_navegar }) => {
  const location = useLocation()

  // Agrupa la lista plana en secciones, abriendo una nueva en cada CNavTitle
  const secciones = items.reduce((acumulado, item) => {
    if (item.component === CNavTitle) {
      acumulado.push({ titulo: item.name, items: [] })
      return acumulado
    }
    if (acumulado.length === 0) acumulado.push({ titulo: '', items: [] })
    acumulado[acumulado.length - 1].items.push(item)
    return acumulado
  }, [])

  const render_enlace = (item) => (
    <CNavItem key={item.to} className="admin_nav_item">
      <NavLink
        to={item.to}
        end={item.to === '/panel'}
        className={({ isActive }) => `admin_nav_btn ${isActive ? 'admin_nav_btn--activo' : ''}`}
        onClick={on_navegar}
        title={colapsado ? item.name : undefined}
      >
        {({ isActive }) => (
          <>
            {isActive && <span className="admin_nav_fondo_activo" aria-hidden="true" />}
            <span className="admin_nav_icono_wrap" aria-hidden="true">
              <CIcon icon={item.icono} className="admin_nav_icono" />
            </span>
            <span className="admin_nav_texto">{item.name}</span>
            {isActive ? (
              <span className="admin_nav_punto_activo" aria-hidden="true" />
            ) : item.indicador ? (
              <span className="admin_nav_badge_sutil" aria-hidden="true" />
            ) : null}
          </>
        )}
      </NavLink>
    </CNavItem>
  )

  const render_grupo = (item) => (
    <CNavGroup
      key={item.name}
      className="admin_nav_item"
      visible={item.items.some((hijo) => location.pathname.startsWith(hijo.to))}
      toggler={
        <>
          <span className="admin_nav_icono_wrap" aria-hidden="true">
            <CIcon icon={item.icono} className="admin_nav_icono" />
          </span>
          <span className="admin_nav_texto">{item.name}</span>
        </>
      }
    >
      {item.items.map(render_enlace)}
    </CNavGroup>
  )

  return secciones.map((seccion) => (
    <CContainer fluid key={seccion.titulo} className="admin_nav_grupo p-0">
      {seccion.titulo && (
        <CNavTitle as="span" className="admin_nav_grupo_titulo">
          {seccion.titulo}
        </CNavTitle>
      )}
      <CNav className="admin_nav_lista">
        {seccion.items.map((item) =>
          item.component === CNavGroup ? render_grupo(item) : render_enlace(item),
        )}
      </CNav>
    </CContainer>
  ))
}

Admin_sidebar_nav.propTypes = {
  items: PropTypes.arrayOf(PropTypes.object).isRequired,
  colapsado: PropTypes.bool.isRequired,
  on_navegar: PropTypes.func.isRequired,
}

export default Admin_sidebar_nav
