import { useState } from 'react'
import { CCard, CCardBody } from '@coreui/react'
import Admin_layout from '../../components/layout/admin_layout.js'
import Usuarios_page from './usuarios/usuarios_page.js'

const Panel_page = () => {
  const [vista_usuarios, set_vista_usuarios] = useState('usuarios')

  const manejar_cambio_modulo = (item) => {
    if (item.id === 'usuarios') {
      set_vista_usuarios('usuarios')
    }
  }

  return (
    <Admin_layout on_cambiar_modulo={manejar_cambio_modulo}>
      {(modulo_actual) => {
        if (modulo_actual.id === 'usuarios') {
          return (
            <Usuarios_page
              vista_activa={vista_usuarios}
              on_cambiar_vista={set_vista_usuarios}
            />
          )
        }

        return (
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
        )
      }}
    </Admin_layout>
  )
}

export default Panel_page
