import PropTypes from 'prop-types'
import {
  CButton,
  CCardBody,
  CCardFooter,
  CCol,
  CForm,
  CFormInput,
  CFormLabel,
  CFormSelect,
  CInputGroup,
  CInputGroupText,
  CRow,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import {
  cilCreditCard,
  cilEnvelopeClosed,
  cilLockLocked,
  cilPhone,
  cilUser,
} from '@coreui/icons'

const Register_form = ({ on_ir_a_login }) => {
  return (
    <CForm
      className="auth_form auth_form--register"
      onSubmit={(e) => e.preventDefault()}
      noValidate
    >
      <CCardBody className="auth_form_body">
        <h2 className="auth_form_titulo">Crear cuenta</h2>

        <CRow className="g-2">
          <CCol sm={6}>
            <CFormLabel className="auth_form_label" htmlFor="reg_primer_nombre">
              Primer nombre
            </CFormLabel>
            <CInputGroup>
              <CInputGroupText className="auth_form_addon">
                <CIcon icon={cilUser} />
              </CInputGroupText>
              <CFormInput
                id="reg_primer_nombre"
                className="auth_form_input"
                type="text"
                placeholder="María"
              />
            </CInputGroup>
          </CCol>

          <CCol sm={6}>
            <CFormLabel className="auth_form_label" htmlFor="reg_primer_apellido">
              Primer apellido
            </CFormLabel>
            <CInputGroup>
              <CInputGroupText className="auth_form_addon">
                <CIcon icon={cilUser} />
              </CInputGroupText>
              <CFormInput
                id="reg_primer_apellido"
                className="auth_form_input"
                type="text"
                placeholder="González"
              />
            </CInputGroup>
          </CCol>

          <CCol xs={12}>
            <CFormLabel className="auth_form_label" htmlFor="reg_cedula">
              Cédula
            </CFormLabel>
            <CInputGroup>
              <CInputGroupText className="auth_form_addon">
                <CIcon icon={cilCreditCard} />
              </CInputGroupText>
              <CFormInput
                id="reg_cedula"
                className="auth_form_input"
                type="text"
                placeholder="V-12345678"
                autoComplete="off"
              />
            </CInputGroup>
          </CCol>

          <CCol sm={6}>
            <CFormLabel className="auth_form_label" htmlFor="reg_correo">
              Correo electrónico
            </CFormLabel>
            <CInputGroup>
              <CInputGroupText className="auth_form_addon">
                <CIcon icon={cilEnvelopeClosed} />
              </CInputGroupText>
              <CFormInput
                id="reg_correo"
                className="auth_form_input"
                type="email"
                placeholder="correo@ejemplo.com"
                autoComplete="email"
              />
            </CInputGroup>
          </CCol>

          <CCol sm={6}>
            <CFormLabel className="auth_form_label" htmlFor="reg_telefono">
              Teléfono
            </CFormLabel>
            <CInputGroup>
              <CInputGroupText className="auth_form_addon">
                <CIcon icon={cilPhone} />
              </CInputGroupText>
              <CFormInput
                id="reg_telefono"
                className="auth_form_input"
                type="tel"
                placeholder="04121234567"
              />
            </CInputGroup>
          </CCol>

          <CCol sm={6}>
            <CFormLabel className="auth_form_label" htmlFor="reg_sexo">
              Sexo
            </CFormLabel>
            <CFormSelect id="reg_sexo" className="auth_form_input">
              <option value="">— Seleccionar —</option>
              <option value="femenino">Femenino</option>
              <option value="masculino">Masculino</option>
              <option value="otro">Otro</option>
            </CFormSelect>
          </CCol>

          <CCol sm={6}>
            <CFormLabel className="auth_form_label" htmlFor="reg_nivel_instruccion">
              Nivel de instrucción
            </CFormLabel>
            <CFormSelect id="reg_nivel_instruccion" className="auth_form_input">
              <option value="">— Seleccionar —</option>
              <option value="primaria">Primaria</option>
              <option value="bachiller">Bachiller</option>
              <option value="tsu">TSU</option>
              <option value="universitario">Universitario</option>
              <option value="postgrado">Postgrado</option>
              <option value="otro">Otro</option>
            </CFormSelect>
          </CCol>

          <CCol xs={12}>
            <CFormLabel className="auth_form_label" htmlFor="reg_contrasena">
              Contraseña
            </CFormLabel>
            <CInputGroup>
              <CInputGroupText className="auth_form_addon">
                <CIcon icon={cilLockLocked} />
              </CInputGroupText>
              <CFormInput
                id="reg_contrasena"
                className="auth_form_input"
                type="password"
                placeholder="••••••••"
                autoComplete="new-password"
              />
            </CInputGroup>
          </CCol>
        </CRow>
      </CCardBody>

      <CCardFooter className="auth_form_footer border-0 bg-transparent">
        <CButton type="submit" className="auth_form_btn auth_form_btn--primario">
          Crear cuenta
        </CButton>

        <p className="auth_form_pie">
          ¿Ya tienes cuenta?{' '}
          <CButton
            type="button"
            color="link"
            className="auth_form_enlace"
            onClick={on_ir_a_login}
          >
            Inicia sesión
          </CButton>
        </p>
      </CCardFooter>
    </CForm>
  )
}

Register_form.propTypes = {
  on_ir_a_login: PropTypes.func.isRequired,
}

export default Register_form
