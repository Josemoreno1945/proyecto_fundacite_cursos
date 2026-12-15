import { useEffect, useRef, useState } from 'react'
import PropTypes from 'prop-types'
import {
  CButton,
  CForm,
  CFormInput,
  CFormSelect,
  CInputGroup,
  CInputGroupText,
  CSpinner,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilSearch, cilX } from '@coreui/icons'
import '../css/buscador.css'

const Buscador = ({
  valor,
  criterio,
  opciones_filtro = [],
  placeholder = 'Buscar...',
  etiqueta = 'Buscar registros',
  texto_boton = 'Buscar',
  mostrar_boton = false,
  retraso_ms = 0,
  cargando = false,
  deshabilitado = false,
  on_cambiar,
  on_cambiar_criterio,
  on_buscar,
  on_limpiar,
  className = '',
}) => {
  const es_controlado = valor !== undefined
  const [valor_interno, set_valor_interno] = useState('')
  const [criterio_interno, set_criterio_interno] = useState(opciones_filtro[0]?.value || '')

  const texto_actual = es_controlado ? valor : valor_interno
  const criterio_actual =
    criterio !== undefined ? criterio : criterio_interno || opciones_filtro[0]?.value || ''

  const tiene_filtros = Array.isArray(opciones_filtro) && opciones_filtro.length > 0
  const opcion_activa = tiene_filtros
    ? opciones_filtro.find((op) => op.value === criterio_actual)
    : null
  const placeholder_efectivo = opcion_activa?.placeholder || placeholder

  const es_primer_render = useRef(true)
  const on_buscar_ref = useRef(on_buscar)

  useEffect(() => {
    on_buscar_ref.current = on_buscar
  }, [on_buscar])

  useEffect(() => {
    if (!retraso_ms || retraso_ms <= 0 || !on_buscar_ref.current) return undefined

    if (es_primer_render.current) {
      es_primer_render.current = false
      return undefined
    }

    const timer = setTimeout(() => {
      on_buscar_ref.current?.(texto_actual.trim(), criterio_actual)
    }, retraso_ms)

    return () => clearTimeout(timer)
  }, [texto_actual, criterio_actual, retraso_ms])

  const manejar_cambio_texto = (e) => {
    const nuevo_valor = e.target.value
    if (!es_controlado) {
      set_valor_interno(nuevo_valor)
    }
    on_cambiar?.(nuevo_valor)
  }

  const manejar_cambio_criterio = (e) => {
    const nuevo_criterio = e.target.value
    if (criterio === undefined) {
      set_criterio_interno(nuevo_criterio)
    }
    on_cambiar_criterio?.(nuevo_criterio)
  }

  const manejar_submit = (e) => {
    e.preventDefault()
    if (deshabilitado || cargando) return
    on_buscar?.(texto_actual.trim(), criterio_actual)
  }

  const manejar_limpiar = () => {
    if (deshabilitado) return
    if (!es_controlado) {
      set_valor_interno('')
    }
    on_cambiar?.('')
    if (on_limpiar) {
      on_limpiar(criterio_actual)
    } else if (!retraso_ms) {
      on_buscar?.('', criterio_actual)
    }
  }

  return (
    <CForm
      className={`ui_buscador ${tiene_filtros ? 'ui_buscador--con_filtro' : ''} ${className}`.trim()}
      onSubmit={manejar_submit}
      role="search"
      aria-label={etiqueta}
      noValidate
    >
      {tiene_filtros && (
        <CFormSelect
          className="ui_buscador_select"
          value={criterio_actual}
          onChange={manejar_cambio_criterio}
          disabled={deshabilitado || cargando}
          aria-label="Filtrar por"
        >
          {opciones_filtro.map((opcion) => (
            <option key={opcion.value} value={opcion.value}>
              {opcion.label}
            </option>
          ))}
        </CFormSelect>
      )}

      <CInputGroup className="ui_buscador_grupo">
        <CInputGroupText className="ui_buscador_icono_wrap" aria-hidden="true">
          {cargando ? (
            <CSpinner size="sm" className="ui_buscador_spinner" />
          ) : (
            <CIcon icon={cilSearch} className="ui_buscador_icono" />
          )}
        </CInputGroupText>

        <CFormInput
          type="search"
          className="ui_buscador_input"
          placeholder={placeholder_efectivo}
          value={texto_actual}
          onChange={manejar_cambio_texto}
          disabled={deshabilitado}
          aria-label={etiqueta}
        />

        {Boolean(texto_actual) && (
          <CInputGroupText className="ui_buscador_limpiar_wrap">
            <CButton
              type="button"
              color="link"
              className="ui_buscador_limpiar_btn"
              onClick={manejar_limpiar}
              disabled={deshabilitado}
              aria-label="Limpiar búsqueda"
              title="Limpiar"
            >
              <CIcon icon={cilX} size="sm" />
            </CButton>
          </CInputGroupText>
        )}
      </CInputGroup>

      {mostrar_boton && (
        <CButton
          type="submit"
          className="ui_buscador_btn"
          disabled={deshabilitado || cargando}
        >
          {cargando ? (
            <>
              <CSpinner size="sm" className="me-1" />
              Buscando...
            </>
          ) : (
            texto_boton
          )}
        </CButton>
      )}
    </CForm>
  )
}

Buscador.propTypes = {
  valor: PropTypes.string,
  criterio: PropTypes.string,
  opciones_filtro: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      placeholder: PropTypes.string,
    }),
  ),
  placeholder: PropTypes.string,
  etiqueta: PropTypes.string,
  texto_boton: PropTypes.string,
  mostrar_boton: PropTypes.bool,
  retraso_ms: PropTypes.number,
  cargando: PropTypes.bool,
  deshabilitado: PropTypes.bool,
  on_cambiar: PropTypes.func,
  on_cambiar_criterio: PropTypes.func,
  on_buscar: PropTypes.func,
  on_limpiar: PropTypes.func,
  className: PropTypes.string,
}

export default Buscador
