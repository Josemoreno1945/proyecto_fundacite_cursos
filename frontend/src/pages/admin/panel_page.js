import { CCard, CCardBody } from '@coreui/react'
import Admin_layout from '../../components/layout/admin_layout.js'

const Panel_page = () => {
  return (
    <Admin_layout>
      {(modulo_actual) => (
        <CCard className="admin_shell_card border-0">
          <CCardBody className="admin_shell_card_body">
            <span className="admin_shell_badge">
              <span className="admin_shell_badge_punto" aria-hidden="true" />
              Módulo seleccionado
            </span>
            <h2 className="admin_shell_titulo">{modulo_actual.etiqueta}</h2>
            <p className="admin_shell_texto">
              Espacio preparado para integrar el contenido de este módulo.
            </p>
          </CCardBody>
        </CCard>
      )}
    </Admin_layout>
  )
}

export default Panel_page
