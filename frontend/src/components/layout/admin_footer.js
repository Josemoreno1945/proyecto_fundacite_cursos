import { CFooter } from '@coreui/react'

const Admin_footer = () => {
  return (
    <CFooter className="admin_footer border-0">
      <div className="admin_footer_inner">
        <span className="admin_footer_izq">
          © 2026 <strong>FUNDACITE Táchira</strong>
        </span>
        <span className="admin_footer_der">
          <span className="admin_footer_estado" aria-hidden="true" />
          Plataforma de Cursos y Talleres
        </span>
      </div>
    </CFooter>
  )
}

export default Admin_footer
