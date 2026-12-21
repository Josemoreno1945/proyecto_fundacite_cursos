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
  CFormLabel,
  CFormSelect,
  CInputGroup,
  CInputGroupText,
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
  cilChild,
  cilEqualizer,
  cilFilterX,
  cilLowVision,
  cilPencil,
  cilPeople,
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
  OPCIONES_FILTRO_MENORES,
  ROLES_REPRESENTANTE,
  calcular_edad,
  formatear_grado,
  leer_usuario_sesion,
  obtener_nombre_completo,
} from './menores_constantes.js'
import Menores_ver_modal from './menores_ver_modal.js'
import Menores_editar_modal from './menores_editar_modal.js'
import Menores_estado_modal from './menores_estado_modal.js'
import Menores_registro from './menores_registro.js'
import './menores_module.css'

const POR_PAGINA = 5

const Menores_page = () => {
  const usuario_sesion = leer_usuario_sesion()
  const es_admin =
    usuario_sesion?.rol === 'superadmin' || usuario_sesion?.rol === 'administrador'

  const [vista_actual, set_vista_actual] = useState('menores')
  const [notificacion, set_notificacion] = useState(null)

  // Lista y paginación
  const [menores, set_menores] = useState([])
  const [cargando, set_cargando] = useState(true)
  const [cargando_accion, set_cargando_accion] = useState(false)
  const [pagina_actual, set_pagina_actual] = useState(1)

  // Buscador y filtros
  const [texto_busqueda, set_texto_busqueda] = useState('')
  const [criterio_filtro, set_criterio_filtro] = useState('nombre')
  const [filtro_estado, set_filtro_estado] = useState('todos')
  const [filtro_representante, set_filtro_representante] = useState('')
  const [busqueda_aplicada, set_busqueda_aplicada] = useState(null)
  const [filtros_abiertos, set_filtros_abiertos] = useState(false)

  // Catálogos (representantes e instituciones)
  const [representantes, set_representantes] = useState([])
  const [instituciones, set_instituciones] = useState([])
  const [cargando_catalogos, set_cargando_catalogos] = useState(true)
  const [error_catalogos, set_error_catalogos] = useState('')

  // Modal Ver
  const [modal_ver, set_modal_ver] = useState(false)
  const [cargando_ver, set_cargando_ver] = useState(false)
  const [menor_ver, set_menor_ver] = useState(null)

  // Modal Editar
  const [modal_editar, set_modal_editar] = useState(false)
  const [menor_editando, set_menor_editando] = useState(null)
  const [datos_editar, set_datos_editar] = useState({
    primer_nombre: '',
    primer_apellido: '',
    cedula: '',
    fecha_nacimiento: '',
    sexo: '',
    grado_escolar: '',
    representante_id: '',
    institucion_id: '',
  })

  // Modal Activar / Desactivar
  const [modal_estado, set_modal_estado] = useState(false)
  const [menor_estado, set_menor_estado] = useState(null)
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
    set_menores(filas)
    const max_pagina = Math.max(1, Math.ceil(filas.length / POR_PAGINA))
    set_pagina_actual((prev) => Math.min(prev, max_pagina))
  }

  //---------------------------- LISTA DE MENORES ------------------------------
  const cargar_menores = async (
    estado = filtro_estado,
    representante_id = filtro_representante,
  ) => {
    set_cargando(true)
    const estado_param = estado === 'todos' ? undefined : estado
    try {
      let result
      if (!es_admin) {
        result = await api.get('/menores_propios')
        let lista = result.data
        if (estado_param) {
          lista = lista.filter((m) => m.estado === estado_param)
        }
        aplicar_lista(lista)
        return
      }

      if (representante_id) {
        result = await api.get(`/menores_por_representante/${representante_id}`, {
          params: { estado: estado_param },
        })
      } else if (estado === 'activo') {
        result = await api.get('/menores_activos')
      } else if (estado === 'inactivo') {
        result = await api.get('/menores_inactivos')
      } else {
        result = await api.get('/menores')
      }
      aplicar_lista(result.data)
    } catch (err) {
      mostrar_error(err)
    } finally {
      set_cargando(false)
    }
  }

  //------------------------------- BUSQUEDA -----------------------------------
  const buscar_menores = async (
    criterio,
    texto,
    estado = filtro_estado,
    representante_id = filtro_representante,
  ) => {
    set_cargando(true)
    const estado_param = estado === 'todos' ? undefined : estado
    try {
      if (!es_admin) {
        const result = await api.get('/menores_propios')
        const termino = texto.toLowerCase()
        let lista = result.data.filter((m) => {
          if (criterio === 'cedula') {
            return String(m.cedula || '').includes(texto)
          }
          return obtener_nombre_completo(m).toLowerCase().includes(termino)
        })
        if (estado_param) {
          lista = lista.filter((m) => m.estado === estado_param)
        }
        aplicar_lista(lista)
        return
      }

      let result
      if (criterio === 'cedula') {
        result = await api.get('/f_cedula_menor', {
          params: { cedula: texto, estado: estado_param },
        })
      } else {
        result = await api.get('/f_nombre_menor', {
          params: { nombre: texto, estado: estado_param },
        })
      }

      let lista = result.data
      if (representante_id) {
        lista = lista.filter((m) => m.representante_id === representante_id)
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
      await buscar_menores(
        busqueda_aplicada.criterio,
        busqueda_aplicada.texto,
        filtro_estado,
        filtro_representante,
      )
    } else {
      await cargar_menores(filtro_estado, filtro_representante)
    }
  }

  //------------------------------- CATALOGOS ----------------------------------
  const cargar_catalogos = async () => {
    set_cargando_catalogos(true)
    set_error_catalogos('')
    try {
      const res_instituciones = await api.get('/instituciones_activas')
      set_instituciones(res_instituciones.data)

      if (es_admin) {
        const res_usuarios = await api.get('/usuarios_activos')
        set_representantes(
          res_usuarios.data.filter((u) => ROLES_REPRESENTANTE.includes(u.rol)),
        )
      }
    } catch (err) {
      const msg = obtener_mensaje_error(err)
      set_error_catalogos(Array.isArray(msg) ? msg.join(', ') : msg)
    } finally {
      set_cargando_catalogos(false)
    }
  }

  useEffect(() => {
    const iniciar = async () => {
      await cargar_menores()
      await cargar_catalogos()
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
      set_busqueda_aplicada(null)
      await cargar_menores(filtro_estado, filtro_representante)
      return
    }

    set_busqueda_aplicada({ criterio: criterio_filtro, texto: texto_limpio })
    await buscar_menores(criterio_filtro, texto_limpio, filtro_estado, filtro_representante)
  }

  const seleccionar_criterio_filtro = async (nuevo_criterio) => {
    set_notificacion(null)
    set_criterio_filtro(nuevo_criterio)

    const texto_limpio = texto_busqueda.trim()
    if (texto_limpio) {
      set_pagina_actual(1)
      set_busqueda_aplicada({ criterio: nuevo_criterio, texto: texto_limpio })
      await buscar_menores(nuevo_criterio, texto_limpio, filtro_estado, filtro_representante)
    }
  }

  const seleccionar_estado_filtro = async (nuevo_estado) => {
    set_notificacion(null)
    set_filtro_estado(nuevo_estado)
    set_pagina_actual(1)

    if (busqueda_aplicada) {
      await buscar_menores(
        busqueda_aplicada.criterio,
        busqueda_aplicada.texto,
        nuevo_estado,
        filtro_representante,
      )
    } else {
      await cargar_menores(nuevo_estado, filtro_representante)
    }
  }

  const cambiar_filtro_representante = async (e) => {
    const rep_id = e.target.value
    set_notificacion(null)
    set_filtro_representante(rep_id)
    set_pagina_actual(1)

    if (busqueda_aplicada) {
      await buscar_menores(
        busqueda_aplicada.criterio,
        busqueda_aplicada.texto,
        filtro_estado,
        rep_id,
      )
    } else {
      await cargar_menores(filtro_estado, rep_id)
    }
  }

  const manejar_limpiar_busqueda = async () => {
    set_notificacion(null)
    set_texto_busqueda('')
    set_busqueda_aplicada(null)
    set_pagina_actual(1)
    await cargar_menores(filtro_estado, filtro_representante)
  }

  const manejar_limpiar_filtros = async () => {
    set_notificacion(null)
    set_texto_busqueda('')
    set_criterio_filtro('nombre')
    set_filtro_estado('todos')
    set_filtro_representante('')
    set_busqueda_aplicada(null)
    set_pagina_actual(1)
    await cargar_menores('todos', '')
  }

  const manejar_recargar = async () => {
    set_notificacion(null)
    await refrescar_lista()
  }

  //------------------------------- VER DETALLE --------------------------------
  const abrir_modal_ver = async (menor) => {
    set_notificacion(null)
    set_menor_ver(menor)
    set_modal_ver(true)
    set_cargando_ver(true)

    try {
      const result = await api.get(`/menor_id/${menor.id}`)
      set_menor_ver(result.data)
    } catch (err) {
      set_modal_ver(false)
      set_menor_ver(null)
      mostrar_error(err)
    } finally {
      set_cargando_ver(false)
    }
  }

  const cerrar_modal_ver = () => {
    set_modal_ver(false)
    set_menor_ver(null)
  }

  //---------------------------------- EDITAR ----------------------------------
  const abrir_modal_editar = (menor) => {
    set_notificacion(null)
    set_menor_editando(menor)
    set_datos_editar({
      primer_nombre: menor.primer_nombre || '',
      primer_apellido: menor.primer_apellido || '',
      cedula: menor.cedula || '',
      fecha_nacimiento: menor.fecha_nacimiento ? String(menor.fecha_nacimiento).slice(0, 10) : '',
      sexo: menor.sexo || '',
      grado_escolar: menor.grado_escolar || '',
      representante_id: menor.representante_id || '',
      institucion_id: menor.institucion_id || '',
    })
    set_modal_editar(true)

    if (instituciones.length === 0 && !cargando_catalogos) {
      cargar_catalogos()
    }
  }

  const cerrar_modal_editar = () => {
    set_modal_editar(false)
    set_menor_editando(null)
    set_datos_editar({
      primer_nombre: '',
      primer_apellido: '',
      cedula: '',
      fecha_nacimiento: '',
      sexo: '',
      grado_escolar: '',
      representante_id: '',
      institucion_id: '',
    })
  }

  const manejar_cambio_editar = (e) => {
    const { name, value } = e.target
    set_datos_editar((prev) => ({ ...prev, [name]: value }))
  }

  const guardar_edicion = async (e) => {
    if (e && e.preventDefault) e.preventDefault()
    if (!menor_editando) return

    set_notificacion(null)
    set_cargando_accion(true)

    try {
      const payload = {
        primer_nombre: datos_editar.primer_nombre.trim(),
        primer_apellido: datos_editar.primer_apellido.trim(),
        cedula: datos_editar.cedula.trim(),
        fecha_nacimiento: datos_editar.fecha_nacimiento,
        sexo: datos_editar.sexo,
        grado_escolar: datos_editar.grado_escolar,
      }

      if (es_admin && datos_editar.representante_id !== (menor_editando.representante_id || '')) {
        payload.representante_id = datos_editar.representante_id
      }

      if (datos_editar.institucion_id !== (menor_editando.institucion_id || '')) {
        payload.institucion_id = datos_editar.institucion_id || null
      }

      const result = await api.put(`/editar_menor/${menor_editando.id}`, payload)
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
  const abrir_modal_estado = (menor) => {
    set_notificacion(null)
    const nuevo_estado = menor.estado === 'activo' ? 'inactivo' : 'activo'
    set_menor_estado(menor)
    set_estado_destino(nuevo_estado)
    set_modal_estado(true)
  }

  const cerrar_modal_estado = () => {
    set_modal_estado(false)
    set_menor_estado(null)
    set_estado_destino('')
  }

  const confirmar_cambio_estado = async () => {
    if (!menor_estado || !estado_destino) return

    set_notificacion(null)
    set_cargando_accion(true)

    try {
      const result = await api.put(`/cambiar_estado_menor/${menor_estado.id}`, {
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
  const registrar_menor = async (datos_registro) => {
    set_notificacion(null)
    set_cargando_accion(true)

    try {
      const payload = {
        primer_nombre: datos_registro.primer_nombre.trim(),
        primer_apellido: datos_registro.primer_apellido.trim(),
        cedula: datos_registro.cedula.trim(),
        fecha_nacimiento: datos_registro.fecha_nacimiento,
        sexo: datos_registro.sexo,
        grado_escolar: datos_registro.grado_escolar,
        institucion_id: datos_registro.institucion_id || null,
      }

      if (es_admin) {
        payload.representante_id = datos_registro.representante_id
        payload.estado = datos_registro.estado || 'activo'
      }

      const result = await api.post('/post_menor', payload)
      await refrescar_lista()
      cambiar_vista('menores', false)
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
  const total_paginas = Math.max(1, Math.ceil(menores.length / POR_PAGINA))
  const pagina_segura = Math.min(pagina_actual, total_paginas)
  const inicio_pagina = (pagina_segura - 1) * POR_PAGINA
  const menores_paginados = menores.slice(inicio_pagina, inicio_pagina + POR_PAGINA)

  const opcion_criterio_actual =
    OPCIONES_FILTRO_MENORES.find((op) => op.value === criterio_filtro) ||
    OPCIONES_FILTRO_MENORES[0]

  const tiene_filtros_activos = Boolean(
    texto_busqueda.trim() ||
      busqueda_aplicada ||
      filtro_estado !== 'todos' ||
      criterio_filtro !== 'nombre' ||
      filtro_representante,
  )

  let titulo_tabla = es_admin ? 'Listado de menores' : 'Mis menores registrados'
  if (filtro_estado === 'activo') titulo_tabla = 'Menores activos'
  if (filtro_estado === 'inactivo') titulo_tabla = 'Menores inactivos'

  return (
    <CContainer fluid className="menores_modulo p-0">
      <Message_banner
        mensaje={notificacion?.mensaje}
        tipo={notificacion?.tipo}
        on_cerrar={() => set_notificacion(null)}
      />

      <Menores_ver_modal
        visible={modal_ver}
        cargando={cargando_ver}
        menor_detalle={menor_ver}
        on_cerrar={cerrar_modal_ver}
      />

      <Menores_editar_modal
        visible={modal_editar}
        es_admin={es_admin}
        menor_editando={menor_editando}
        datos_editar={datos_editar}
        representantes={representantes}
        instituciones={instituciones}
        cargando_catalogos={cargando_catalogos}
        cargando_accion={cargando_accion}
        on_cambiar={manejar_cambio_editar}
        on_guardar={guardar_edicion}
        on_cerrar={cerrar_modal_editar}
      />

      <Menores_estado_modal
        visible={modal_estado}
        menor_objetivo={menor_estado}
        estado_destino={estado_destino}
        cargando_accion={cargando_accion}
        on_confirmar={confirmar_cambio_estado}
        on_cerrar={cerrar_modal_estado}
      />

      {/* Cabecera superior centrada: pestañas Menores y Registro */}
      <CCard className="menores_header_card border-0">
        <CCardBody className="menores_header_body menores_header_body--centrado">
          <CRow className="justify-content-center g-0">
            <CCol xs="auto" className="menores_tabs_col">
              <span
                className="menores_tabs_wrap"
                role="tablist"
                aria-label="Vistas del módulo de menores"
              >
                <CButton
                  type="button"
                  role="tab"
                  aria-selected={vista_actual === 'menores'}
                  className={`menores_tab_btn ${
                    vista_actual === 'menores' ? 'menores_tab_btn--activo' : ''
                  }`}
                  onClick={() => cambiar_vista('menores')}
                >
                  <CIcon icon={cilChild} size="sm" />
                  Menores
                </CButton>

                <CButton
                  type="button"
                  role="tab"
                  aria-selected={vista_actual === 'registro'}
                  className={`menores_tab_btn ${
                    vista_actual === 'registro' ? 'menores_tab_btn--activo' : ''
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

      {/* Contenedor deslizante animado (Menores <-> Registro) */}
      <CContainer fluid className="menores_slider_wrap p-0">
        <CContainer
          fluid
          className={`menores_slider p-0 ${
            vista_actual === 'registro' ? 'menores_slider--registro' : 'menores_slider--menores'
          }`}
        >
          {/* PANEL 1: Buscador, filtros y tabla */}
          <CContainer
            fluid
            className="menores_panel menores_panel--menores p-0"
            aria-hidden={vista_actual !== 'menores'}
            inert={vista_actual !== 'menores' ? true : undefined}
          >
            <CCard className="menores_card border-0">
              <CCardBody className="menores_filtros_body">
                <CRow className="justify-content-center align-items-center g-2">
                  <CCol xs={12} md={10} lg={8} xl={7} className="menores_buscador_fila">
                    <Buscador
                      valor={texto_busqueda}
                      placeholder={opcion_criterio_actual.placeholder}
                      etiqueta={`Buscar menores por ${opcion_criterio_actual.label.toLowerCase()}`}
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
                      className={`menores_filtro_icono_btn ${
                        filtros_abiertos ? 'menores_filtro_icono_btn--activo' : ''
                      }`}
                      onClick={() => set_filtros_abiertos((prev) => !prev)}
                      disabled={cargando_accion}
                      aria-expanded={filtros_abiertos}
                      aria-controls="menores_panel_filtros"
                      aria-label="Mostrar u ocultar filtros"
                      title="Filtros"
                    >
                      <CIcon icon={cilEqualizer} />
                      {tiene_filtros_activos && !filtros_abiertos && (
                        <span className="menores_filtro_icono_punto" aria-hidden="true" />
                      )}
                    </CButton>

                    <CButton
                      type="button"
                      className="menores_filtro_icono_btn"
                      onClick={manejar_recargar}
                      disabled={cargando || cargando_accion}
                      title="Recargar lista"
                      aria-label="Recargar lista de menores"
                    >
                      <CIcon icon={cilReload} size="sm" />
                    </CButton>
                  </CCol>
                </CRow>

                <CCollapse visible={filtros_abiertos} id="menores_panel_filtros">
                  <CRow className="justify-content-center mt-3">
                    <CCol xs={12} md={10} lg={8} xl={7}>
                      <CCard className="menores_filtros_panel border-0">
                        <CCardBody className="menores_filtros_panel_body">
                          <CRow className="g-3 align-items-center">
                            <CCol xs={12} lg={6}>
                              <span className="menores_filtros_grupo_label">Buscar por</span>
                              <CRow className="g-2 mt-1">
                                {OPCIONES_FILTRO_MENORES.map((opcion) => {
                                  const es_activo = criterio_filtro === opcion.value
                                  return (
                                    <CCol xs="auto" key={opcion.value}>
                                      <CButton
                                        type="button"
                                        size="sm"
                                        className={`menores_chip_btn ${
                                          es_activo ? 'menores_chip_btn--activo' : ''
                                        }`}
                                        onClick={() => seleccionar_criterio_filtro(opcion.value)}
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

                            <CCol xs={12} lg={6}>
                              <span className="menores_filtros_grupo_label">Estado</span>
                              <CRow className="g-2 mt-1">
                                {OPCIONES_ESTADO_LISTA.map((opcion) => {
                                  const es_activo = filtro_estado === opcion.value
                                  const clase_estado =
                                    opcion.value === 'activo'
                                      ? 'menores_chip_btn--estado_activo'
                                      : opcion.value === 'inactivo'
                                        ? 'menores_chip_btn--estado_inactivo'
                                        : ''
                                  return (
                                    <CCol xs="auto" key={opcion.value}>
                                      <CButton
                                        type="button"
                                        size="sm"
                                        className={`menores_chip_btn ${clase_estado} ${
                                          es_activo ? 'menores_chip_btn--activo' : ''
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

                            {es_admin && (
                              <CCol xs={12}>
                                <CFormLabel
                                  className="menores_form_label"
                                  htmlFor="filtro_menor_representante"
                                >
                                  Filtrar por representante
                                </CFormLabel>
                                <CInputGroup className="menores_input_group">
                                  <CInputGroupText>
                                    <CIcon icon={cilPeople} />
                                  </CInputGroupText>
                                  <CFormSelect
                                    id="filtro_menor_representante"
                                    value={filtro_representante}
                                    onChange={cambiar_filtro_representante}
                                    disabled={cargando || cargando_accion}
                                  >
                                    <option value="">Todos los representantes</option>
                                    {representantes.map((rep) => (
                                      <option key={rep.id} value={rep.id}>
                                        {obtener_nombre_completo(rep)} — C.I. {rep.cedula}
                                      </option>
                                    ))}
                                  </CFormSelect>
                                </CInputGroup>
                              </CCol>
                            )}

                            {tiene_filtros_activos && (
                              <CCol xs={12} className="d-flex justify-content-end pt-1">
                                <CButton
                                  type="button"
                                  size="sm"
                                  className="menores_btn_secundario menores_btn_limpiar_sm"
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

            {/* Tabla de menores */}
            <CCard className="menores_card border-0">
              <CCardHeader className="menores_card_header">
                <CRow className="align-items-center g-2">
                  <CCol xs={12} sm={8}>
                    <h3 className="menores_card_titulo">{titulo_tabla}</h3>
                    {busqueda_aplicada && (
                      <p className="menores_card_subtitulo">
                        Filtro activo: <strong>{opcion_criterio_actual.label}</strong> = &ldquo;
                        {busqueda_aplicada.texto}&rdquo;
                      </p>
                    )}
                  </CCol>
                  <CCol xs={12} sm={4} className="d-flex justify-content-sm-end">
                    <CBadge className="menores_contador_badge">Total: {menores.length}</CBadge>
                  </CCol>
                </CRow>
              </CCardHeader>

              <CCardBody className="menores_card_body menores_card_body--tabla">
                <CTable responsive hover align="middle" className="menores_tabla">
                  <CTableHead>
                    <CTableRow>
                      <CTableHeaderCell>Menor</CTableHeaderCell>
                      <CTableHeaderCell>Cédula</CTableHeaderCell>
                      <CTableHeaderCell>Grado escolar</CTableHeaderCell>
                      <CTableHeaderCell>Representante</CTableHeaderCell>
                      <CTableHeaderCell>Estado</CTableHeaderCell>
                      <CTableHeaderCell className="menores_acciones_col_header">
                        Acciones
                      </CTableHeaderCell>
                    </CTableRow>
                  </CTableHead>

                  <CTableBody>
                    {cargando ? (
                      <CTableRow>
                        <CTableDataCell colSpan={6} className="menores_tabla_estado_celda">
                          <CSpinner color="primary" />
                          <p className="menores_tabla_estado_texto">Cargando menores...</p>
                        </CTableDataCell>
                      </CTableRow>
                    ) : menores_paginados.length === 0 ? (
                      <CTableRow>
                        <CTableDataCell colSpan={6} className="menores_tabla_estado_celda">
                          <p className="menores_tabla_estado_texto m-0">
                            No se encontraron menores con los criterios seleccionados.
                          </p>
                        </CTableDataCell>
                      </CTableRow>
                    ) : (
                      menores_paginados.map((menor) => {
                        const es_activo = menor.estado === 'activo'
                        const nombre_completo = obtener_nombre_completo(menor)
                        const edad = calcular_edad(menor.fecha_nacimiento)

                        return (
                          <CTableRow key={menor.id}>
                            <CTableDataCell>
                              <span className="menores_celda_nombre">{nombre_completo}</span>
                              {edad !== null && (
                                <CBadge className="menores_celda_edad">
                                  {edad} {edad === 1 ? 'año' : 'años'}
                                </CBadge>
                              )}
                            </CTableDataCell>

                            <CTableDataCell className="menores_celda_cedula">
                              {menor.cedula ? (
                                menor.cedula
                              ) : (
                                <span className="menores_celda_vacia">Sin cédula</span>
                              )}
                            </CTableDataCell>

                            <CTableDataCell>
                              <CBadge className="menores_badge_grado">
                                {formatear_grado(menor.grado_escolar)}
                              </CBadge>
                            </CTableDataCell>

                            <CTableDataCell className="menores_celda_texto">
                              {menor.representante || '—'}
                            </CTableDataCell>

                            <CTableDataCell>
                              <CBadge
                                className={`menores_badge_estado ${
                                  es_activo
                                    ? 'menores_badge_estado--activo'
                                    : 'menores_badge_estado--inactivo'
                                }`}
                              >
                                <span
                                  className="menores_badge_estado_punto"
                                  aria-hidden="true"
                                />
                                {es_activo ? 'Activo' : 'Inactivo'}
                              </CBadge>
                            </CTableDataCell>

                            <CTableDataCell className="menores_acciones_celda">
                              <CButton
                                type="button"
                                className="menores_accion_btn menores_accion_btn--ver"
                                onClick={() => abrir_modal_ver(menor)}
                                title="Ver detalle"
                                aria-label={`Ver detalle de ${nombre_completo}`}
                                disabled={cargando_accion}
                              >
                                <CIcon icon={cilLowVision} size="sm" />
                              </CButton>

                              <CButton
                                type="button"
                                className="menores_accion_btn menores_accion_btn--editar"
                                onClick={() => abrir_modal_editar(menor)}
                                title="Editar menor"
                                aria-label={`Editar a ${nombre_completo}`}
                                disabled={cargando_accion}
                              >
                                <CIcon icon={cilPencil} size="sm" />
                              </CButton>

                              {es_admin && (
                                <CButton
                                  type="button"
                                  className={`menores_accion_btn ${
                                    es_activo
                                      ? 'menores_accion_btn--desactivar'
                                      : 'menores_accion_btn--activar'
                                  }`}
                                  onClick={() => abrir_modal_estado(menor)}
                                  title={es_activo ? 'Desactivar menor' : 'Activar menor'}
                                  aria-label={
                                    es_activo
                                      ? `Desactivar a ${nombre_completo}`
                                      : `Activar a ${nombre_completo}`
                                  }
                                  disabled={cargando_accion}
                                >
                                  <CIcon
                                    icon={es_activo ? cilXCircle : cilCheckCircle}
                                    size="sm"
                                  />
                                </CButton>
                              )}
                            </CTableDataCell>
                          </CTableRow>
                        )
                      })
                    )}
                  </CTableBody>
                </CTable>
              </CCardBody>

              <CCardFooter className="menores_card_footer">
                <Paginacion
                  pagina_actual={pagina_segura}
                  total_registros={menores.length}
                  por_pagina={POR_PAGINA}
                  on_cambiar_pagina={set_pagina_actual}
                  mostrar_resumen={false}
                  mostrar_siempre
                  etiqueta_registros="menores"
                  deshabilitado={cargando || cargando_accion}
                  className="menores_paginacion_centrada"
                />
              </CCardFooter>
            </CCard>
          </CContainer>

          {/* PANEL 2: Formulario de Registro de Menor */}
          <CContainer
            fluid
            className="menores_panel menores_panel--registro p-0"
            aria-hidden={vista_actual !== 'registro'}
            inert={vista_actual !== 'registro' ? true : undefined}
          >
            <Menores_registro
              es_admin={es_admin}
              representantes={representantes}
              instituciones={instituciones}
              cargando_catalogos={cargando_catalogos}
              error_catalogos={error_catalogos}
              on_reintentar_catalogos={cargar_catalogos}
              cargando_accion={cargando_accion}
              on_notificacion={set_notificacion}
              on_registrar={registrar_menor}
              on_volver_menores={() => cambiar_vista('menores')}
            />
          </CContainer>
        </CContainer>
      </CContainer>
    </CContainer>
  )
}

export default Menores_page
