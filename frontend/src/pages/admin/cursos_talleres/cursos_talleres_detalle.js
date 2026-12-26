import { useState } from 'react'
import PropTypes from 'prop-types'
import {
  CAlert,
  CBadge,
  CButton,
  CCard,
  CCardBody,
  CCardHeader,
  CCardSubtitle,
  CCol,
  CCollapse,
  CContainer,
  CForm,
  CFormInput,
  CFormLabel,
  CFormSelect,
  CFormTextarea,
  CInputGroup,
  CInputGroupText,
  CProgress,
  CProgressBar,
  CRow,
  CSpinner,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import {
  cilArrowLeft,
  cilBook,
  cilCalendar,
  cilCheckCircle,
  cilClock,
  cilDescription,
  cilExternalLink,
  cilGroup,
  cilInfo,
  cilInstitution,
  cilLayers,
  cilLink,
  cilListNumbered,
  cilPencil,
  cilPeople,
  cilPlus,
  cilReload,
  cilScreenDesktop,
  cilTask,
  cilUser,
  cilWarning,
  cilXCircle,
} from '@coreui/icons'
import {
  ESTADO_INICIAL_CLASE,
  HORA_MAX_CLASE,
  HORA_MIN_CLASE,
  MODALIDADES_CLASE,
  TRANSICIONES_CLASE,
  TRANSICIONES_CURSO_TALLER,
  calcular_metricas_cupos,
  es_clase_valida,
  formatear_area,
  formatear_audiencia,
  formatear_estado_clase,
  formatear_estado_curso_taller,
  formatear_estado_curso_taller_corto,
  formatear_fecha_corta,
  formatear_hora_corta,
  formatear_modalidad,
  hoy_local_iso,
  normalizar_fecha_input,
  normalizar_hora_input,
  obtener_clase_badge_clase,
  obtener_clase_badge_estado,
  obtener_siguiente_numero_clase,
} from './cursos_talleres_constantes.js'
import Cursos_talleres_inscripcion from './cursos_talleres_inscripcion.js'

const obtener_etiqueta_transicion_curso = (estado_actual, estado_destino) => {
  if (estado_actual === 'pendiente' && estado_destino === 'aprobado') return 'Aprobar'
  if (estado_actual === 'pendiente' && estado_destino === 'rechazado') return 'Rechazar'
  if (estado_destino === 'aprobado') return 'Aprobar'
  if (estado_destino === 'rechazado') return 'Rechazar'
  if (estado_destino === 'inactivo') return 'Inactivar'
  if (estado_destino === 'pendiente') return 'Volver a pendiente'
  if (estado_destino === 'en_curso') return 'Iniciar curso/taller'
  if (estado_destino === 'culminado') return 'Culminar'
  if (estado_destino === 'cancelado') return 'Cancelar'
  return formatear_estado_curso_taller_corto(estado_destino)
}

const obtener_descripcion_confirmacion_curso = (estado_actual, estado_destino) => {
  if (estado_actual === 'pendiente' && estado_destino === 'aprobado') {
    return '¿Confirmas aprobar este curso/taller? Pasará a estado aprobado y será visible para todos los usuarios.'
  }
  if (estado_actual === 'pendiente' && estado_destino === 'rechazado') {
    return '¿Confirmas rechazar este curso/taller? Esta acción es definitiva y no se podrá revertir.'
  }
  if (estado_destino === 'cancelado') {
    return '¿Confirmas cancelar este curso/taller? Esta acción es definitiva.'
  }
  if (estado_destino === 'culminado') {
    return '¿Confirmas marcar este curso/taller como culminado? Esta acción es definitiva.'
  }
  return `¿Confirmas cambiar el estado del curso/taller a "${formatear_estado_curso_taller(estado_destino)}"?`
}

const obtener_etiqueta_transicion_clase = (estado_destino) => {
  if (estado_destino === 'en_curso') return 'Iniciar'
  if (estado_destino === 'culminada') return 'Culminar'
  if (estado_destino === 'cancelada') return 'Cancelar'
  return formatear_estado_clase(estado_destino)
}

const Cursos_talleres_detalle = ({
  curso_taller,
  clases,
  instituciones,
  cargando_detalle,
  cargando_clases,
  cargando_instituciones,
  cargando_accion,
  es_admin,
  puede_gestionar_clases,
  rol,
  usuario_id,
  inscripciones_propias,
  menores_propios,
  on_inscribir,
  on_volver,
  on_recargar,
  on_editar_curso_taller,
  on_cambiar_estado_curso_taller,
  on_crear_clase,
  on_editar_clase,
  on_cambiar_estado_clase,
  on_notificacion,
}) => {
  // Edición inline del curso/taller (solo borrador o inactivo)
  const [editando_curso, set_editando_curso] = useState(false)
  const [datos_editar_curso, set_datos_editar_curso] = useState({
    nombre: '',
    descripcion: '',
    total_horas: '',
  })

  // Confirmación inline para cambios de estado del curso/taller
  const [estado_curso_confirmar, set_estado_curso_confirmar] = useState('')

  // Formulario inline para agregar / editar clases y horarios
  const [form_clase_abierto, set_form_clase_abierto] = useState(false)
  const [clase_editando, set_clase_editando] = useState(null)
  const [datos_clase, set_datos_clase] = useState(ESTADO_INICIAL_CLASE)

  // Confirmación inline para cancelar una clase
  const [clase_cancelar_id, set_clase_cancelar_id] = useState('')

  const clases_validas = Array.isArray(clases) ? clases.filter(es_clase_valida) : []
  const tiene_clases = clases_validas.length > 0

  const estado_actual = curso_taller?.estado || ''
  const es_pendiente = estado_actual === 'pendiente'
  const es_estado_terminal = ['culminado', 'cancelado', 'rechazado'].includes(estado_actual)
  const puede_editar_curso = es_admin && ['pendiente', 'inactivo'].includes(estado_actual)
  const puede_agregar_clases = puede_gestionar_clases && !es_estado_terminal
  const puede_aprobar_o_rechazar =
    es_admin && es_pendiente && tiene_clases && !cargando_clases && !cargando_detalle

  const metricas_cupos = calcular_metricas_cupos(
    curso_taller?.cupos_totales,
    curso_taller?.cupos_disponibles,
  )

  const transiciones_curso = TRANSICIONES_CURSO_TALLER[estado_actual] || []

  //-------------------------- EDICIÓN DE CURSO/TALLER --------------------------
  const alternar_edicion_curso = () => {
    on_notificacion(null)
    if (editando_curso) {
      set_editando_curso(false)
      return
    }
    set_datos_editar_curso({
      nombre: curso_taller?.nombre || '',
      descripcion: curso_taller?.descripcion || '',
      total_horas:
        curso_taller?.total_horas !== undefined && curso_taller?.total_horas !== null
          ? String(curso_taller.total_horas)
          : '0',
    })
    set_editando_curso(true)
  }

  const manejar_cambio_editar_curso = (e) => {
    const { name, value } = e.target
    set_datos_editar_curso((prev) => ({ ...prev, [name]: value }))
  }

  const guardar_edicion_curso = async (e) => {
    e.preventDefault()
    if (!curso_taller || cargando_accion) return
    const actualizado = await on_editar_curso_taller(curso_taller.id, datos_editar_curso)
    if (actualizado) {
      set_editando_curso(false)
    }
  }

  //-------------------------- CAMBIO DE ESTADO CURSO ---------------------------
  const solicitar_estado_curso = (nuevo_estado) => {
    on_notificacion(null)
    set_estado_curso_confirmar(nuevo_estado)
  }

  const cancelar_confirmacion_curso = () => {
    set_estado_curso_confirmar('')
  }

  const confirmar_estado_curso = async () => {
    if (!curso_taller || !estado_curso_confirmar || cargando_accion) return
    const ok = await on_cambiar_estado_curso_taller(curso_taller.id, estado_curso_confirmar)
    if (ok) {
      set_estado_curso_confirmar('')
      set_editando_curso(false)
    }
  }

  //-------------------------- CLASES Y HORARIOS --------------------------------
  const abrir_form_nueva_clase = () => {
    on_notificacion(null)
    if (form_clase_abierto && !clase_editando) {
      set_form_clase_abierto(false)
      return
    }
    set_clase_editando(null)
    set_datos_clase({
      ...ESTADO_INICIAL_CLASE,
      numero_clase: String(obtener_siguiente_numero_clase(clases)),
    })
    set_form_clase_abierto(true)
  }

  const abrir_form_editar_clase = (clase) => {
    on_notificacion(null)
    const institucion_encontrada = clase.institucion
      ? instituciones.find((inst) => inst.nombre === clase.institucion)
      : null

    set_clase_editando({
      ...clase,
      institucion_id_inicial: institucion_encontrada?.id || '',
    })
    set_datos_clase({
      numero_clase: String(clase.numero_clase ?? ''),
      titulo: clase.titulo || '',
      descripcion: clase.descripcion || '',
      fecha: normalizar_fecha_input(clase.fecha),
      hora_inicio: normalizar_hora_input(clase.hora_inicio),
      hora_fin: normalizar_hora_input(clase.hora_fin),
      modalidad: clase.modalidad || 'presencial',
      institucion_id: institucion_encontrada?.id || '',
      enlace_acceso: clase.enlace_acceso || '',
    })
    set_form_clase_abierto(true)
  }

  const cerrar_form_clase = () => {
    set_form_clase_abierto(false)
    set_clase_editando(null)
    set_datos_clase(ESTADO_INICIAL_CLASE)
  }

  const manejar_cambio_clase = (e) => {
    const { name, value } = e.target
    set_datos_clase((prev) => ({ ...prev, [name]: value }))
  }

  const seleccionar_modalidad_clase = (modalidad) => {
    on_notificacion(null)
    set_datos_clase((prev) => ({
      ...prev,
      modalidad,
      institucion_id: modalidad === 'virtual' ? '' : prev.institucion_id,
      enlace_acceso: modalidad === 'presencial' ? '' : prev.enlace_acceso,
    }))
  }

  const guardar_clase = async (e) => {
    e.preventDefault()
    if (!curso_taller || cargando_accion) return

    let ok
    if (clase_editando) {
      ok = await on_editar_clase(clase_editando, datos_clase)
    } else {
      ok = await on_crear_clase(curso_taller.id, datos_clase)
    }

    if (ok) {
      cerrar_form_clase()
    }
  }

  const manejar_cambio_estado_clase = async (clase, nuevo_estado) => {
    if (cargando_accion) return
    if (nuevo_estado === 'cancelada' && clase_cancelar_id !== clase.id) {
      on_notificacion(null)
      set_clase_cancelar_id(clase.id)
      return
    }
    const ok = await on_cambiar_estado_clase(clase.id, nuevo_estado)
    if (ok) {
      set_clase_cancelar_id('')
    }
  }

  if (!curso_taller) {
    return (
      <CCard className="cursos_talleres_card border-0">
        <CCardBody className="cursos_talleres_estado_vacio">
          <p className="cursos_talleres_estado_texto m-0">
            Selecciona un curso/taller para ver su detalle.
          </p>
          <CButton
            type="button"
            className="cursos_talleres_btn_secundario mt-3"
            onClick={on_volver}
          >
            <CIcon icon={cilArrowLeft} size="sm" />
            Volver al listado
          </CButton>
        </CCardBody>
      </CCard>
    )
  }

  return (
    <CContainer fluid className="p-0 d-flex flex-column gap-3">
      {/* Tarjeta principal de detalle */}
      <CCard className="cursos_talleres_card border-0">
        <CCardHeader className="cursos_talleres_card_header">
          <CRow className="align-items-center g-3">
            <CCol xs={12} lg={8}>
              <CRow className="align-items-center g-2">
                <CCol xs="auto">
                  <CButton
                    type="button"
                    className="cursos_talleres_btn_secundario cursos_talleres_btn_sm"
                    onClick={on_volver}
                    disabled={cargando_accion}
                  >
                    <CIcon icon={cilArrowLeft} size="sm" />
                    Volver al catálogo
                  </CButton>
                </CCol>
                <CCol xs="auto">
                  <CBadge
                    className={`cursos_talleres_badge_estado ${obtener_clase_badge_estado(estado_actual)}`}
                  >
                    <span className="cursos_talleres_badge_estado_punto" aria-hidden="true" />
                    {formatear_estado_curso_taller(estado_actual)}
                  </CBadge>
                </CCol>
              </CRow>

              <h2 className="cursos_talleres_detalle_titulo mt-2">{curso_taller.nombre}</h2>
            </CCol>

            <CCol xs={12} lg={4} className="d-flex flex-wrap gap-2 justify-content-lg-end">
              {puede_editar_curso && (
                <CButton
                  type="button"
                  className={
                    editando_curso
                      ? 'cursos_talleres_btn_primario cursos_talleres_btn_sm'
                      : 'cursos_talleres_btn_secundario cursos_talleres_btn_sm'
                  }
                  onClick={alternar_edicion_curso}
                  disabled={cargando_accion || cargando_detalle}
                >
                  <CIcon icon={cilPencil} size="sm" />
                  {editando_curso ? 'Cerrar edición' : 'Editar datos'}
                </CButton>
              )}

              <CButton
                type="button"
                className="cursos_talleres_filtro_icono_btn"
                onClick={on_recargar}
                disabled={cargando_detalle || cargando_clases || cargando_accion}
                title="Recargar detalle y clases"
                aria-label="Recargar detalle del curso/taller"
              >
                <CIcon icon={cilReload} size="sm" />
              </CButton>
            </CCol>
          </CRow>
        </CCardHeader>

        <CCardBody className="cursos_talleres_card_body">
          {cargando_detalle ? (
            <CRow className="py-4">
              <CCol
                xs={12}
                className="d-flex flex-column align-items-center justify-content-center gap-2"
              >
                <CSpinner color="primary" />
                <span className="cursos_talleres_estado_texto">
                  Cargando información del curso/taller...
                </span>
              </CCol>
            </CRow>
          ) : (
            <>
              {/* Formulario inline de edición de datos básicos */}
              {puede_editar_curso && (
                <CCollapse visible={editando_curso}>
                  <CCard className="cursos_talleres_clase_form_card border-0 mb-4">
                    <CCardBody className="cursos_talleres_subcard_body">
                      <CCardSubtitle as="h4" className="cursos_talleres_form_seccion_titulo mb-3">
                        Editar datos del curso/taller
                      </CCardSubtitle>
                      <CForm onSubmit={guardar_edicion_curso} noValidate>
                        <CRow className="g-3">
                          <CCol md={8}>
                            <CFormLabel
                              className="cursos_talleres_form_label"
                              htmlFor="edit_ct_nombre"
                            >
                              Nombre *
                            </CFormLabel>
                            <CInputGroup className="cursos_talleres_input_group">
                              <CInputGroupText>
                                <CIcon icon={cilBook} />
                              </CInputGroupText>
                              <CFormInput
                                id="edit_ct_nombre"
                                name="nombre"
                                maxLength={150}
                                value={datos_editar_curso.nombre}
                                onChange={manejar_cambio_editar_curso}
                                disabled={cargando_accion}
                              />
                            </CInputGroup>
                          </CCol>

                          <CCol md={4}>
                            <CFormLabel
                              className="cursos_talleres_form_label"
                              htmlFor="edit_ct_total_horas"
                            >
                              Total de horas
                            </CFormLabel>
                            <CInputGroup className="cursos_talleres_input_group">
                              <CInputGroupText>
                                <CIcon icon={cilClock} />
                              </CInputGroupText>
                              <CFormInput
                                id="edit_ct_total_horas"
                                type="number"
                                inputMode="numeric"
                                name="total_horas"
                                min={0}
                                max={10000}
                                value={datos_editar_curso.total_horas}
                                onChange={manejar_cambio_editar_curso}
                                disabled={cargando_accion}
                              />
                            </CInputGroup>
                          </CCol>

                          <CCol xs={12}>
                            <CFormLabel
                              className="cursos_talleres_form_label"
                              htmlFor="edit_ct_descripcion"
                            >
                              Descripción
                            </CFormLabel>
                            <CInputGroup className="cursos_talleres_input_group">
                              <CInputGroupText>
                                <CIcon icon={cilDescription} />
                              </CInputGroupText>
                              <CFormTextarea
                                id="edit_ct_descripcion"
                                name="descripcion"
                                rows={2}
                                maxLength={1000}
                                value={datos_editar_curso.descripcion}
                                onChange={manejar_cambio_editar_curso}
                                disabled={cargando_accion}
                              />
                            </CInputGroup>
                          </CCol>

                          <CCol xs={12} className="d-flex justify-content-end gap-2">
                            <CButton
                              type="button"
                              className="cursos_talleres_btn_secundario cursos_talleres_btn_sm"
                              onClick={() => set_editando_curso(false)}
                              disabled={cargando_accion}
                            >
                              Cancelar
                            </CButton>
                            <CButton
                              type="submit"
                              className="cursos_talleres_btn_primario cursos_talleres_btn_sm"
                              disabled={cargando_accion}
                            >
                              {cargando_accion ? (
                                <>
                                  <CSpinner size="sm" />
                                  Guardando...
                                </>
                              ) : (
                                'Guardar cambios'
                              )}
                            </CButton>
                          </CCol>
                        </CRow>
                      </CForm>
                    </CCardBody>
                  </CCard>
                </CCollapse>
              )}

              {/* Cuerpo principal del detalle: Datos a la izquierda, Cupos y Revisión a la derecha */}
              <CRow className="g-4">
                <CCol xs={12} lg={7} xl={8} className="d-flex flex-column gap-3">
                  <CCard className="cursos_talleres_subcard border-0">
                    <CCardBody className="cursos_talleres_subcard_body">
                      <h4 className="cursos_talleres_subcard_titulo">
                        <CIcon icon={cilDescription} size="sm" />
                        Descripción del curso/taller
                      </h4>
                      <p className="cursos_talleres_detalle_descripcion">
                        {curso_taller.descripcion || 'Sin descripción registrada.'}
                      </p>
                    </CCardBody>
                  </CCard>

                  <CRow className="g-3">
                    <CCol xs={12} sm={6}>
                      <CCard className="cursos_talleres_dato_card border-0 h-100">
                        <CCardBody className="cursos_talleres_dato_card_body">
                          <span className="cursos_talleres_dato_icono" aria-hidden="true">
                            <CIcon icon={cilLayers} />
                          </span>
                          <span>
                            <span className="cursos_talleres_dato_label">Área temática</span>
                            <span className="cursos_talleres_dato_valor">
                              {formatear_area(curso_taller.area)}
                            </span>
                          </span>
                        </CCardBody>
                      </CCard>
                    </CCol>

                    <CCol xs={12} sm={6}>
                      <CCard className="cursos_talleres_dato_card border-0 h-100">
                        <CCardBody className="cursos_talleres_dato_card_body">
                          <span
                            className="cursos_talleres_dato_icono cursos_talleres_dato_icono--verde"
                            aria-hidden="true"
                          >
                            <CIcon icon={cilGroup} />
                          </span>
                          <span>
                            <span className="cursos_talleres_dato_label">Dirigido a</span>
                            <span className="cursos_talleres_dato_valor">
                              {formatear_audiencia(curso_taller.dirigido_a)}
                            </span>
                          </span>
                        </CCardBody>
                      </CCard>
                    </CCol>

                    <CCol xs={12} sm={6}>
                      <CCard className="cursos_talleres_dato_card border-0 h-100">
                        <CCardBody className="cursos_talleres_dato_card_body">
                          <span className="cursos_talleres_dato_icono" aria-hidden="true">
                            <CIcon icon={cilClock} />
                          </span>
                          <span>
                            <span className="cursos_talleres_dato_label">Duración total</span>
                            <span className="cursos_talleres_dato_valor">
                              {curso_taller.total_horas ?? 0} horas
                            </span>
                          </span>
                        </CCardBody>
                      </CCard>
                    </CCol>

                    <CCol xs={12} sm={6}>
                      <CCard className="cursos_talleres_dato_card border-0 h-100">
                        <CCardBody className="cursos_talleres_dato_card_body">
                          <span
                            className="cursos_talleres_dato_icono cursos_talleres_dato_icono--verde"
                            aria-hidden="true"
                          >
                            <CIcon icon={cilUser} />
                          </span>
                          <span>
                            <span className="cursos_talleres_dato_label">Registrado por</span>
                            <span className="cursos_talleres_dato_valor">
                              {curso_taller.creado_por_usuario || 'No especificado'}
                            </span>
                          </span>
                        </CCardBody>
                      </CCard>
                    </CCol>
                  </CRow>
                </CCol>

                <CCol xs={12} lg={5} xl={4} className="d-flex flex-column gap-3">
                  {/* Tarjeta de cupos */}
                  <CCard className="cursos_talleres_subcard border-0">
                    <CCardBody className="cursos_talleres_subcard_body">
                      <h4 className="cursos_talleres_subcard_titulo">
                        <CIcon icon={cilPeople} size="sm" />
                        Disponibilidad de cupos
                      </h4>

                      <CRow className="align-items-baseline justify-content-between g-2 mb-2">
                        <CCol xs="auto">
                          <span className="cursos_talleres_cupos_grande">
                            {metricas_cupos.disponibles}
                          </span>
                          <span className="cursos_talleres_cupos_total">
                            {' '}
                            / {metricas_cupos.totales} disponibles
                          </span>
                        </CCol>
                        <CCol xs="auto">
                          <CBadge className="cursos_talleres_contador_badge">
                            {metricas_cupos.porcentaje_ocupacion}% ocupado
                          </CBadge>
                        </CCol>
                      </CRow>

                      <CProgress className="cursos_talleres_cupos_progreso mb-2">
                        <CProgressBar
                          value={metricas_cupos.porcentaje_ocupacion}
                          color={metricas_cupos.disponibles === 0 ? 'danger' : 'info'}
                        />
                      </CProgress>

                      <p className="cursos_talleres_cupos_sub">
                        Inscritos confirmados: <strong>{metricas_cupos.ocupados}</strong> de{' '}
                        <strong>{metricas_cupos.totales}</strong> cupos totales.
                      </p>
                    </CCardBody>
                  </CCard>

                  {/* Flujo de inscripción (usuarios normales y administradores) */}
                  <Cursos_talleres_inscripcion
                    curso_taller={curso_taller}
                    rol={rol}
                    usuario_id={usuario_id}
                    inscripciones_propias={inscripciones_propias}
                    menores_propios={menores_propios}
                    cargando_accion={cargando_accion}
                    on_inscribir={on_inscribir}
                    on_notificacion={on_notificacion}
                  />

                  {/* Panel de revisión / aprobación / gestión de estado (solo administradores) */}
                  {es_admin && (
                    <CCard className="cursos_talleres_subcard border-0">
                      <CCardBody className="cursos_talleres_subcard_body">
                        <CRow className="align-items-center justify-content-between g-2 mb-2">
                          <CCol xs="auto">
                            <h4 className="cursos_talleres_subcard_titulo m-0">
                              <CIcon icon={cilTask} size="sm" />
                              Revisión y estado
                            </h4>
                          </CCol>
                          <CCol xs="auto">
                            <CBadge className="cursos_talleres_contador_badge">
                              {clases_validas.length}{' '}
                              {clases_validas.length === 1 ? 'clase activa' : 'clases activas'}
                            </CBadge>
                          </CCol>
                        </CRow>

                        {es_pendiente ? (
                          <>
                            <CAlert
                              color={tiene_clases ? 'info' : 'warning'}
                              className="cursos_talleres_nota_alerta mb-3"
                            >
                              <CIcon
                                icon={tiene_clases ? cilInfo : cilWarning}
                                size="sm"
                                className="me-1"
                              />
                              {tiene_clases
                                ? 'Las clases y horarios están definidos. Ya puedes aprobar (visible para todos los usuarios) o rechazar este curso/taller.'
                                : 'Agrega al menos una clase y horario activo para habilitar la aprobación o el rechazo del curso/taller.'}
                            </CAlert>

                            <CRow className="g-2">
                              <CCol xs={6}>
                                <CButton
                                  type="button"
                                  className="cursos_talleres_btn_exito w-100"
                                  onClick={() => solicitar_estado_curso('aprobado')}
                                  disabled={!puede_aprobar_o_rechazar || cargando_accion}
                                  title={
                                    tiene_clases
                                      ? 'Aprobar y publicar curso/taller'
                                      : 'Debes agregar al menos una clase y horario primero'
                                  }
                                >
                                  <CIcon icon={cilCheckCircle} size="sm" />
                                  Aprobar
                                </CButton>
                              </CCol>

                              <CCol xs={6}>
                                <CButton
                                  type="button"
                                  className="cursos_talleres_btn_peligro w-100"
                                  onClick={() => solicitar_estado_curso('rechazado')}
                                  disabled={!puede_aprobar_o_rechazar || cargando_accion}
                                  title={
                                    tiene_clases
                                      ? 'Rechazar curso/taller'
                                      : 'Debes agregar al menos una clase y horario primero'
                                  }
                                >
                                  <CIcon icon={cilXCircle} size="sm" />
                                  Rechazar
                                </CButton>
                              </CCol>
                            </CRow>
                          </>
                        ) : es_estado_terminal ? (
                          <CAlert color="secondary" className="cursos_talleres_nota_alerta">
                            Este curso/taller se encuentra en estado final (
                            <strong>{formatear_estado_curso_taller(estado_actual)}</strong>) y no
                            admite nuevos cambios de estado.
                          </CAlert>
                        ) : (
                          <>
                            <p className="cursos_talleres_cupos_sub mb-3">
                              Acciones disponibles según el estado actual del curso/taller:
                            </p>

                            <CRow className="g-2">
                              {transiciones_curso.map((estado_destino) => {
                                const requiere_clases = estado_destino === 'aprobado' && !tiene_clases
                                const clase_btn =
                                  estado_destino === 'aprobado' || estado_destino === 'culminado'
                                    ? 'cursos_talleres_btn_exito'
                                    : estado_destino === 'cancelado' || estado_destino === 'rechazado'
                                      ? 'cursos_talleres_btn_peligro'
                                      : estado_destino === 'en_curso'
                                        ? 'cursos_talleres_btn_primario'
                                        : 'cursos_talleres_btn_secundario'

                                return (
                                  <CCol xs={12} key={estado_destino}>
                                    <CButton
                                      type="button"
                                      className={`${clase_btn} cursos_talleres_btn_sm w-100`}
                                      onClick={() => solicitar_estado_curso(estado_destino)}
                                      disabled={
                                        cargando_accion || cargando_clases || requiere_clases
                                      }
                                      title={
                                        requiere_clases
                                          ? 'Debes registrar al menos una clase activa antes de aprobar'
                                          : undefined
                                      }
                                    >
                                      {obtener_etiqueta_transicion_curso(
                                        estado_actual,
                                        estado_destino,
                                      )}
                                    </CButton>
                                  </CCol>
                                )
                              })}
                            </CRow>
                          </>
                        )}

                        {estado_curso_confirmar && (
                          <CAlert
                            color={
                              ['cancelado', 'rechazado'].includes(estado_curso_confirmar)
                                ? 'danger'
                                : 'info'
                            }
                            className="cursos_talleres_confirmacion_alerta"
                          >
                            <p className="mb-2">
                              {obtener_descripcion_confirmacion_curso(
                                estado_actual,
                                estado_curso_confirmar,
                              )}
                            </p>
                            <CRow className="g-2">
                              <CCol xs={6}>
                                <CButton
                                  type="button"
                                  className="cursos_talleres_btn_secundario cursos_talleres_btn_sm w-100"
                                  onClick={cancelar_confirmacion_curso}
                                  disabled={cargando_accion}
                                >
                                  Cancelar
                                </CButton>
                              </CCol>
                              <CCol xs={6}>
                                <CButton
                                  type="button"
                                  className={`${
                                    ['cancelado', 'rechazado'].includes(estado_curso_confirmar)
                                      ? 'cursos_talleres_btn_peligro'
                                      : 'cursos_talleres_btn_exito'
                                  } cursos_talleres_btn_sm w-100`}
                                  onClick={confirmar_estado_curso}
                                  disabled={cargando_accion}
                                >
                                  {cargando_accion ? (
                                    <CSpinner size="sm" />
                                  ) : (
                                    'Confirmar'
                                  )}
                                </CButton>
                              </CCol>
                            </CRow>
                          </CAlert>
                        )}
                      </CCardBody>
                    </CCard>
                  )}
                </CCol>
              </CRow>
            </>
          )}
        </CCardBody>
      </CCard>

      {/* Tarjeta de Clases y Horarios */}
      <CCard className="cursos_talleres_card border-0">
        <CCardHeader className="cursos_talleres_card_header">
          <CRow className="align-items-center g-2">
            <CCol xs={12} sm={7}>
              <h3 className="cursos_talleres_card_titulo">Clases y horarios</h3>
            </CCol>

            <CCol xs={12} sm={5} className="d-flex flex-wrap align-items-center gap-2 justify-content-sm-end">
              <CBadge className="cursos_talleres_contador_badge">Total: {clases.length}</CBadge>
              {puede_agregar_clases && (
                <CButton
                  type="button"
                  className="cursos_talleres_btn_primario cursos_talleres_btn_sm"
                  onClick={abrir_form_nueva_clase}
                  disabled={cargando_accion || cargando_detalle}
                >
                  <CIcon icon={cilPlus} size="sm" />
                  {form_clase_abierto && !clase_editando
                    ? 'Ocultar formulario'
                    : 'Agregar clase y horario'}
                </CButton>
              )}
            </CCol>
          </CRow>
        </CCardHeader>

        <CCardBody className="cursos_talleres_card_body">
          {/* Formulario colapsable para crear o editar una clase y su horario */}
          {puede_agregar_clases && (
            <CCollapse visible={form_clase_abierto}>
              <CCard className="cursos_talleres_clase_form_card border-0 mb-4">
                <CCardBody className="cursos_talleres_subcard_body">
                  <CRow className="align-items-center justify-content-between g-2 mb-3">
                    <CCol xs="auto">
                      <CCardSubtitle as="h4" className="cursos_talleres_form_seccion_titulo m-0">
                        {clase_editando
                          ? `Editar clase #${clase_editando.numero_clase}`
                          : 'Nueva clase y horario'}
                      </CCardSubtitle>
                    </CCol>
                    <CCol xs="auto">
                      <CButton
                        type="button"
                        className="cursos_talleres_btn_secundario cursos_talleres_btn_sm"
                        onClick={cerrar_form_clase}
                        disabled={cargando_accion}
                      >
                        Cancelar
                      </CButton>
                    </CCol>
                  </CRow>

                  <CForm onSubmit={guardar_clase} noValidate>
                    <CRow className="g-3">
                      <CCol xs={12} sm={4} md={3}>
                        <CFormLabel
                          className="cursos_talleres_form_label"
                          htmlFor="clase_numero_clase"
                        >
                          N° de clase *
                        </CFormLabel>
                        <CInputGroup className="cursos_talleres_input_group">
                          <CInputGroupText>
                            <CIcon icon={cilListNumbered} />
                          </CInputGroupText>
                          <CFormInput
                            id="clase_numero_clase"
                            type="number"
                            inputMode="numeric"
                            name="numero_clase"
                            min={1}
                            max={10000}
                            placeholder="1"
                            value={datos_clase.numero_clase}
                            onChange={manejar_cambio_clase}
                            disabled={cargando_accion}
                          />
                        </CInputGroup>
                      </CCol>

                      <CCol xs={12} sm={8} md={9}>
                        <CFormLabel className="cursos_talleres_form_label" htmlFor="clase_titulo">
                          Título de la clase *
                        </CFormLabel>
                        <CInputGroup className="cursos_talleres_input_group">
                          <CInputGroupText>
                            <CIcon icon={cilBook} />
                          </CInputGroupText>
                          <CFormInput
                            id="clase_titulo"
                            name="titulo"
                            maxLength={200}
                            placeholder="Ej: Introducción a componentes y sensores"
                            value={datos_clase.titulo}
                            onChange={manejar_cambio_clase}
                            disabled={cargando_accion}
                          />
                        </CInputGroup>
                      </CCol>

                      <CCol xs={12} md={4}>
                        <CFormLabel className="cursos_talleres_form_label" htmlFor="clase_fecha">
                          Fecha *
                        </CFormLabel>
                        <CInputGroup className="cursos_talleres_input_group">
                          <CInputGroupText>
                            <CIcon icon={cilCalendar} />
                          </CInputGroupText>
                          <CFormInput
                            id="clase_fecha"
                            type="date"
                            name="fecha"
                            min={hoy_local_iso()}
                            value={datos_clase.fecha}
                            onChange={manejar_cambio_clase}
                            disabled={cargando_accion}
                          />
                        </CInputGroup>
                      </CCol>

                      <CCol xs={12} sm={6} md={4}>
                        <CFormLabel
                          className="cursos_talleres_form_label"
                          htmlFor="clase_hora_inicio"
                        >
                          Hora de inicio *
                        </CFormLabel>
                        <CInputGroup className="cursos_talleres_input_group">
                          <CInputGroupText>
                            <CIcon icon={cilClock} />
                          </CInputGroupText>
                          <CFormInput
                            id="clase_hora_inicio"
                            type="time"
                            name="hora_inicio"
                            min={HORA_MIN_CLASE}
                            max={HORA_MAX_CLASE}
                            value={datos_clase.hora_inicio}
                            onChange={manejar_cambio_clase}
                            disabled={cargando_accion}
                          />
                        </CInputGroup>
                      </CCol>

                      <CCol xs={12} sm={6} md={4}>
                        <CFormLabel
                          className="cursos_talleres_form_label"
                          htmlFor="clase_hora_fin"
                        >
                          Hora de fin *
                        </CFormLabel>
                        <CInputGroup className="cursos_talleres_input_group">
                          <CInputGroupText>
                            <CIcon icon={cilClock} />
                          </CInputGroupText>
                          <CFormInput
                            id="clase_hora_fin"
                            type="time"
                            name="hora_fin"
                            min={datos_clase.hora_inicio || HORA_MIN_CLASE}
                            max={HORA_MAX_CLASE}
                            value={datos_clase.hora_fin}
                            onChange={manejar_cambio_clase}
                            disabled={cargando_accion}
                          />
                        </CInputGroup>
                      </CCol>

                      <CCol xs={12} md={4}>
                        <span className="cursos_talleres_form_label">Modalidad *</span>
                        <CRow className="g-2">
                          {MODALIDADES_CLASE.map((mod) => {
                            const activa = datos_clase.modalidad === mod.value
                            return (
                              <CCol xs="auto" key={mod.value}>
                                <CButton
                                  type="button"
                                  size="sm"
                                  className={`cursos_talleres_chip_btn ${
                                    activa ? 'cursos_talleres_chip_btn--activo' : ''
                                  }`}
                                  onClick={() => seleccionar_modalidad_clase(mod.value)}
                                  disabled={cargando_accion}
                                  aria-pressed={activa}
                                >
                                  {mod.label}
                                </CButton>
                              </CCol>
                            )
                          })}
                        </CRow>
                      </CCol>

                      {datos_clase.modalidad === 'presencial' ? (
                        <CCol xs={12} md={8}>
                          <CFormLabel
                            className="cursos_talleres_form_label"
                            htmlFor="clase_institucion_id"
                          >
                            Institución / Sede (opcional)
                          </CFormLabel>
                          <CInputGroup className="cursos_talleres_input_group">
                            <CInputGroupText>
                              {cargando_instituciones ? (
                                <CSpinner size="sm" />
                              ) : (
                                <CIcon icon={cilInstitution} />
                              )}
                            </CInputGroupText>
                            <CFormSelect
                              id="clase_institucion_id"
                              name="institucion_id"
                              value={datos_clase.institucion_id}
                              onChange={manejar_cambio_clase}
                              disabled={cargando_accion || cargando_instituciones}
                            >
                              <option value="">Sin sede específica</option>
                              {instituciones.map((inst) => (
                                <option key={inst.id} value={inst.id}>
                                  {inst.nombre}
                                </option>
                              ))}
                            </CFormSelect>
                          </CInputGroup>
                        </CCol>
                      ) : (
                        <CCol xs={12} md={8}>
                          <CFormLabel
                            className="cursos_talleres_form_label"
                            htmlFor="clase_enlace_acceso"
                          >
                            Enlace de acceso *
                          </CFormLabel>
                          <CInputGroup className="cursos_talleres_input_group">
                            <CInputGroupText>
                              <CIcon icon={cilLink} />
                            </CInputGroupText>
                            <CFormInput
                              id="clase_enlace_acceso"
                              type="url"
                              name="enlace_acceso"
                              maxLength={500}
                              placeholder="https://meet.fundacite.gob.ve/sala-clase"
                              value={datos_clase.enlace_acceso}
                              onChange={manejar_cambio_clase}
                              disabled={cargando_accion}
                            />
                          </CInputGroup>
                        </CCol>
                      )}

                      <CCol xs={12}>
                        <CFormLabel
                          className="cursos_talleres_form_label"
                          htmlFor="clase_descripcion"
                        >
                          Descripción / Temario (opcional)
                        </CFormLabel>
                        <CInputGroup className="cursos_talleres_input_group">
                          <CInputGroupText>
                            <CIcon icon={cilDescription} />
                          </CInputGroupText>
                          <CFormTextarea
                            id="clase_descripcion"
                            name="descripcion"
                            rows={2}
                            maxLength={1000}
                            placeholder="Contenido o actividades planificadas para esta sesión..."
                            value={datos_clase.descripcion}
                            onChange={manejar_cambio_clase}
                            disabled={cargando_accion}
                          />
                        </CInputGroup>
                      </CCol>

                      <CCol xs={12} className="d-flex justify-content-end gap-2">
                        <CButton
                          type="button"
                          className="cursos_talleres_btn_secundario cursos_talleres_btn_sm"
                          onClick={cerrar_form_clase}
                          disabled={cargando_accion}
                        >
                          Cancelar
                        </CButton>
                        <CButton
                          type="submit"
                          className="cursos_talleres_btn_primario cursos_talleres_btn_sm"
                          disabled={cargando_accion}
                        >
                          {cargando_accion ? (
                            <>
                              <CSpinner size="sm" />
                              Guardando...
                            </>
                          ) : clase_editando ? (
                            'Guardar cambios'
                          ) : (
                            <>
                              <CIcon icon={cilPlus} size="sm" />
                              Registrar clase
                            </>
                          )}
                        </CButton>
                      </CCol>
                    </CRow>
                  </CForm>
                </CCardBody>
              </CCard>
            </CCollapse>
          )}

          {/* Listado de clases y horarios */}
          {cargando_clases ? (
            <CRow className="py-4">
              <CCol
                xs={12}
                className="d-flex flex-column align-items-center justify-content-center gap-2"
              >
                <CSpinner color="primary" />
                <span className="cursos_talleres_estado_texto">Cargando clases y horarios...</span>
              </CCol>
            </CRow>
          ) : clases.length === 0 ? (
            <CContainer fluid className="cursos_talleres_estado_vacio p-0">
              <span className="cursos_talleres_estado_vacio_icono" aria-hidden="true">
                <CIcon icon={cilCalendar} size="lg" />
              </span>
              <p className="cursos_talleres_estado_texto m-0">
                Este curso/taller aún no tiene clases ni horarios registrados.
              </p>
              {puede_agregar_clases && !form_clase_abierto && (
                <CButton
                  type="button"
                  className="cursos_talleres_btn_primario cursos_talleres_btn_sm mt-3"
                  onClick={abrir_form_nueva_clase}
                  disabled={cargando_accion}
                >
                  <CIcon icon={cilPlus} size="sm" />
                  Agregar primera clase
                </CButton>
              )}
            </CContainer>
          ) : (
            <CRow className="g-3">
              {clases.map((clase) => {
                const transiciones_clase = TRANSICIONES_CLASE[clase.estado] || []
                const es_cancelada = clase.estado === 'cancelada'
                const puede_editar_esta_clase =
                  puede_agregar_clases && clase.estado === 'pendiente'
                const confirmando_cancelar = clase_cancelar_id === clase.id

                return (
                  <CCol xs={12} key={clase.id}>
                    <CCard
                      className={`cursos_talleres_clase_card border-0 ${
                        es_cancelada ? 'cursos_talleres_clase_card--cancelada' : ''
                      }`}
                    >
                      <CCardBody className="cursos_talleres_clase_body">
                        <CRow className="align-items-start g-3">
                          <CCol xs="auto">
                            <span className="cursos_talleres_clase_num">
                              #{clase.numero_clase}
                            </span>
                          </CCol>

                          <CCol xs={12} md>
                            <CRow className="align-items-center g-2 mb-1">
                              <CCol xs="auto">
                                <h4 className="cursos_talleres_clase_titulo">{clase.titulo}</h4>
                              </CCol>
                              <CCol xs="auto">
                                <CBadge
                                  className={`cursos_talleres_badge_estado ${obtener_clase_badge_clase(
                                    clase.estado,
                                  )}`}
                                >
                                  <span
                                    className="cursos_talleres_badge_estado_punto"
                                    aria-hidden="true"
                                  />
                                  {formatear_estado_clase(clase.estado)}
                                </CBadge>
                              </CCol>
                              <CCol xs="auto">
                                <CBadge className="cursos_talleres_badge_area">
                                  <CIcon
                                    icon={
                                      clase.modalidad === 'virtual'
                                        ? cilScreenDesktop
                                        : cilInstitution
                                    }
                                    size="sm"
                                    className="me-1"
                                  />
                                  {formatear_modalidad(clase.modalidad)}
                                </CBadge>
                              </CCol>
                            </CRow>

                            <CRow className="g-2 mt-1">
                              <CCol xs="auto">
                                <span className="cursos_talleres_clase_meta">
                                  <CIcon icon={cilCalendar} size="sm" />
                                  {formatear_fecha_corta(clase.fecha)}
                                </span>
                              </CCol>

                              <CCol xs="auto">
                                <span className="cursos_talleres_clase_meta">
                                  <CIcon icon={cilClock} size="sm" />
                                  {formatear_hora_corta(clase.hora_inicio)} –{' '}
                                  {formatear_hora_corta(clase.hora_fin)}
                                </span>
                              </CCol>

                              {clase.modalidad === 'presencial' ? (
                                <CCol xs="auto">
                                  <span className="cursos_talleres_clase_meta">
                                    <CIcon icon={cilInstitution} size="sm" />
                                    {clase.institucion || 'Sede por definir'}
                                  </span>
                                </CCol>
                              ) : (
                                clase.enlace_acceso && (
                                  <CCol xs="auto">
                                    <span className="cursos_talleres_clase_meta">
                                      <CIcon icon={cilLink} size="sm" />
                                      <a
                                        href={clase.enlace_acceso}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="cursos_talleres_clase_enlace"
                                      >
                                        Enlace de clase
                                        <CIcon
                                          icon={cilExternalLink}
                                          size="sm"
                                          className="ms-1"
                                        />
                                      </a>
                                    </span>
                                  </CCol>
                                )
                              )}
                            </CRow>

                            {clase.descripcion && (
                              <p className="cursos_talleres_clase_desc">{clase.descripcion}</p>
                            )}
                          </CCol>

                          {puede_agregar_clases &&
                            (puede_editar_esta_clase || transiciones_clase.length > 0) && (
                              <CCol
                                xs={12}
                                md="auto"
                                className="d-flex flex-wrap gap-2 justify-content-md-end"
                              >
                                {puede_editar_esta_clase && (
                                  <CButton
                                    type="button"
                                    className="cursos_talleres_btn_secundario cursos_talleres_btn_sm"
                                    onClick={() => abrir_form_editar_clase(clase)}
                                    disabled={cargando_accion}
                                    title="Editar clase"
                                  >
                                    <CIcon icon={cilPencil} size="sm" />
                                    Editar
                                  </CButton>
                                )}

                                {transiciones_clase.map((nuevo_estado) => (
                                  <CButton
                                    key={nuevo_estado}
                                    type="button"
                                    className={`${
                                      nuevo_estado === 'cancelada'
                                        ? 'cursos_talleres_btn_peligro'
                                        : nuevo_estado === 'culminada'
                                          ? 'cursos_talleres_btn_exito'
                                          : 'cursos_talleres_btn_primario'
                                    } cursos_talleres_btn_sm`}
                                    onClick={() => manejar_cambio_estado_clase(clase, nuevo_estado)}
                                    disabled={cargando_accion}
                                  >
                                    {obtener_etiqueta_transicion_clase(nuevo_estado)}
                                  </CButton>
                                ))}
                              </CCol>
                            )}
                        </CRow>

                        {confirmando_cancelar && (
                          <CAlert color="danger" className="cursos_talleres_confirmacion_alerta">
                            <CRow className="align-items-center justify-content-between g-2">
                              <CCol xs={12} sm>
                                ¿Confirmas cancelar la clase{' '}
                                <strong>
                                  #{clase.numero_clase} — {clase.titulo}
                                </strong>
                                ?
                              </CCol>
                              <CCol xs={12} sm="auto" className="d-flex gap-2">
                                <CButton
                                  type="button"
                                  className="cursos_talleres_btn_secundario cursos_talleres_btn_sm"
                                  onClick={() => set_clase_cancelar_id('')}
                                  disabled={cargando_accion}
                                >
                                  No
                                </CButton>
                                <CButton
                                  type="button"
                                  className="cursos_talleres_btn_peligro cursos_talleres_btn_sm"
                                  onClick={() => manejar_cambio_estado_clase(clase, 'cancelada')}
                                  disabled={cargando_accion}
                                >
                                  {cargando_accion ? <CSpinner size="sm" /> : 'Sí, cancelar'}
                                </CButton>
                              </CCol>
                            </CRow>
                          </CAlert>
                        )}
                      </CCardBody>
                    </CCard>
                  </CCol>
                )
              })}
            </CRow>
          )}
        </CCardBody>
      </CCard>
    </CContainer>
  )
}

Cursos_talleres_detalle.propTypes = {
  curso_taller: PropTypes.shape({
    id: PropTypes.string.isRequired,
    nombre: PropTypes.string.isRequired,
    descripcion: PropTypes.string,
    area: PropTypes.string,
    dirigido_a: PropTypes.string,
    total_horas: PropTypes.number,
    cupos_totales: PropTypes.number,
    cupos_disponibles: PropTypes.number,
    estado: PropTypes.string,
    creado_por_usuario: PropTypes.string,
  }),
  clases: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      numero_clase: PropTypes.number,
      titulo: PropTypes.string,
      descripcion: PropTypes.string,
      fecha: PropTypes.string,
      hora_inicio: PropTypes.string,
      hora_fin: PropTypes.string,
      modalidad: PropTypes.string,
      institucion: PropTypes.string,
      enlace_acceso: PropTypes.string,
      estado: PropTypes.string,
    }),
  ).isRequired,
  instituciones: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      nombre: PropTypes.string.isRequired,
    }),
  ).isRequired,
  cargando_detalle: PropTypes.bool.isRequired,
  cargando_clases: PropTypes.bool.isRequired,
  cargando_instituciones: PropTypes.bool.isRequired,
  cargando_accion: PropTypes.bool.isRequired,
  es_admin: PropTypes.bool.isRequired,
  puede_gestionar_clases: PropTypes.bool.isRequired,
  rol: PropTypes.string,
  usuario_id: PropTypes.string,
  inscripciones_propias: PropTypes.arrayOf(PropTypes.object),
  menores_propios: PropTypes.arrayOf(PropTypes.object),
  on_inscribir: PropTypes.func.isRequired,
  on_volver: PropTypes.func.isRequired,
  on_recargar: PropTypes.func.isRequired,
  on_editar_curso_taller: PropTypes.func.isRequired,
  on_cambiar_estado_curso_taller: PropTypes.func.isRequired,
  on_crear_clase: PropTypes.func.isRequired,
  on_editar_clase: PropTypes.func.isRequired,
  on_cambiar_estado_clase: PropTypes.func.isRequired,
  on_notificacion: PropTypes.func.isRequired,
}

export default Cursos_talleres_detalle
