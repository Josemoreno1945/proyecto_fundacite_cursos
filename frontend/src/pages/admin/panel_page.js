import { useLocation } from 'react-router-dom'
import { CBadge, CCard, CCardBody } from '@coreui/react'
import { buscar_item_por_ruta } from '../../components/layout/admin_menu.js'

// Contenido de los módulos que aún no tienen página propia.
const Panel_page = () => {
  const location = useLocation()
  const modulo_actual = buscar_item_por_ruta(location.pathname)

  return (
    <CCard className="admin_shell_card border-0">
      <CCardBody className="admin_shell_card_body">
        <CBadge className="admin_shell_badge">
          <span className="admin_shell_badge_punto" aria-hidden="true" />
          Módulo seleccionado
        </CBadge>
        <h2 className="admin_shell_titulo">{modulo_actual.etiqueta}</h2>
        <p className="admin_shell_texto">
          Espacio preparado para integrar el contenido de este módulo.
        </p>
      </CCardBody>
    </CCard>
  )
}

export default Panel_page
