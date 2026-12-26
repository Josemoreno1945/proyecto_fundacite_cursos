import { useState } from 'react'
import PropTypes from 'prop-types'
import {
  CAlert,
  CButton,
  CCard,
  CCardBody,
  CCol,
  CForm,
  CFormCheck,
  CFormInput,
  CFormLabel,
  CFormSelect,
  CRow,
  CSpinner,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilCheckCircle, cilInfo, cilUserFollow } from '@coreui/icons'
import api from '../../../services/api.js'
import { errores_frontend, notificacion_error } from '../../../utils/errores.js'
import {
  es_rol_admin,
  es_rol_representante,
  puede_ver_todos_cursos_talleres,
} from './cursos_talleres_constantes.js'

// Flujo de inscripción dentro del detalle de curso/taller (POST /post_inscripcion)
const Cursos_talleres_inscripcion = ({
  curso_taller,
  rol,
  usuario_id,
  inscripciones_propias,
  menores_propios,
  cargando_accion,
  on_inscribir,
  on_notificacion,
}) => {
  const [menor_id, set_menor_id] = useState('')
  const [tipo_manual, set_tipo_manual] = useState(
    curso_taller.dirigido_a === 'ninos' ? 'menor' : 'adulto',
  )
  const [cedula_manual, set_cedula_manual] = useState('')
  const [buscando_manual, set_buscando_manual] = useState(false)

  const es_admin = es_rol_admin(rol)
  const es_usuario_normal = !puede_ver_todos_cursos_talleres(rol)
  const es_flujo_menores = curso_taller.dirigido_a === 'ninos' && es_rol_representante(rol)
  const hay_cupos = (Number(curso_taller.cupos_disponibles) || 0) > 0

  const inscripciones_activas = (inscripciones_propias || []).filter(
    (item) => item.curso_taller_id === curso_taller.id && item.estado !== 'cancelado',
  )
  const ya_inscrito_adulto = inscripciones_activas.some((item) => !item.menor_id)
  const ids_menores_inscritos = inscripciones_activas
    .filter((item) => item.menor_id)
    .map((item) => item.menor_id)

  const menores_activos = (menores_propios || []).filter((item) => item.estado === 'activo')
  const menores_disponibles = menores_activos.filter(
    (item) => !ids_menores_inscritos.includes(item.id),
  )

  const inscribir_adulto = async () => {
    on_notificacion(null)
    await on_inscribir({ curso_taller_id: curso_taller.id, usuario_id })
  }

  const inscribir_menor = async (e) => {
    e.preventDefault()
    on_notificacion(null)
    if (!menor_id) {
      on_notificacion(notificacion_error(errores_frontend.inscripcion_seleccionar_menor))
      return
    }
    const ok = await on_inscribir({ curso_taller_id: curso_taller.id, menor_id })
    if (ok) set_menor_id('')
  }

  const inscribir_manual = async (e) => {
    e.preventDefault()
    on_notificacion(null)
    const cedula = cedula_manual.trim()
    if (!cedula) {
      on_notificacion(notificacion_error(errores_frontend.inscripcion_cedula_requerida))
      return
    }

    set_buscando_manual(true)
    try {
      const es_menor = tipo_manual === 'menor'
      const ruta = es_menor ? `/menor_por_cedula/${cedula}` : `/usuario_por_cedula/${cedula}`
      const result = await api.get(ruta)
      const payload = { curso_taller_id: curso_taller.id }
      payload[es_menor ? 'menor_id' : 'usuario_id'] = result.data.id

      const ok = await on_inscribir(payload)
      if (ok) set_cedula_manual('')
    } catch (err) {
      on_notificacion(notificacion_error(err))
    } finally {
      set_buscando_manual(false)
    }
  }

  const ocupado = cargando_accion || buscando_manual

  // Facilitador: el backend no define inscripción manual para este rol
  if (!es_admin && !es_usuario_normal) return null

  const renderizar_contenido = () => {
    // Inscripción manual de adulto/menor (administradores)
    if (es_admin) {
      return (
        <CForm onSubmit={inscribir_manual}>
          <CRow className="g-3 align-items-end">
            <CCol xs={12}>
              <CFormCheck
                inline
                type="radio"
                id="inscripcion_manual_adulto"
                name="inscripcion_manual_tipo"
                label="Adulto"
                checked={tipo_manual === 'adulto'}
                onChange={() => set_tipo_manual('adulto')}
                disabled={ocupado}
              />
              <CFormCheck
                inline
                type="radio"
                id="inscripcion_manual_menor"
                name="inscripcion_manual_tipo"
                label="Menor"
                checked={tipo_manual === 'menor'}
                onChange={() => set_tipo_manual('menor')}
                disabled={ocupado}
              />
            </CCol>
            <CCol xs={12}>
              <CFormLabel htmlFor="inscripcion_manual_cedula">Cédula</CFormLabel>
              <CFormInput
                id="inscripcion_manual_cedula"
                value={cedula_manual}
                onChange={(e) => set_cedula_manual(e.target.value)}
                disabled={ocupado}
              />
            </CCol>
            <CCol xs={12}>
              <CButton
                type="submit"
                className="cursos_talleres_btn_exito w-100"
                disabled={ocupado}
              >
                {buscando_manual ? <CSpinner size="sm" /> : <CIcon icon={cilUserFollow} size="sm" />}
                Inscribir
              </CButton>
            </CCol>
          </CRow>
        </CForm>
      )
    }

    // Representante en curso/taller para niños: selector de menores registrados
    if (es_flujo_menores) {
      if (menores_activos.length === 0) {
        return (
          <CAlert color="info" className="cursos_talleres_nota_alerta mb-0">
            <CIcon icon={cilInfo} size="sm" className="me-1" />
            {errores_frontend.inscripcion_sin_menores}
          </CAlert>
        )
      }
      if (menores_disponibles.length === 0) {
        return (
          <CAlert color="success" className="cursos_talleres_nota_alerta mb-0">
            <CIcon icon={cilCheckCircle} size="sm" className="me-1" />
            {errores_frontend.inscripcion_menores_inscritos}
          </CAlert>
        )
      }
      if (!hay_cupos) return null
      return (
        <CForm onSubmit={inscribir_menor}>
          <CRow className="g-3 align-items-end">
            <CCol xs={12}>
              <CFormLabel htmlFor="inscripcion_menor_id">Menor</CFormLabel>
              <CFormSelect
                id="inscripcion_menor_id"
                value={menor_id}
                onChange={(e) => set_menor_id(e.target.value)}
                disabled={ocupado}
              >
                <option value="">Selecciona un menor</option>
                {menores_disponibles.map((menor) => (
                  <option key={menor.id} value={menor.id}>
                    {menor.primer_nombre} {menor.primer_apellido}
                  </option>
                ))}
              </CFormSelect>
            </CCol>
            <CCol xs={12}>
              <CButton
                type="submit"
                className="cursos_talleres_btn_exito w-100"
                disabled={ocupado}
              >
                {cargando_accion ? <CSpinner size="sm" /> : <CIcon icon={cilUserFollow} size="sm" />}
                Inscribir menor
              </CButton>
            </CCol>
          </CRow>
        </CForm>
      )
    }

    // Flujo adulto (el backend valida si el curso/taller corresponde a su público)
    if (ya_inscrito_adulto) {
      return (
        <CAlert color="success" className="cursos_talleres_nota_alerta mb-0">
          <CIcon icon={cilCheckCircle} size="sm" className="me-1" />
          {errores_frontend.inscripcion_ya_inscrito}
        </CAlert>
      )
    }
    if (!hay_cupos) return null
    return (
      <CButton
        type="button"
        className="cursos_talleres_btn_exito w-100"
        onClick={inscribir_adulto}
        disabled={ocupado}
      >
        {cargando_accion ? <CSpinner size="sm" /> : <CIcon icon={cilUserFollow} size="sm" />}
        Inscribirme
      </CButton>
    )
  }

  const contenido = renderizar_contenido()
  if (!contenido) return null

  return (
    <CCard className="cursos_talleres_subcard border-0">
      <CCardBody className="cursos_talleres_subcard_body">
        <h4 className="cursos_talleres_subcard_titulo">
          <CIcon icon={cilUserFollow} size="sm" />
          Inscripción
        </h4>
        {contenido}
      </CCardBody>
    </CCard>
  )
}

Cursos_talleres_inscripcion.propTypes = {
  curso_taller: PropTypes.shape({
    id: PropTypes.string.isRequired,
    dirigido_a: PropTypes.string,
    cupos_disponibles: PropTypes.number,
  }).isRequired,
  rol: PropTypes.string,
  usuario_id: PropTypes.string,
  inscripciones_propias: PropTypes.arrayOf(PropTypes.object),
  menores_propios: PropTypes.arrayOf(PropTypes.object),
  cargando_accion: PropTypes.bool.isRequired,
  on_inscribir: PropTypes.func.isRequired,
  on_notificacion: PropTypes.func.isRequired,
}

export default Cursos_talleres_inscripcion
