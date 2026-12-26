import PropTypes from 'prop-types'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  CButton,
  CContainer,
  CImage,
  CNav,
  CNavItem,
  CNavTitle,
  CSidebar,
  CSidebarFooter,
  CSidebarHeader,
  CSidebarNav,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilChevronLeft, cilChevronRight, cilX } from '@coreui/icons'
import logo_fundacite from '../../assets/img/auth/fundacitelogo.jpg'
import { SECCIONES_MENU } from './admin_menu.js'

const Admin_sidebar = ({ colapsado, on_alternar_colapsado, on_cerrar_drawer }) => {
  const navigate = useNavigate()

  return (
    <CSidebar as="aside" position="fixed" className="admin_sidebar" aria-label="Menú lateral">
      <CSidebarHeader className="admin_sidebar_header">
        <CButton
          type="button"
          color="link"
          className="admin_sidebar_brand_btn"
          onClick={() => {
            navigate('/panel')
            on_cerrar_drawer()
          }}
          title="FUNDACITE Táchira"
        >
          <span className="admin_sidebar_logo_full">
            <CImage
              src={logo_fundacite}
              alt="Logo oficial FUNDACITE Táchira"
              className="admin_sidebar_logo"
            />
          </span>
          <span className="admin_sidebar_isotipo" aria-hidden="true">
            <CImage src={logo_fundacite} alt="" className="admin_sidebar_isotipo_img" />
          </span>
        </CButton>

        <CButton
          type="button"
          className="admin_sidebar_close_btn d-lg-none"
          onClick={on_cerrar_drawer}
          aria-label="Cerrar menú lateral"
        >
          <CIcon icon={cilX} size="sm" />
        </CButton>
      </CSidebarHeader>

      <CSidebarNav as="nav" className="admin_sidebar_nav" aria-label="Módulos del panel">
        {SECCIONES_MENU.map((seccion) => (
          <CContainer fluid key={seccion.titulo} className="admin_nav_grupo p-0">
            <CNavTitle as="span" className="admin_nav_grupo_titulo">
              {seccion.titulo}
            </CNavTitle>
            <CNav className="admin_nav_lista">
              {seccion.items.map((item) => (
                <CNavItem key={item.id} className="admin_nav_item">
                  <NavLink
                    to={item.ruta}
                    end={item.ruta === '/panel'}
                    className={({ isActive }) =>
                      `admin_nav_btn ${isActive ? 'admin_nav_btn--activo' : ''}`
                    }
                    onClick={on_cerrar_drawer}
                    title={colapsado ? item.etiqueta : undefined}
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && <span className="admin_nav_fondo_activo" aria-hidden="true" />}
                        <span className="admin_nav_icono_wrap" aria-hidden="true">
                          <CIcon icon={item.icono} className="admin_nav_icono" />
                        </span>
                        <span className="admin_nav_texto">{item.etiqueta}</span>
                        {isActive ? (
                          <span className="admin_nav_punto_activo" aria-hidden="true" />
                        ) : item.indicador ? (
                          <span className="admin_nav_badge_sutil" aria-hidden="true" />
                        ) : null}
                      </>
                    )}
                  </NavLink>
                </CNavItem>
              ))}
            </CNav>
          </CContainer>
        ))}
      </CSidebarNav>

      <CSidebarFooter className="admin_sidebar_footer">
        <CButton
          type="button"
          className="admin_sidebar_collapse_btn d-none d-lg-inline-flex"
          onClick={on_alternar_colapsado}
          aria-label={colapsado ? 'Expandir menú lateral' : 'Colapsar menú lateral'}
          title={colapsado ? 'Expandir menú' : 'Colapsar menú'}
        >
          <CIcon icon={colapsado ? cilChevronRight : cilChevronLeft} size="sm" />
          <span className="admin_sidebar_collapse_texto">Contraer menú</span>
        </CButton>
      </CSidebarFooter>
    </CSidebar>
  )
}

Admin_sidebar.propTypes = {
  colapsado: PropTypes.bool.isRequired,
  on_alternar_colapsado: PropTypes.func.isRequired,
  on_cerrar_drawer: PropTypes.func.isRequired,
}

export default Admin_sidebar
