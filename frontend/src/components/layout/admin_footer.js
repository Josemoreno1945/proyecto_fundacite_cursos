import { CContainer, CFooter } from '@coreui/react'

const Admin_footer = () => {
  return (
    <CFooter className="admin_footer border-0">
      <CContainer fluid className="admin_footer_inner p-0">
        <span className="admin_footer_izq">
          © 2026 <strong>FUNDACITE Táchira</strong>
        </span>
        <span className="admin_footer_der">
          <span className="admin_footer_estado" aria-hidden="true" />
          Plataforma de Cursos/Talleres
        </span>
      </CContainer>
    </CFooter>
  )
}

export default Admin_footer
