import PropTypes from 'prop-types'
import { useNavigate } from 'react-router-dom'
import {
  CButton,
  CImage,
  CSidebar,
  CSidebarFooter,
  CSidebarHeader,
  CSidebarNav,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilChevronLeft, cilChevronRight, cilX } from '@coreui/icons'
import logo_fundacite from '../../assets/img/auth/fundacitelogo.jpg'
import { leer_usuario_sesion } from '../../utils/sesion.js'
import _nav from './admin_nav.js'
import Admin_sidebar_nav from './admin_sidebar_nav.js'

const Admin_sidebar = ({ colapsado, on_alternar_colapsado, on_cerrar_drawer }) => {
  const navigate = useNavigate()
  const items_nav = _nav(leer_usuario_sesion()?.rol)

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
        <Admin_sidebar_nav items={items_nav} colapsado={colapsado} on_navegar={on_cerrar_drawer} />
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
