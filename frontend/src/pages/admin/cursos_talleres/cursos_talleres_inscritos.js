import { useState } from 'react'
import PropTypes from 'prop-types'
import {
  CBadge,
  CButton,
  CCard,
  CCardBody,
  CCardFooter,
  CCardHeader,
  CCol,
  CCollapse,
  CContainer,
  CRow,
  CSpinner,
  CTable,
  CTableBody,
  CTableDataCell,
  CTableHead,
  CTableHeaderCell,
  CTableRow,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilArrowLeft, cilEqualizer, cilFilterX, cilPeople, cilReload } from '@coreui/icons'
import Buscador from '../../../components/ui/buscador.js'
import Paginacion from '../../../components/ui/paginacion.js'
import { errores_frontend } from '../../../utils/errores.js'
import {
  OPCIONES_ESTADO_INSCRIPCION_FILTRO,
  OPCIONES_FILTRO_INSCRITOS,
  calcular_metricas_cupos,
  formatear_estado_curso_taller,
  formatear_estado_inscripcion,
  formatear_fecha_corta,
  obtener_clase_badge_audiencia,
  obtener_clase_badge_estado,
  obtener_clase_badge_inscripcion,
} from './cursos_talleres_constantes.js'

const POR_PAGINA = 10

const normalizar_texto = (valor) =>
  String(valor || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()

// Lista de inscritos de un curso/taller (GET /inscripciones_por_curso_taller/:curso_taller_id)
const Cursos_talleres_inscritos = ({
  curso_taller,
  inscritos,
  cargando,
  on_volver,
  on_recargar,
}) => {
  const [texto_busqueda, set_texto_busqueda] = useState('')
  const [criterio_filtro, set_criterio_filtro] = useState('cedula')
  const [filtro_estado, set_filtro_estado] = useState('todos')
  const [busqueda_aplicada, set_busqueda_aplicada] = useState(null)
  const [filtros_abiertos, set_filtros_abiertos] = useState(false)
  const [pagina_actual, set_pagina_actual] = useState(1)

  const lista_base = Array.isArray(inscritos) ? inscritos : []
  const metricas_cupos = calcular_metricas_cupos(
    curso_taller?.cupos_totales,
    curso_taller?.cupos_disponibles,
  )

  const total_confirmados = lista_base.filter((item) => item.estado === 'confirmado').length
  const total_lista_espera = lista_base.filter((item) => item.estado === 'lista_espera').length
  const total_cancelados = lista_base.filter((item) => item.estado === 'cancelado').length

  const opcion_criterio_actual =
    OPCIONES_FILTRO_INSCRITOS.find((op) => op.value === criterio_filtro) ||
    OPCIONES_FILTRO_INSCRITOS[0]

  const inscritos_filtrados = lista_base.filter((item) => {
    if (filtro_estado !== 'todos' && item.estado !== filtro_estado) {
      return false
    }

    if (!busqueda_aplicada) return true

    const termino = normalizar_texto(busqueda_aplicada.texto)
    if (!termino) return true

    const es_menor = Boolean(item.menor_nombre || item.menor_apellido)
    if (busqueda_aplicada.criterio === 'cedula') {
      const cedula = es_menor ? item.menor_cedula : item.usuario_cedula
      return normalizar_texto(cedula).includes(termino)
    }

    if (busqueda_aplicada.criterio === 'inscrito_por') {
      const inscrito_por = `${item.inscrito_por_nombre || ''} ${item.inscrito_por_apellido || ''}`
      return normalizar_texto(inscrito_por).includes(termino)
    }

    const nombre_completo = es_menor
      ? `${item.menor_nombre || ''} ${item.menor_apellido || ''}`
      : `${item.usuario_nombre || ''} ${item.usuario_apellido || ''}`
    return normalizar_texto(nombre_completo).includes(termino)
  })

  const total_paginas = Math.max(1, Math.ceil(inscritos_filtrados.length / POR_PAGINA))
  const pagina_segura = Math.min(pagina_actual, total_paginas)
  const inicio_pagina = (pagina_segura - 1) * POR_PAGINA
  const inscritos_paginados = inscritos_filtrados.slice(inicio_pagina, inicio_pagina + POR_PAGINA)

  const tiene_filtros_activos = Boolean(
    texto_busqueda.trim() ||
      busqueda_aplicada ||
      filtro_estado !== 'todos' ||
      criterio_filtro !== 'cedula',
  )

  let titulo_tabla = 'Lista de inscritos'
  if (filtro_estado === 'confirmado') titulo_tabla = 'Inscritos confirmados'
  if (filtro_estado === 'lista_espera') titulo_tabla = 'Inscritos en lista de espera'
  if (filtro_estado === 'cancelado') titulo_tabla = 'Inscripciones canceladas'

  const manejar_buscar = (texto) => {
    const texto_limpio = (texto || '').trim()
    set_pagina_actual(1)

    if (!texto_limpio) {
      set_busqueda_aplicada(null)
      return
    }

    set_busqueda_aplicada({ criterio: criterio_filtro, texto: texto_limpio })
  }

  const seleccionar_criterio_filtro = (nuevo_criterio) => {
    set_criterio_filtro(nuevo_criterio)
    const texto_limpio = texto_busqueda.trim()
    if (texto_limpio) {
      set_pagina_actual(1)
      set_busqueda_aplicada({ criterio: nuevo_criterio, texto: texto_limpio })
    }
  }

  const seleccionar_estado_filtro = (nuevo_estado) => {
    set_filtro_estado(nuevo_estado)
    set_pagina_actual(1)
  }

  const manejar_limpiar_busqueda = () => {
    set_texto_busqueda('')
    set_busqueda_aplicada(null)
    set_pagina_actual(1)
  }

  const manejar_limpiar_filtros = () => {
    set_texto_busqueda('')
    set_criterio_filtro('cedula')
    set_filtro_estado('todos')
    set_busqueda_aplicada(null)
    set_pagina_actual(1)
  }

  if (!curso_taller) {
    return null
  }

  return (
    <CContainer fluid className="p-0 d-flex flex-column gap-3">
      {/* Cabecera del curso/taller + buscador centrado y filtros desplegables (patrón Usuarios) */}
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
                  >
                    <CIcon icon={cilArrowLeft} size="sm" />
                    Volver al catálogo
                  </CButton>
                </CCol>
                <CCol xs="auto">
                  <CBadge
                    className={`cursos_talleres_badge_estado ${obtener_clase_badge_estado(
                      curso_taller.estado,
                    )}`}
                  >
                    <span className="cursos_talleres_badge_estado_punto" aria-hidden="true" />
                    {formatear_estado_curso_taller(curso_taller.estado)}
                  </CBadge>
                </CCol>
              </CRow>

              <h2 className="cursos_talleres_detalle_titulo mt-2">{curso_taller.nombre}</h2>
              <p className="cursos_talleres_card_subtitulo">
                Cupos ocupados: <strong>{metricas_cupos.ocupados}</strong> /{' '}
                <strong>{metricas_cupos.totales}</strong> · Disponibles:{' '}
                <strong>{metricas_cupos.disponibles}</strong>
              </p>
            </CCol>

            <CCol xs={12} lg={4} className="d-flex flex-wrap align-items-center gap-2 justify-content-lg-end">
              <CBadge className="cursos_talleres_contador_badge">
                Confirmados: {total_confirmados}
              </CBadge>
              {total_lista_espera > 0 && (
                <CBadge className="cursos_talleres_contador_badge">
                  Lista de espera: {total_lista_espera}
                </CBadge>
              )}
              {total_cancelados > 0 && (
                <CBadge className="cursos_talleres_contador_badge">
                  Cancelados: {total_cancelados}
                </CBadge>
              )}
            </CCol>
          </CRow>
        </CCardHeader>

        <CCardBody className="cursos_talleres_filtros_body">
          <CRow className="justify-content-center align-items-center g-2">
            <CCol xs={12} md={10} lg={8} xl={7} className="cursos_talleres_buscador_fila">
              <Buscador
                valor={texto_busqueda}
                placeholder={opcion_criterio_actual.placeholder}
                etiqueta={`Buscar inscritos por ${opcion_criterio_actual.label.toLowerCase()}`}
                mostrar_boton
                texto_boton="Buscar"
                cargando={cargando}
                on_cambiar={set_texto_busqueda}
                on_buscar={manejar_buscar}
                on_limpiar={manejar_limpiar_busqueda}
              />

              <CButton
                type="button"
                className={`cursos_talleres_filtro_icono_btn ${
                  filtros_abiertos ? 'cursos_talleres_filtro_icono_btn--activo' : ''
                }`}
                onClick={() => set_filtros_abiertos((prev) => !prev)}
                disabled={cargando}
                aria-expanded={filtros_abiertos}
                aria-controls="cursos_talleres_inscritos_panel_filtros"
                aria-label="Mostrar u ocultar filtros"
                title="Filtros"
              >
                <CIcon icon={cilEqualizer} />
                {tiene_filtros_activos && !filtros_abiertos && (
                  <span className="cursos_talleres_filtro_icono_punto" aria-hidden="true" />
                )}
              </CButton>

              <CButton
                type="button"
                className="cursos_talleres_filtro_icono_btn"
                onClick={on_recargar}
                disabled={cargando}
                title="Recargar lista"
                aria-label="Recargar lista de inscritos"
              >
                <CIcon icon={cilReload} size="sm" />
              </CButton>
            </CCol>
          </CRow>

          <CCollapse visible={filtros_abiertos} id="cursos_talleres_inscritos_panel_filtros">
            <CRow className="justify-content-center mt-3">
              <CCol xs={12} md={10} lg={8} xl={7}>
                <CCard className="cursos_talleres_filtros_panel border-0">
                  <CCardBody className="cursos_talleres_filtros_panel_body">
                    <CRow className="g-3 align-items-center">
                      <CCol xs={12} lg={6}>
                        <span className="cursos_talleres_filtros_grupo_label">Buscar por</span>
                        <CRow className="g-2 mt-1">
                          {OPCIONES_FILTRO_INSCRITOS.map((opcion) => {
                            const es_activo = criterio_filtro === opcion.value
                            return (
                              <CCol xs="auto" key={opcion.value}>
                                <CButton
                                  type="button"
                                  size="sm"
                                  className={`cursos_talleres_chip_btn ${
                                    es_activo ? 'cursos_talleres_chip_btn--activo' : ''
                                  }`}
                                  onClick={() => seleccionar_criterio_filtro(opcion.value)}
                                  disabled={cargando}
                                  aria-pressed={es_activo}
                                >
                                  {opcion.label}
                                </CButton>
                              </CCol>
                            )
                          })}
                        </CRow>
                      </CCol>

                      <CCol xs={12} lg={6}>
                        <span className="cursos_talleres_filtros_grupo_label">Estado</span>
                        <CRow className="g-2 mt-1">
                          {OPCIONES_ESTADO_INSCRIPCION_FILTRO.map((opcion) => {
                            const es_activo = filtro_estado === opcion.value
                            const clase_estado =
                              opcion.value === 'confirmado'
                                ? 'cursos_talleres_chip_btn--estado_aprobado'
                                : opcion.value === 'lista_espera'
                                  ? 'cursos_talleres_chip_btn--estado_pendiente'
                                  : opcion.value === 'cancelado'
                                    ? 'cursos_talleres_chip_btn--estado_cancelado'
                                    : ''

                            return (
                              <CCol xs="auto" key={opcion.value}>
                                <CButton
                                  type="button"
                                  size="sm"
                                  className={`cursos_talleres_chip_btn ${clase_estado} ${
                                    es_activo ? 'cursos_talleres_chip_btn--activo' : ''
                                  }`}
                                  onClick={() => seleccionar_estado_filtro(opcion.value)}
                                  disabled={cargando}
                                  aria-pressed={es_activo}
                                >
                                  {opcion.label}
                                </CButton>
                              </CCol>
                            )
                          })}
                        </CRow>
                      </CCol>

                      {tiene_filtros_activos && (
                        <CCol xs={12} className="d-flex justify-content-end pt-1">
                          <CButton
                            type="button"
                            size="sm"
                            className="cursos_talleres_btn_secundario cursos_talleres_btn_limpiar_sm"
                            onClick={manejar_limpiar_filtros}
                            disabled={cargando}
                          >
                            <CIcon icon={cilFilterX} size="sm" />
                            Limpiar filtros
                          </CButton>
                        </CCol>
                      )}
                    </CRow>
                  </CCardBody>
                </CCard>
              </CCol>
            </CRow>
          </CCollapse>
        </CCardBody>
      </CCard>

      {/* Tabla de inscritos */}
      <CCard className="cursos_talleres_card border-0">
        <CCardHeader className="cursos_talleres_card_header">
          <CRow className="align-items-center g-2">
            <CCol xs={12} sm={8}>
              <h3 className="cursos_talleres_card_titulo">{titulo_tabla}</h3>
              {busqueda_aplicada && (
                <p className="cursos_talleres_card_subtitulo">
                  Filtro activo: <strong>{opcion_criterio_actual.label}</strong> = &ldquo;
                  {busqueda_aplicada.texto}&rdquo;
                </p>
              )}
            </CCol>
            <CCol xs={12} sm={4} className="d-flex justify-content-sm-end">
              <CBadge className="cursos_talleres_contador_badge">
                Total: {inscritos_filtrados.length}
              </CBadge>
            </CCol>
          </CRow>
        </CCardHeader>

        <CCardBody className="cursos_talleres_card_body cursos_talleres_card_body--tabla">
          {cargando ? (
            <CContainer fluid className="cursos_talleres_estado_vacio p-0">
              <CSpinner color="primary" />
              <p className="cursos_talleres_estado_texto">Cargando lista de inscritos...</p>
            </CContainer>
          ) : inscritos_paginados.length === 0 ? (
            <CContainer fluid className="cursos_talleres_estado_vacio p-0">
              <span className="cursos_talleres_estado_vacio_icono" aria-hidden="true">
                <CIcon icon={cilPeople} size="lg" />
              </span>
              <p className="cursos_talleres_estado_texto m-0">
                {lista_base.length === 0
                  ? errores_frontend.inscritos_vacios
                  : errores_frontend.inscritos_sin_resultados}
              </p>
            </CContainer>
          ) : (
            <CTable responsive align="middle" hover className="cursos_talleres_tabla">
              <CTableHead>
                <CTableRow>
                  <CTableHeaderCell scope="col">#</CTableHeaderCell>
                  <CTableHeaderCell scope="col">Participante</CTableHeaderCell>
                  <CTableHeaderCell scope="col">Cédula</CTableHeaderCell>
                  <CTableHeaderCell scope="col">Tipo</CTableHeaderCell>
                  <CTableHeaderCell scope="col">Estado</CTableHeaderCell>
                  <CTableHeaderCell scope="col">Inscrito por</CTableHeaderCell>
                  <CTableHeaderCell scope="col">Fecha</CTableHeaderCell>
                </CTableRow>
              </CTableHead>
              <CTableBody>
                {inscritos_paginados.map((item, indice) => {
                  const es_menor = Boolean(item.menor_nombre || item.menor_apellido)
                  const nombre_participante = es_menor
                    ? `${item.menor_nombre || ''} ${item.menor_apellido || ''}`.trim()
                    : `${item.usuario_nombre || ''} ${item.usuario_apellido || ''}`.trim()
                  const cedula = es_menor ? item.menor_cedula : item.usuario_cedula
                  const inscrito_por =
                    `${item.inscrito_por_nombre || ''} ${item.inscrito_por_apellido || ''}`.trim()

                  return (
                    <CTableRow key={item.id}>
                      <CTableDataCell className="cursos_talleres_celda_mono">
                        {inicio_pagina + indice + 1}
                      </CTableDataCell>
                      <CTableDataCell className="cursos_talleres_celda_nombre">
                        {nombre_participante || 'No especificado'}
                      </CTableDataCell>
                      <CTableDataCell className="cursos_talleres_celda_mono">
                        {cedula || 'Sin cédula'}
                      </CTableDataCell>
                      <CTableDataCell>
                        <CBadge
                          className={`cursos_talleres_badge_audiencia ${obtener_clase_badge_audiencia(
                            es_menor ? 'ninos' : 'adultos',
                          )}`}
                        >
                          {es_menor ? 'Menor' : 'Adulto'}
                        </CBadge>
                      </CTableDataCell>
                      <CTableDataCell>
                        <CBadge
                          className={`cursos_talleres_badge_estado ${obtener_clase_badge_inscripcion(
                            item.estado,
                          )}`}
                        >
                          <span className="cursos_talleres_badge_estado_punto" aria-hidden="true" />
                          {formatear_estado_inscripcion(item.estado)}
                        </CBadge>
                      </CTableDataCell>
                      <CTableDataCell>{inscrito_por || 'No especificado'}</CTableDataCell>
                      <CTableDataCell>{formatear_fecha_corta(item.inscrito_en)}</CTableDataCell>
                    </CTableRow>
                  )
                })}
              </CTableBody>
            </CTable>
          )}
        </CCardBody>

        {!cargando && inscritos_filtrados.length > 0 && (
          <CCardFooter className="cursos_talleres_card_footer">
            <Paginacion
              pagina_actual={pagina_segura}
              total_registros={inscritos_filtrados.length}
              por_pagina={POR_PAGINA}
              on_cambiar_pagina={set_pagina_actual}
              mostrar_resumen={false}
              mostrar_siempre
              etiqueta_registros="inscritos"
              deshabilitado={cargando}
              className="cursos_talleres_paginacion_centrada"
            />
          </CCardFooter>
        )}
      </CCard>
    </CContainer>
  )
}

Cursos_talleres_inscritos.propTypes = {
  curso_taller: PropTypes.shape({
    id: PropTypes.string.isRequired,
    nombre: PropTypes.string,
    estado: PropTypes.string,
    cupos_totales: PropTypes.number,
    cupos_disponibles: PropTypes.number,
  }),
  inscritos: PropTypes.arrayOf(PropTypes.object).isRequired,
  cargando: PropTypes.bool.isRequired,
  on_volver: PropTypes.func.isRequired,
  on_recargar: PropTypes.func.isRequired,
}

export default Cursos_talleres_inscritos
