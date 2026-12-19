import { useEffect, useState } from 'react'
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
import {
  cilCheckCircle,
  cilEqualizer,
  cilFilterX,
  cilInstitution,
  cilLowVision,
  cilPencil,
  cilPlus,
  cilReload,
  cilXCircle,
} from '@coreui/icons'
import Message_banner from '../../../components/message_banner.js'
import Buscador from '../../../components/ui/buscador.js'
import Paginacion from '../../../components/ui/paginacion.js'
import api from '../../../services/api.js'
import { obtener_mensaje_error, obtener_mensaje_exito } from '../../../utils/errores.js'
import {
  OPCIONES_ESTADO_LISTA,
  OPCIONES_TIPO_FILTRO,
  formatear_tipo_institucion,
  obtener_clase_badge_tipo,
} from './instituciones_constantes.js'
import Instituciones_ver_modal from './instituciones_ver_modal.js'
import Instituciones_editar_modal from './instituciones_editar_modal.js'
import Instituciones_estado_modal from './instituciones_estado_modal.js'
import Instituciones_registro from './instituciones_registro.js'
import './instituciones_module.css'

const POR_PAGINA = 5

const Instituciones_page = () => {
  const [vista_actual, set_vista_actual] = useState('instituciones')
  const [notificacion, set_notificacion] = useState(null)

  // Lista y paginación
  const [instituciones, set_instituciones] = useState([])
  const [cargando, set_cargando] = useState(true)
  const [cargando_accion, set_cargando_accion] = useState(false)
  const [pagina_actual, set_pagina_actual] = useState(1)

  // Buscador y filtros
  const [texto_busqueda, set_texto_busqueda] = useState('')
  const [busqueda_aplicada, set_busqueda_aplicada] = useState('')
  const [filtro_tipo, set_filtro_tipo] = useState('todos')
  const [filtro_estado, set_filtro_estado] = useState('todos')
  const [filtros_abiertos, set_filtros_abiertos] = useState(false)

  // Catálogo geográfico base (estados)
  const [estados, set_estados] = useState([])
  const [cargando_estados, set_cargando_estados] = useState(true)
  const [error_estados, set_error_estados] = useState('')

  // Modal Ver
  const [modal_ver, set_modal_ver] = useState(false)
  const [cargando_ver, set_cargando_ver] = useState(false)
  const [institucion_ver, set_institucion_ver] = useState(null)

  // Modal Editar
  const [modal_editar, set_modal_editar] = useState(false)
  const [institucion_editando, set_institucion_editando] = useState(null)
  const [datos_editar, set_datos_editar] = useState({
    nombre: '',
    tipo: '',
    estado_geografico_id: '',
    municipio_id: '',
    parroquia_id: '',
    direccion: '',
  })
  const [municipios_editar, set_municipios_editar] = useState([])
  const [parroquias_editar, set_parroquias_editar] = useState([])
  const [cargando_municipios_editar, set_cargando_municipios_editar] = useState(false)
  const [cargando_parroquias_editar, set_cargando_parroquias_editar] = useState(false)

  // Modal Activar / Desactivar
  const [modal_estado, set_modal_estado] = useState(false)
  const [institucion_estado, set_institucion_estado] = useState(null)
  const [estado_destino, set_estado_destino] = useState('')

  const mostrar_error = (err) => {
    set_notificacion({ tipo: 'error', mensaje: obtener_mensaje_error(err) })
  }

  const mostrar_exito = (res) => {
    set_notificacion({ tipo: 'exito', mensaje: obtener_mensaje_exito(res) })
  }

  const cambiar_vista = (nueva_vista, limpiar_alerta = true) => {
    if (limpiar_alerta) set_notificacion(null)
    set_vista_actual(nueva_vista)
  }

  const aplicar_lista = (lista) => {
    const filas = Array.isArray(lista) ? lista : []
    set_instituciones(filas)
    const max_pagina = Math.max(1, Math.ceil(filas.length / POR_PAGINA))
    set_pagina_actual((prev) => Math.min(prev, max_pagina))
  }

  //-------------------------- LISTA DE INSTITUCIONES --------------------------
  const cargar_instituciones = async (estado = filtro_estado, tipo = filtro_tipo) => {
    set_cargando(true)
    const estado_param = estado === 'todos' ? undefined : estado
    try {
      let result
      if (tipo !== 'todos') {
        result = await api.get('/f_tipo_institucion', {
          params: { tipo, estado: estado_param },
        })
      } else if (estado === 'activo') {
        result = await api.get('/instituciones_activas')
      } else if (estado === 'inactivo') {
        result = await api.get('/instituciones_inactivas')
      } else {
        result = await api.get('/instituciones')
      }
      aplicar_lista(result.data)
    } catch (err) {
      mostrar_error(err)
    } finally {
      set_cargando(false)
    }
  }

  //------------------------------- BUSQUEDA -----------------------------------
  const buscar_por_nombre = async (texto, estado = filtro_estado, tipo = filtro_tipo) => {
    set_cargando(true)
    const estado_param = estado === 'todos' ? undefined : estado
    try {
      const result = await api.get('/f_nombre_institucion', {
        params: { nombre: texto, estado: estado_param },
      })
      let lista = Array.isArray(result.data) ? result.data : []
      if (tipo !== 'todos') {
        lista = lista.filter((inst) => inst.tipo === tipo)
      }
      aplicar_lista(lista)
    } catch (err) {
      mostrar_error(err)
    } finally {
      set_cargando(false)
    }
  }

  const refrescar_lista = async () => {
    if (busqueda_aplicada) {
      await buscar_por_nombre(busqueda_aplicada, filtro_estado, filtro_tipo)
    } else {
      await cargar_instituciones(filtro_estado, filtro_tipo)
    }
  }

  //----------------------------- CATALOGO ESTADOS -----------------------------
  const cargar_estados = async () => {
    set_cargando_estados(true)
    set_error_estados('')
    try {
      const result = await api.get('/estados')
      set_estados(result.data)
    } catch (err) {
      const msg = obtener_mensaje_error(err)
      set_error_estados(Array.isArray(msg) ? msg.join(', ') : msg)
    } finally {
      set_cargando_estados(false)
    }
  }

  useEffect(() => {
    const iniciar = async () => {
      await cargar_instituciones()
      await cargar_estados()
    }
    iniciar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  //--------------------------- BUSCADOR Y FILTROS -----------------------------
  const manejar_buscar = async (texto) => {
    set_notificacion(null)
    const texto_limpio = (texto || '').trim()
    set_pagina_actual(1)

    if (!texto_limpio) {
      set_busqueda_aplicada('')
      await cargar_instituciones(filtro_estado, filtro_tipo)
      return
    }

    set_busqueda_aplicada(texto_limpio)
    await buscar_por_nombre(texto_limpio, filtro_estado, filtro_tipo)
  }

  const seleccionar_tipo_filtro = async (nuevo_tipo) => {
    set_notificacion(null)
    set_filtro_tipo(nuevo_tipo)
    set_pagina_actual(1)

    if (busqueda_aplicada) {
      await buscar_por_nombre(busqueda_aplicada, filtro_estado, nuevo_tipo)
    } else {
      await cargar_instituciones(filtro_estado, nuevo_tipo)
    }
  }

  const seleccionar_estado_filtro = async (nuevo_estado) => {
    set_notificacion(null)
    set_filtro_estado(nuevo_estado)
    set_pagina_actual(1)

    if (busqueda_aplicada) {
      await buscar_por_nombre(busqueda_aplicada, nuevo_estado, filtro_tipo)
    } else {
      await cargar_instituciones(nuevo_estado, filtro_tipo)
    }
  }

  const manejar_limpiar_busqueda = async () => {
    set_notificacion(null)
    set_texto_busqueda('')
    set_busqueda_aplicada('')
    set_pagina_actual(1)
    await cargar_instituciones(filtro_estado, filtro_tipo)
  }

  const manejar_limpiar_filtros = async () => {
    set_notificacion(null)
    set_texto_busqueda('')
    set_busqueda_aplicada('')
    set_filtro_tipo('todos')
    set_filtro_estado('todos')
    set_pagina_actual(1)
    await cargar_instituciones('todos', 'todos')
  }

  const manejar_recargar = async () => {
    set_notificacion(null)
    await refrescar_lista()
  }

  //------------------------------- VER DETALLE --------------------------------
  const abrir_modal_ver = async (institucion) => {
    set_notificacion(null)
    set_institucion_ver(institucion)
    set_modal_ver(true)
    set_cargando_ver(true)

    try {
      const result = await api.get(`/institucion_id/${institucion.id}`)
      set_institucion_ver(result.data)
    } catch (err) {
      set_modal_ver(false)
      set_institucion_ver(null)
      mostrar_error(err)
    } finally {
      set_cargando_ver(false)
    }
  }

  const cerrar_modal_ver = () => {
    set_modal_ver(false)
    set_institucion_ver(null)
  }

  //---------------------------------- EDITAR ----------------------------------
  const cargar_municipios_editar = async (estado_id) => {
    if (!estado_id) {
      set_municipios_editar([])
      return
    }
    set_cargando_municipios_editar(true)
    try {
      const result = await api.get(`/municipio_por_estado/${estado_id}`)
      set_municipios_editar(result.data)
    } catch (err) {
      mostrar_error(err)
    } finally {
      set_cargando_municipios_editar(false)
    }
  }

  const cargar_parroquias_editar = async (municipio_id) => {
    if (!municipio_id) {
      set_parroquias_editar([])
      return
    }
    set_cargando_parroquias_editar(true)
    try {
      const result = await api.get(`/parroquias_por_municipio/${municipio_id}`)
      set_parroquias_editar(result.data)
    } catch (err) {
      mostrar_error(err)
    } finally {
      set_cargando_parroquias_editar(false)
    }
  }

  const abrir_modal_editar = async (institucion) => {
    set_notificacion(null)
    set_institucion_editando(institucion)
    set_datos_editar({
      nombre: institucion.nombre || '',
      tipo: institucion.tipo || '',
      estado_geografico_id: institucion.estado_geografico_id || '',
      municipio_id: institucion.municipio_id || '',
      parroquia_id: institucion.parroquia_id || '',
      direccion: institucion.direccion || '',
    })
    set_municipios_editar([])
    set_parroquias_editar([])
    set_modal_editar(true)

    if (estados.length === 0 && !cargando_estados) {
      cargar_estados()
    }
    if (institucion.estado_geografico_id) {
      await cargar_municipios_editar(institucion.estado_geografico_id)
    }
    if (institucion.municipio_id) {
      await cargar_parroquias_editar(institucion.municipio_id)
    }
  }

  const cerrar_modal_editar = () => {
    set_modal_editar(false)
    set_institucion_editando(null)
    set_datos_editar({
      nombre: '',
      tipo: '',
      estado_geografico_id: '',
      municipio_id: '',
      parroquia_id: '',
      direccion: '',
    })
    set_municipios_editar([])
    set_parroquias_editar([])
  }

  const manejar_cambio_editar = (e) => {
    const { name, value } = e.target
    set_datos_editar((prev) => ({ ...prev, [name]: value }))
  }

  const manejar_cambio_estado_geo_editar = async (e) => {
    const estado_id = e.target.value
    set_datos_editar((prev) => ({
      ...prev,
      estado_geografico_id: estado_id,
      municipio_id: '',
      parroquia_id: '',
    }))
    set_municipios_editar([])
    set_parroquias_editar([])
    await cargar_municipios_editar(estado_id)
  }

  const manejar_cambio_municipio_editar = async (e) => {
    const municipio_id = e.target.value
    set_datos_editar((prev) => ({
      ...prev,
      municipio_id,
      parroquia_id: '',
    }))
    set_parroquias_editar([])
    await cargar_parroquias_editar(municipio_id)
  }

  const guardar_edicion = async (e) => {
    if (e && e.preventDefault) e.preventDefault()
    if (!institucion_editando) return

    set_notificacion(null)
    set_cargando_accion(true)

    try {
      const payload = {
        nombre: datos_editar.nombre.trim(),
        tipo: datos_editar.tipo,
        parroquia_id: datos_editar.parroquia_id,
        direccion: datos_editar.direccion.trim(),
      }

      const result = await api.put(`/editar_institucion/${institucion_editando.id}`, payload)
      cerrar_modal_editar()
      await refrescar_lista()
      mostrar_exito(result)
    } catch (err) {
      mostrar_error(err)
    } finally {
      set_cargando_accion(false)
    }
  }

  //-------------------------- ACTIVAR / DESACTIVAR ----------------------------
  const abrir_modal_estado = (institucion) => {
    set_notificacion(null)
    const nuevo_estado = institucion.estado === 'activo' ? 'inactivo' : 'activo'
    set_institucion_estado(institucion)
    set_estado_destino(nuevo_estado)
    set_modal_estado(true)
  }

  const cerrar_modal_estado = () => {
    set_modal_estado(false)
    set_institucion_estado(null)
    set_estado_destino('')
  }

  const confirmar_cambio_estado = async () => {
    if (!institucion_estado || !estado_destino) return

    set_notificacion(null)
    set_cargando_accion(true)

    try {
      const result = await api.put(`/cambiar_estado_institucion/${institucion_estado.id}`, {
        estado: estado_destino,
      })
      cerrar_modal_estado()
      await refrescar_lista()
      mostrar_exito(result)
    } catch (err) {
      cerrar_modal_estado()
      mostrar_error(err)
    } finally {
      set_cargando_accion(false)
    }
  }

  //------------------------------- REGISTRAR ----------------------------------
  const registrar_institucion = async (datos_registro) => {
    set_notificacion(null)
    set_cargando_accion(true)

    try {
      const payload = {
        nombre: datos_registro.nombre.trim(),
        tipo: datos_registro.tipo,
        parroquia_id: datos_registro.parroquia_id,
        direccion: datos_registro.direccion.trim(),
        estado: datos_registro.estado || 'activo',
      }

      const result = await api.post('/post_institucion', payload)
      await refrescar_lista()
      cambiar_vista('instituciones', false)
      mostrar_exito(result)
      return true
    } catch (err) {
      mostrar_error(err)
      return false
    } finally {
      set_cargando_accion(false)
    }
  }

  // Paginación y etiquetas
  const total_paginas = Math.max(1, Math.ceil(instituciones.length / POR_PAGINA))
  const pagina_segura = Math.min(pagina_actual, total_paginas)
  const inicio_pagina = (pagina_segura - 1) * POR_PAGINA
  const instituciones_paginadas = instituciones.slice(inicio_pagina, inicio_pagina + POR_PAGINA)

  const tiene_filtros_activos = Boolean(
    texto_busqueda.trim() ||
      busqueda_aplicada ||
      filtro_tipo !== 'todos' ||
      filtro_estado !== 'todos',
  )

  let titulo_tabla = 'Listado de instituciones'
  if (filtro_estado === 'activo') titulo_tabla = 'Instituciones activas'
  if (filtro_estado === 'inactivo') titulo_tabla = 'Instituciones inactivas'

  return (
    <CContainer fluid className="instituciones_modulo p-0">
      <Message_banner
        mensaje={notificacion?.mensaje}
        tipo={notificacion?.tipo}
        on_cerrar={() => set_notificacion(null)}
      />

      <Instituciones_ver_modal
        visible={modal_ver}
        cargando={cargando_ver}
        institucion_detalle={institucion_ver}
        on_cerrar={cerrar_modal_ver}
      />

      <Instituciones_editar_modal
        visible={modal_editar}
        institucion_editando={institucion_editando}
        datos_editar={datos_editar}
        estados={estados}
        municipios={municipios_editar}
        parroquias={parroquias_editar}
        cargando_estados={cargando_estados}
        cargando_municipios={cargando_municipios_editar}
        cargando_parroquias={cargando_parroquias_editar}
        cargando_accion={cargando_accion}
        on_cambiar={manejar_cambio_editar}
        on_cambiar_estado_geo={manejar_cambio_estado_geo_editar}
        on_cambiar_municipio={manejar_cambio_municipio_editar}
        on_guardar={guardar_edicion}
        on_cerrar={cerrar_modal_editar}
      />

      <Instituciones_estado_modal
        visible={modal_estado}
        institucion_objetivo={institucion_estado}
        estado_destino={estado_destino}
        cargando_accion={cargando_accion}
        on_confirmar={confirmar_cambio_estado}
        on_cerrar={cerrar_modal_estado}
      />

      {/* Cabecera superior centrada: pestañas Instituciones y Registro */}
      <CCard className="instituciones_header_card border-0">
        <CCardBody className="instituciones_header_body instituciones_header_body--centrado">
          <CRow className="justify-content-center g-0">
            <CCol xs="auto" className="instituciones_tabs_col">
              <span
                className="instituciones_tabs_wrap"
                role="tablist"
                aria-label="Vistas del módulo de instituciones"
              >
                <CButton
                  type="button"
                  role="tab"
                  aria-selected={vista_actual === 'instituciones'}
                  className={`instituciones_tab_btn ${
                    vista_actual === 'instituciones' ? 'instituciones_tab_btn--activo' : ''
                  }`}
                  onClick={() => cambiar_vista('instituciones')}
                >
                  <CIcon icon={cilInstitution} size="sm" />
                  Instituciones
                </CButton>

                <CButton
                  type="button"
                  role="tab"
                  aria-selected={vista_actual === 'registro'}
                  className={`instituciones_tab_btn ${
                    vista_actual === 'registro' ? 'instituciones_tab_btn--activo' : ''
                  }`}
                  onClick={() => cambiar_vista('registro')}
                >
                  <CIcon icon={cilPlus} size="sm" />
                  Registro
                </CButton>
              </span>
            </CCol>
          </CRow>
        </CCardBody>
      </CCard>

      {/* Contenedor deslizante animado (Instituciones <-> Registro) */}
      <CContainer fluid className="instituciones_slider_wrap p-0">
        <CContainer
          fluid
          className={`instituciones_slider p-0 ${
            vista_actual === 'registro'
              ? 'instituciones_slider--registro'
              : 'instituciones_slider--instituciones'
          }`}
        >
          {/* PANEL 1: Buscador, filtros y tabla */}
          <CContainer
            fluid
            className="instituciones_panel instituciones_panel--instituciones p-0"
            aria-hidden={vista_actual !== 'instituciones'}
            inert={vista_actual !== 'instituciones' ? true : undefined}
          >
            <CCard className="instituciones_card border-0">
              <CCardBody className="instituciones_filtros_body">
                <CRow className="justify-content-center align-items-center g-2">
                  <CCol xs={12} md={10} lg={8} xl={7} className="instituciones_buscador_fila">
                    <Buscador
                      valor={texto_busqueda}
                      placeholder="Buscar institución por nombre..."
                      etiqueta="Buscar instituciones por nombre"
                      mostrar_boton
                      texto_boton="Buscar"
                      cargando={cargando}
                      deshabilitado={cargando_accion}
                      on_cambiar={set_texto_busqueda}
                      on_buscar={manejar_buscar}
                      on_limpiar={manejar_limpiar_busqueda}
                    />

                    <CButton
                      type="button"
                      className={`instituciones_filtro_icono_btn ${
                        filtros_abiertos ? 'instituciones_filtro_icono_btn--activo' : ''
                      }`}
                      onClick={() => set_filtros_abiertos((prev) => !prev)}
                      disabled={cargando_accion}
                      aria-expanded={filtros_abiertos}
                      aria-controls="instituciones_panel_filtros"
                      aria-label="Mostrar u ocultar filtros"
                      title="Filtros"
                    >
                      <CIcon icon={cilEqualizer} />
                      {tiene_filtros_activos && !filtros_abiertos && (
                        <span className="instituciones_filtro_icono_punto" aria-hidden="true" />
                      )}
                    </CButton>

                    <CButton
                      type="button"
                      className="instituciones_filtro_icono_btn"
                      onClick={manejar_recargar}
                      disabled={cargando || cargando_accion}
                      title="Recargar lista"
                      aria-label="Recargar lista de instituciones"
                    >
                      <CIcon icon={cilReload} size="sm" />
                    </CButton>
                  </CCol>
                </CRow>

                <CCollapse visible={filtros_abiertos} id="instituciones_panel_filtros">
                  <CRow className="justify-content-center mt-3">
                    <CCol xs={12} md={10} lg={8} xl={7}>
                      <CCard className="instituciones_filtros_panel border-0">
                        <CCardBody className="instituciones_filtros_panel_body">
                          <CRow className="g-3 align-items-center">
                            <CCol xs={12} lg={8}>
                              <span className="instituciones_filtros_grupo_label">
                                Tipo de institución
                              </span>
                              <CRow className="g-2 mt-1">
                                {OPCIONES_TIPO_FILTRO.map((opcion) => {
                                  const es_activo = filtro_tipo === opcion.value
                                  return (
                                    <CCol xs="auto" key={opcion.value}>
                                      <CButton
                                        type="button"
                                        size="sm"
                                        className={`instituciones_chip_btn ${
                                          es_activo ? 'instituciones_chip_btn--activo' : ''
                                        }`}
                                        onClick={() => seleccionar_tipo_filtro(opcion.value)}
                                        disabled={cargando || cargando_accion}
                                        aria-pressed={es_activo}
                                      >
                                        {opcion.label}
                                      </CButton>
                                    </CCol>
                                  )
                                })}
                              </CRow>
                            </CCol>

                            <CCol xs={12} lg={4}>
                              <span className="instituciones_filtros_grupo_label">Estado</span>
                              <CRow className="g-2 mt-1">
                                {OPCIONES_ESTADO_LISTA.map((opcion) => {
                                  const es_activo = filtro_estado === opcion.value
                                  const clase_estado =
                                    opcion.value === 'activo'
                                      ? 'instituciones_chip_btn--estado_activo'
                                      : opcion.value === 'inactivo'
                                        ? 'instituciones_chip_btn--estado_inactivo'
                                        : ''
                                  return (
                                    <CCol xs="auto" key={opcion.value}>
                                      <CButton
                                        type="button"
                                        size="sm"
                                        className={`instituciones_chip_btn ${clase_estado} ${
                                          es_activo ? 'instituciones_chip_btn--activo' : ''
                                        }`}
                                        onClick={() => seleccionar_estado_filtro(opcion.value)}
                                        disabled={cargando || cargando_accion}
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
                                  className="instituciones_btn_secundario instituciones_btn_limpiar_sm"
                                  onClick={manejar_limpiar_filtros}
                                  disabled={cargando || cargando_accion}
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

            {/* Tabla de instituciones */}
            <CCard className="instituciones_card border-0">
              <CCardHeader className="instituciones_card_header">
                <CRow className="align-items-center g-2">
                  <CCol xs={12} sm={8}>
                    <h3 className="instituciones_card_titulo">{titulo_tabla}</h3>
                    {(busqueda_aplicada || filtro_tipo !== 'todos') && (
                      <p className="instituciones_card_subtitulo">
                        {busqueda_aplicada && (
                          <>
                            Nombre: <strong>&ldquo;{busqueda_aplicada}&rdquo;</strong>
                          </>
                        )}
                        {busqueda_aplicada && filtro_tipo !== 'todos' && ' · '}
                        {filtro_tipo !== 'todos' && (
                          <>
                            Tipo: <strong>{formatear_tipo_institucion(filtro_tipo)}</strong>
                          </>
                        )}
                      </p>
                    )}
                  </CCol>
                  <CCol xs={12} sm={4} className="d-flex justify-content-sm-end">
                    <CBadge className="instituciones_contador_badge">
                      Total: {instituciones.length}
                    </CBadge>
                  </CCol>
                </CRow>
              </CCardHeader>

              <CCardBody className="instituciones_card_body instituciones_card_body--tabla">
                <CTable responsive hover align="middle" className="instituciones_tabla">
                  <CTableHead>
                    <CTableRow>
                      <CTableHeaderCell>Institución</CTableHeaderCell>
                      <CTableHeaderCell>Tipo</CTableHeaderCell>
                      <CTableHeaderCell>Parroquia</CTableHeaderCell>
                      <CTableHeaderCell>Municipio</CTableHeaderCell>
                      <CTableHeaderCell>Estado</CTableHeaderCell>
                      <CTableHeaderCell className="instituciones_acciones_col_header">
                        Acciones
                      </CTableHeaderCell>
                    </CTableRow>
                  </CTableHead>

                  <CTableBody>
                    {cargando ? (
                      <CTableRow>
                        <CTableDataCell colSpan={6} className="instituciones_tabla_estado_celda">
                          <CSpinner color="primary" />
                          <p className="instituciones_tabla_estado_texto">
                            Cargando instituciones...
                          </p>
                        </CTableDataCell>
                      </CTableRow>
                    ) : instituciones_paginadas.length === 0 ? (
                      <CTableRow>
                        <CTableDataCell colSpan={6} className="instituciones_tabla_estado_celda">
                          <p className="instituciones_tabla_estado_texto m-0">
                            No se encontraron instituciones con los criterios seleccionados.
                          </p>
                        </CTableDataCell>
                      </CTableRow>
                    ) : (
                      instituciones_paginadas.map((institucion) => {
                        const es_activo = institucion.estado === 'activo'

                        return (
                          <CTableRow key={institucion.id}>
                            <CTableDataCell>
                              <span className="instituciones_celda_nombre">
                                {institucion.nombre}
                              </span>
                            </CTableDataCell>

                            <CTableDataCell>
                              <CBadge
                                className={`instituciones_badge_tipo ${obtener_clase_badge_tipo(institucion.tipo)}`}
                              >
                                {formatear_tipo_institucion(institucion.tipo)}
                              </CBadge>
                            </CTableDataCell>

                            <CTableDataCell className="instituciones_celda_texto">
                              {institucion.parroquia || '—'}
                            </CTableDataCell>

                            <CTableDataCell className="instituciones_celda_texto">
                              {institucion.municipio || '—'}
                            </CTableDataCell>

                            <CTableDataCell>
                              <CBadge
                                className={`instituciones_badge_estado ${
                                  es_activo
                                    ? 'instituciones_badge_estado--activo'
                                    : 'instituciones_badge_estado--inactivo'
                                }`}
                              >
                                <span
                                  className="instituciones_badge_estado_punto"
                                  aria-hidden="true"
                                />
                                {es_activo ? 'Activo' : 'Inactivo'}
                              </CBadge>
                            </CTableDataCell>

                            <CTableDataCell className="instituciones_acciones_celda">
                              <CButton
                                type="button"
                                className="instituciones_accion_btn instituciones_accion_btn--ver"
                                onClick={() => abrir_modal_ver(institucion)}
                                title="Ver detalle"
                                aria-label={`Ver detalle de ${institucion.nombre}`}
                                disabled={cargando_accion}
                              >
                                <CIcon icon={cilLowVision} size="sm" />
                              </CButton>

                              <CButton
                                type="button"
                                className="instituciones_accion_btn instituciones_accion_btn--editar"
                                onClick={() => abrir_modal_editar(institucion)}
                                title="Editar institución"
                                aria-label={`Editar ${institucion.nombre}`}
                                disabled={cargando_accion}
                              >
                                <CIcon icon={cilPencil} size="sm" />
                              </CButton>

                              <CButton
                                type="button"
                                className={`instituciones_accion_btn ${
                                  es_activo
                                    ? 'instituciones_accion_btn--desactivar'
                                    : 'instituciones_accion_btn--activar'
                                }`}
                                onClick={() => abrir_modal_estado(institucion)}
                                title={es_activo ? 'Desactivar institución' : 'Activar institución'}
                                aria-label={
                                  es_activo
                                    ? `Desactivar ${institucion.nombre}`
                                    : `Activar ${institucion.nombre}`
                                }
                                disabled={cargando_accion}
                              >
                                <CIcon icon={es_activo ? cilXCircle : cilCheckCircle} size="sm" />
                              </CButton>
                            </CTableDataCell>
                          </CTableRow>
                        )
                      })
                    )}
                  </CTableBody>
                </CTable>
              </CCardBody>

              <CCardFooter className="instituciones_card_footer">
                <Paginacion
                  pagina_actual={pagina_segura}
                  total_registros={instituciones.length}
                  por_pagina={POR_PAGINA}
                  on_cambiar_pagina={set_pagina_actual}
                  mostrar_resumen={false}
                  mostrar_siempre
                  etiqueta_registros="instituciones"
                  deshabilitado={cargando || cargando_accion}
                  className="instituciones_paginacion_centrada"
                />
              </CCardFooter>
            </CCard>
          </CContainer>

          {/* PANEL 2: Formulario de Registro de Institución */}
          <CContainer
            fluid
            className="instituciones_panel instituciones_panel--registro p-0"
            aria-hidden={vista_actual !== 'registro'}
            inert={vista_actual !== 'registro' ? true : undefined}
          >
            <Instituciones_registro
              estados={estados}
              cargando_estados={cargando_estados}
              error_estados={error_estados}
              on_reintentar_estados={cargar_estados}
              cargando_accion={cargando_accion}
              on_notificacion={set_notificacion}
              on_registrar={registrar_institucion}
              on_volver_instituciones={() => cambiar_vista('instituciones')}
            />
          </CContainer>
        </CContainer>
      </CContainer>
    </CContainer>
  )
}

export default Instituciones_page
