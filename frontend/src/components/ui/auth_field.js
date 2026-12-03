import { useState } from 'react'
import PropTypes from 'prop-types'
import { CFormInput, CFormLabel, CFormSelect } from '@coreui/react'
import CIcon from '@coreui/icons-react'

const Auth_field = ({
  id,
  name,
  label,
  type = 'text',
  value,
  on_change,
  placeholder = '',
  auto_complete = 'off',
  input_mode,
  max_length,
  icono,
  es_select = false,
  opciones = [],
  permitir_ver_clave = false,
}) => {
  const [mostrar_clave, set_mostrar_clave] = useState(false)

  const tipo_efectivo =
    permitir_ver_clave && type === 'password'
      ? mostrar_clave
        ? 'text'
        : 'password'
      : type

  const toggle_clave = () => set_mostrar_clave((prev) => !prev)

  return (
    <div className="auth_outlined_field">
      <CFormLabel className="auth_outlined_label" htmlFor={id}>
        {label}
      </CFormLabel>

      <div className="auth_outlined_control_wrap">
        {es_select ? (
          <CFormSelect
            id={id}
            name={name}
            className="auth_outlined_input auth_outlined_select"
            value={value}
            onChange={on_change}
          >
            {opciones.map((op) => (
              <option key={op.value} value={op.value}>
                {op.label}
              </option>
            ))}
          </CFormSelect>
        ) : (
          <CFormInput
            id={id}
            name={name}
            className={`auth_outlined_input ${
              icono || permitir_ver_clave ? 'auth_outlined_input--con_icono' : ''
            }`}
            type={tipo_efectivo}
            placeholder={placeholder}
            autoComplete={auto_complete}
            inputMode={input_mode}
            maxLength={max_length}
            value={value}
            onChange={on_change}
          />
        )}

        {permitir_ver_clave && type === 'password' ? (
          <button
            type="button"
            className="auth_outlined_icon_btn"
            onClick={toggle_clave}
            aria-label={mostrar_clave ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          >
            {mostrar_clave ? (
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                <line x1="1" y1="1" x2="23" y2="23" />
              </svg>
            ) : (
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        ) : icono && !es_select ? (
          <span className="auth_outlined_icon" aria-hidden="true">
            <CIcon icon={icono} />
          </span>
        ) : null}
      </div>
    </div>
  )
}

Auth_field.propTypes = {
  id: PropTypes.string.isRequired,
  name: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  type: PropTypes.string,
  value: PropTypes.string.isRequired,
  on_change: PropTypes.func.isRequired,
  placeholder: PropTypes.string,
  auto_complete: PropTypes.string,
  input_mode: PropTypes.string,
  max_length: PropTypes.number,
  icono: PropTypes.oneOfType([PropTypes.array, PropTypes.object]),
  es_select: PropTypes.bool,
  opciones: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
    }),
  ),
  permitir_ver_clave: PropTypes.bool,
}

export default Auth_field
