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
  cilLowVision,
  cilPencil,
  cilPeople,
  cilReload,
  cilUserPlus,
  cilXCircle,
} from '@coreui/icons'
import Message_banner from '../../../components/message_banner.js'
import Buscador from '../../../components/ui/buscador.js'
import Paginacion from '../../../components/ui/paginacion.js'
import api from '../../../services/api.js'
import { obtener_mensaje_error, obtener_mensaje_exito } from '../../../utils/errores.js'
import {
  OPCIONES_ESTADO_LISTA,
  OPCIONES_FILTRO_USUARIOS,
  es_rol_con_institucion,
  formatear_rol,
  leer_usuario_sesion,
  obtener_clase_badge_rol,
  obtener_nombre_completo,
} from './usuarios_constantes.js'
import Usuarios_ver_modal from './usuarios_ver_modal.js'
import Usuarios_editar_modal from './usuarios_editar_modal.js'
import Usuarios_estado_modal from './usuarios_estado_modal.js'
import Usuarios_registro from './usuarios_registro.js'
import './usuarios_module.css'

const POR_PAGINA = 5

const Usuarios_page = () => {
  const usuario_sesion = leer_usuario_sesion()

  const [vista_actual, set_vista_actual] = useState('usuarios')
  const [notificacion, set_notificacion] = useState(null)

  // Lista y carga
  const [usuarios, set_usuarios] = useState([])
  const [cargando, set_cargando] = useState(true)
  const [cargando_accion, set_cargando_accion] = useState(false)
  const [pagina_actual, set_pagina_actual] = useState(1)

  // Buscador y filtros
  const [texto_busqueda, set_texto_busqueda] = useState('')
  const [criterio_filtro, set_criterio_filtro] = useState('cedula')
  const [filtro_estado, set_filtro_estado] = useState('todos')
  const [busqueda_aplicada, set_busqueda_aplicada] = useState(null)
  const [filtros_abiertos, set_filtros_abiertos] = useState(false)

  // Catálogos
  const [roles, set_roles] = useState([])
  const [profesiones, set_profesiones] = useState([])
  const [instituciones, set_instituciones] = useState([])
  const [cargando_catalogos, set_cargando_catalogos] = useState(true)
  const [error_catalogos, set_error_catalogos] = useState('')

  // Modal Ver
  const [modal_ver, set_modal_ver] = useState(false)
  const [cargando_ver, set_cargando_ver] = useState(false)
  const [usuario_ver, set_usuario_ver] = useState(null)

  // Modal Editar
  const [modal_editar, set_modal_editar] = useState(false)
  const [usuario_editando, set_usuario_editando] = useState(null)
  const [datos_editar, set_datos_editar] = useState({
    correo: '',
    telefono: '',
    institucion_id: '',
  })

  // Modal Activar / Desactivar
  const [modal_estado, set_modal_estado] = useState(false)
  const [usuario_estado, set_usuario_estado] = useState(null)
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

  //---------------------------- LISTA DE USUARIOS ----------------------------
  const cargar_usuarios = async (estado = filtro_estado) => {
    set_cargando(true)
    try {
      let result
      if (estado === 'activo') {
        result = await api.get('/usuarios_activos')
      } else if (estado === 'inactivo') {
        result = await api.get('/usuarios_inactivos')
      } else {
        result = await api.get('/usuarios')
      }
      set_usuarios(result.data)
      const max_pagina = Math.max(1, Math.ceil(result.data.length / POR_PAGINA))
      set_pagina_actual((prev) => Math.min(prev, max_pagina))
    } catch (err) {
      mostrar_error(err)
    } finally {
      set_cargando(false)
    }
  }

  //------------------------------- BUSQUEDA ---------------------------------
  const buscar_usuarios = async (criterio, texto, estado = filtro_estado) => {
    set_cargando(true)
    const estado_param = estado === 'todos' ? undefined : estado
    try {
      let result
      if (criterio === 'nombre') {
        result = await api.get('/f_nombre', { params: { nombre: texto, estado: estado_param } })
      } else if (criterio === 'correo') {
        result = await api.get('/f_correo', { params: { correo: texto, estado: estado_param } })
      } else if (criterio === 'rol') {
        result = await api.get('/f_rol', { params: { nombre: texto, estado: estado_param } })
      } else {
        result = await api.get('/f_cedula', { params: { cedula: texto, estado: estado_param } })
      }
      set_usuarios(result.data)
      const max_pagina = Math.max(1, Math.ceil(result.data.length / POR_PAGINA))
      set_pagina_actual((prev) => Math.min(prev, max_pagina))
    } catch (err) {
      mostrar_error(err)
    } finally {
      set_cargando(false)
    }
  }

  const refrescar_lista = async () => {
    if (busqueda_aplicada) {
      await buscar_usuarios(busqueda_aplicada.criterio, busqueda_aplicada.texto, filtro_estado)
    } else {
      await cargar_usuarios(filtro_estado)
    }
  }

  //------------------------------- CATALOGOS --------------------------------
  const cargar_catalogos = async () => {
    set_cargando_catalogos(true)
    set_error_catalogos('')
    try {
      const res_roles = await api.get('/roles_activos')
      const es_superadmin = usuario_sesion?.rol === 'superadmin'
      set_roles(
        res_roles.data.filter(
          (rol) => rol.nombre !== 'superadmin' && (es_superadmin || rol.nombre !== 'administrador'),
        ),
      )

      const res_profesiones = await api.get('/profesiones')
      set_profesiones(res_profesiones.data)

      const res_instituciones = await api.get('/instituciones_activas')
      set_instituciones(res_instituciones.data)
    } catch (err) {
      const msg = obtener_mensaje_error(err)
      set_error_catalogos(Array.isArray(msg) ? msg.join(', ') : msg)
    } finally {
      set_cargando_catalogos(false)
    }
  }

  useEffect(() => {
    const iniciar = async () => {
      await cargar_usuarios()
      await cargar_catalogos()
    }
    iniciar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  //------------------------- BUSCADOR Y FILTROS ----------------------------
  const manejar_buscar = async (texto) => {
    set_notificacion(null)
    const texto_limpio = (texto || '').trim()
    set_pagina_actual(1)

    if (!texto_limpio) {
      set_busqueda_aplicada(null)
      await cargar_usuarios(filtro_estado)
      return
    }

    set_busqueda_aplicada({ criterio: criterio_filtro, texto: texto_limpio })
    await buscar_usuarios(criterio_filtro, texto_limpio, filtro_estado)
  }

  const seleccionar_criterio_filtro = async (nuevo_criterio) => {
    set_notificacion(null)
    set_criterio_filtro(nuevo_criterio)

    const texto_limpio = texto_busqueda.trim()
    if (texto_limpio) {
      set_pagina_actual(1)
      set_busqueda_aplicada({ criterio: nuevo_criterio, texto: texto_limpio })
      await buscar_usuarios(nuevo_criterio, texto_limpio, filtro_estado)
    }
  }

  const seleccionar_estado_filtro = async (nuevo_estado) => {
    set_notificacion(null)
    set_filtro_estado(nuevo_estado)
    set_pagina_actual(1)

    if (busqueda_aplicada) {
      await buscar_usuarios(busqueda_aplicada.criterio, busqueda_aplicada.texto, nuevo_estado)
    } else {
      await cargar_usuarios(nuevo_estado)
    }
  }

  const manejar_limpiar_busqueda = async () => {
    set_notificacion(null)
    set_texto_busqueda('')
    set_busqueda_aplicada(null)
    set_pagina_actual(1)
    await cargar_usuarios(filtro_estado)
  }

  const manejar_limpiar_filtros = async () => {
    set_notificacion(null)
    set_texto_busqueda('')
    set_criterio_filtro('cedula')
    set_filtro_estado('todos')
    set_busqueda_aplicada(null)
    set_pagina_actual(1)
    await cargar_usuarios('todos')
  }

  const manejar_recargar = async () => {
    set_notificacion(null)
    await refrescar_lista()
  }

  //------------------------------- VER DETALLE ------------------------------
  const abrir_modal_ver = async (usuario) => {
    set_notificacion(null)
    set_usuario_ver(usuario)
    set_modal_ver(true)
    set_cargando_ver(true)

    try {
      const result = await api.get(`/usuarios_id/${usuario.id}`)
      set_usuario_ver(result.data)
    } catch (err) {
      set_modal_ver(false)
      set_usuario_ver(null)
      mostrar_error(err)
    } finally {
      set_cargando_ver(false)
    }
  }

  const cerrar_modal_ver = () => {
    set_modal_ver(false)
    set_usuario_ver(null)
  }

  //--------------------------------- EDITAR ---------------------------------
  const abrir_modal_editar = (usuario) => {
    set_notificacion(null)
    set_usuario_editando(usuario)
    set_datos_editar({
      correo: usuario.correo || '',
      telefono: usuario.telefono || '',
      institucion_id: usuario.institucion_id || '',
    })
    set_modal_editar(true)

    if (es_rol_con_institucion(usuario.rol) && instituciones.length === 0 && !cargando_catalogos) {
      cargar_catalogos()
    }
  }

  const cerrar_modal_editar = () => {
    set_modal_editar(false)
    set_usuario_editando(null)
    set_datos_editar({ correo: '', telefono: '', institucion_id: '' })
  }

  const manejar_cambio_editar = (e) => {
    const { name, value } = e.target
    set_datos_editar((prev) => ({ ...prev, [name]: value }))
  }

  const guardar_edicion = async (e) => {
    if (e && e.preventDefault) e.preventDefault()
    if (!usuario_editando) return

    set_notificacion(null)
    set_cargando_accion(true)

    try {
      const payload = {
        correo: datos_editar.correo.trim(),
        telefono: datos_editar.telefono.trim(),
      }
      if (es_rol_con_institucion(usuario_editando.rol)) {
        payload.institucion_id = datos_editar.institucion_id || null
      }

      const result = await api.put(`/editar_usuario/${usuario_editando.id}`, payload)
      cerrar_modal_editar()
      await refrescar_lista()
      mostrar_exito(result)
    } catch (err) {
      mostrar_error(err)
    } finally {
      set_cargando_accion(false)
    }
  }

  //-------------------------- ACTIVAR / DESACTIVAR --------------------------
  const abrir_modal_estado = (usuario) => {
    set_notificacion(null)
    const nuevo_estado = usuario.estado === 'activo' ? 'inactivo' : 'activo'
    set_usuario_estado(usuario)
    set_estado_destino(nuevo_estado)
    set_modal_estado(true)
  }

  const cerrar_modal_estado = () => {
    set_modal_estado(false)
    set_usuario_estado(null)
    set_estado_destino('')
  }

  const confirmar_cambio_estado = async () => {
    if (!usuario_estado || !estado_destino) return

    set_notificacion(null)
    set_cargando_accion(true)

    try {
      const result = await api.put(`/cambiar_estado_usuario/${usuario_estado.id}`, {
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

  //------------------------------- REGISTRAR --------------------------------
  const registrar_usuario = async (datos_registro, permite_institucion) => {
    set_notificacion(null)

    if (datos_registro.contrasena !== datos_registro.confirmar_contrasena) {
      mostrar_error('Las contraseñas no coinciden')
      return false
    }

    set_cargando_accion(true)

    try {
      const payload = {
        primer_nombre: datos_registro.primer_nombre.trim(),
        primer_apellido: datos_registro.primer_apellido.trim(),
        cedula: datos_registro.cedula.trim(),
        sexo: datos_registro.sexo,
        nivel_instruccion: datos_registro.nivel_instruccion,
        correo: datos_registro.correo.trim(),
        telefono: datos_registro.telefono.trim(),
        rol_id: datos_registro.rol_id,
        profesion_id: datos_registro.profesion_id || null,
        institucion_id: permite_institucion ? datos_registro.institucion_id || null : null,
        estado: datos_registro.estado || 'activo',
        contrasena: datos_registro.contrasena,
      }

      const result = await api.post('/post_usuario', payload)
      await refrescar_lista()
      cambiar_vista('usuarios', false)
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
  const total_paginas = Math.max(1, Math.ceil(usuarios.length / POR_PAGINA))
  const pagina_segura = Math.min(pagina_actual, total_paginas)
  const inicio_pagina = (pagina_segura - 1) * POR_PAGINA
  const usuarios_paginados = usuarios.slice(inicio_pagina, inicio_pagina + POR_PAGINA)

  const opcion_criterio_actual =
    OPCIONES_FILTRO_USUARIOS.find((op) => op.value === criterio_filtro) ||
    OPCIONES_FILTRO_USUARIOS[0]

  const tiene_filtros_activos = Boolean(
    texto_busqueda.trim() ||
      busqueda_aplicada ||
      filtro_estado !== 'todos' ||
      criterio_filtro !== 'cedula',
  )

  let titulo_tabla = 'Listado de usuarios'
  if (filtro_estado === 'activo') titulo_tabla = 'Usuarios activos'
  if (filtro_estado === 'inactivo') titulo_tabla = 'Usuarios inactivos'

  return (
    <CContainer fluid className="usuarios_modulo p-0">
      <Message_banner
        mensaje={notificacion?.mensaje}
        tipo={notificacion?.tipo}
        on_cerrar={() => set_notificacion(null)}
      />

      <Usuarios_ver_modal
        visible={modal_ver}
        cargando={cargando_ver}
        usuario_detalle={usuario_ver}
        on_cerrar={cerrar_modal_ver}
      />

      <Usuarios_editar_modal
        visible={modal_editar}
        usuario_editando={usuario_editando}
        datos_editar={datos_editar}
        instituciones={instituciones}
        cargando_instituciones={cargando_catalogos}
        cargando_accion={cargando_accion}
        on_cambiar={manejar_cambio_editar}
        on_guardar={guardar_edicion}
        on_cerrar={cerrar_modal_editar}
      />

      <Usuarios_estado_modal
        visible={modal_estado}
        usuario_objetivo={usuario_estado}
        estado_destino={estado_destino}
        cargando_accion={cargando_accion}
        on_confirmar={confirmar_cambio_estado}
        on_cerrar={cerrar_modal_estado}
      />

      {/* Cabecera superior centrada: pestañas Usuarios y Registro */}
      <CCard className="usuarios_header_card border-0">
        <CCardBody className="usuarios_header_body usuarios_header_body--centrado">
          <CRow className="justify-content-center g-0">
            <CCol xs="auto" className="usuarios_tabs_col">
              <span
                className="usuarios_tabs_wrap"
                role="tablist"
                aria-label="Vistas del módulo de usuarios"
              >
                <CButton
                  type="button"
                  role="tab"
                  aria-selected={vista_actual === 'usuarios'}
                  className={`usuarios_tab_btn ${
                    vista_actual === 'usuarios' ? 'usuarios_tab_btn--activo' : ''
                  }`}
                  onClick={() => cambiar_vista('usuarios')}
                >
                  <CIcon icon={cilPeople} size="sm" />
                  Usuarios
                </CButton>

                <CButton
                  type="button"
                  role="tab"
                  aria-selected={vista_actual === 'registro'}
                  className={`usuarios_tab_btn ${
                    vista_actual === 'registro' ? 'usuarios_tab_btn--activo' : ''
                  }`}
                  onClick={() => cambiar_vista('registro')}
                >
                  <CIcon icon={cilUserPlus} size="sm" />
                  Registro
                </CButton>
              </span>
            </CCol>
          </CRow>
        </CCardBody>
      </CCard>

      {/* Contenedor deslizante animado (Usuarios <-> Registro) */}
      <CContainer fluid className="usuarios_slider_wrap p-0">
        <CContainer
          fluid
          className={`usuarios_slider p-0 ${
            vista_actual === 'registro' ? 'usuarios_slider--registro' : 'usuarios_slider--usuarios'
          }`}
        >
          {/* PANEL 1: Buscador, filtros y tabla */}
          <CContainer
            fluid
            className="usuarios_panel usuarios_panel--usuarios p-0"
            aria-hidden={vista_actual !== 'usuarios'}
            inert={vista_actual !== 'usuarios' ? true : undefined}
          >
            <CCard className="usuarios_card border-0">
              <CCardBody className="usuarios_filtros_body">
                <CRow className="justify-content-center align-items-center g-2">
                  <CCol xs={12} md={10} lg={8} xl={7} className="usuarios_buscador_fila">
                    <Buscador
                      valor={texto_busqueda}
                      placeholder={opcion_criterio_actual.placeholder}
                      etiqueta={`Buscar usuarios por ${opcion_criterio_actual.label.toLowerCase()}`}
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
                      className={`usuarios_filtro_icono_btn ${
                        filtros_abiertos ? 'usuarios_filtro_icono_btn--activo' : ''
                      }`}
                      onClick={() => set_filtros_abiertos((prev) => !prev)}
                      disabled={cargando_accion}
                      aria-expanded={filtros_abiertos}
                      aria-controls="usuarios_panel_filtros"
                      aria-label="Mostrar u ocultar filtros"
                      title="Filtros"
                    >
                      <CIcon icon={cilEqualizer} />
                      {tiene_filtros_activos && !filtros_abiertos && (
                        <span className="usuarios_filtro_icono_punto" aria-hidden="true" />
                      )}
                    </CButton>

                    <CButton
                      type="button"
                      className="usuarios_filtro_icono_btn"
                      onClick={manejar_recargar}
                      disabled={cargando || cargando_accion}
                      title="Recargar lista"
                      aria-label="Recargar lista de usuarios"
                    >
                      <CIcon icon={cilReload} size="sm" />
                    </CButton>
                  </CCol>
                </CRow>

                <CCollapse visible={filtros_abiertos} id="usuarios_panel_filtros">
                  <CRow className="justify-content-center mt-3">
                    <CCol xs={12} md={10} lg={8} xl={7}>
                      <CCard className="usuarios_filtros_panel border-0">
                        <CCardBody className="usuarios_filtros_panel_body">
                          <CRow className="g-3 align-items-center">
                            <CCol xs={12} lg={7}>
                              <span className="usuarios_filtros_grupo_label">Buscar por</span>
                              <CRow className="g-2 mt-1">
                                {OPCIONES_FILTRO_USUARIOS.map((opcion) => {
                                  const es_activo = criterio_filtro === opcion.value
                                  return (
                                    <CCol xs="auto" key={opcion.value}>
                                      <CButton
                                        type="button"
                                        size="sm"
                                        className={`usuarios_chip_btn ${
                                          es_activo ? 'usuarios_chip_btn--activo' : ''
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

                            <CCol xs={12} lg={5}>
                              <span className="usuarios_filtros_grupo_label">Estado</span>
                              <CRow className="g-2 mt-1">
                                {OPCIONES_ESTADO_LISTA.map((opcion) => {
                                  const es_activo = filtro_estado === opcion.value
                                  const clase_estado =
                                    opcion.value === 'activo'
                                      ? 'usuarios_chip_btn--estado_activo'
                                      : opcion.value === 'inactivo'
                                        ? 'usuarios_chip_btn--estado_inactivo'
                                        : ''
                                  return (
                                    <CCol xs="auto" key={opcion.value}>
                                      <CButton
                                        type="button"
                                        size="sm"
                                        className={`usuarios_chip_btn ${clase_estado} ${
                                          es_activo ? 'usuarios_chip_btn--activo' : ''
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
                                  className="usuarios_btn_secundario usuarios_btn_limpiar_sm"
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

            {/* Tabla de usuarios */}
            <CCard className="usuarios_card border-0">
              <CCardHeader className="usuarios_card_header">
                <CRow className="align-items-center g-2">
                  <CCol xs={12} sm={8}>
                    <h3 className="usuarios_card_titulo">{titulo_tabla}</h3>
                    {busqueda_aplicada && (
                      <p className="usuarios_card_subtitulo">
                        Filtro activo: <strong>{opcion_criterio_actual.label}</strong> = &ldquo;
                        {busqueda_aplicada.texto}&rdquo;
                      </p>
                    )}
                  </CCol>
                  <CCol xs={12} sm={4} className="d-flex justify-content-sm-end">
                    <CBadge className="usuarios_contador_badge">Total: {usuarios.length}</CBadge>
                  </CCol>
                </CRow>
              </CCardHeader>

              <CCardBody className="usuarios_card_body usuarios_card_body--tabla">
                <CTable responsive hover align="middle" className="usuarios_tabla">
                  <CTableHead>
                    <CTableRow>
                      <CTableHeaderCell>Usuario</CTableHeaderCell>
                      <CTableHeaderCell>Cédula</CTableHeaderCell>
                      <CTableHeaderCell>Correo electrónico</CTableHeaderCell>
                      <CTableHeaderCell>Rol</CTableHeaderCell>
                      <CTableHeaderCell>Estado</CTableHeaderCell>
                      <CTableHeaderCell className="usuarios_acciones_col_header">
                        Acciones
                      </CTableHeaderCell>
                    </CTableRow>
                  </CTableHead>

                  <CTableBody>
                    {cargando ? (
                      <CTableRow>
                        <CTableDataCell colSpan={6} className="usuarios_tabla_estado_celda">
                          <CSpinner color="primary" />
                          <p className="usuarios_tabla_estado_texto">Cargando usuarios...</p>
                        </CTableDataCell>
                      </CTableRow>
                    ) : usuarios_paginados.length === 0 ? (
                      <CTableRow>
                        <CTableDataCell colSpan={6} className="usuarios_tabla_estado_celda">
                          <p className="usuarios_tabla_estado_texto m-0">
                            No se encontraron usuarios con los criterios seleccionados.
                          </p>
                        </CTableDataCell>
                      </CTableRow>
                    ) : (
                      usuarios_paginados.map((usuario) => {
                        const es_activo = usuario.estado === 'activo'
                        const es_propio = usuario_sesion?.id === usuario.id
                        const es_protegido = Boolean(usuario.usuario_protegido)
                        const es_superadmin_sesion = usuario_sesion?.rol === 'superadmin'
                        const restringido_por_jerarquia =
                          (usuario.rol === 'superadmin' || usuario.rol === 'administrador') &&
                          !es_superadmin_sesion
                        const puede_editar =
                          (!es_protegido && !restringido_por_jerarquia) || es_propio
                        const puede_cambiar_estado =
                          !es_protegido && !restringido_por_jerarquia && !es_propio
                        const nombre_completo = obtener_nombre_completo(usuario)

                        return (
                          <CTableRow key={usuario.id}>
                            <CTableDataCell>
                              <span className="usuarios_celda_nombre">{nombre_completo}</span>
                              {es_protegido && (
                                <CBadge className="usuarios_celda_protegido">Protegido</CBadge>
                              )}
                            </CTableDataCell>

                            <CTableDataCell className="usuarios_celda_cedula">
                              {usuario.cedula}
                            </CTableDataCell>

                            <CTableDataCell className="usuarios_celda_correo">
                              {usuario.correo ? (
                                usuario.correo
                              ) : (
                                <span className="usuarios_celda_vacia">Sin correo</span>
                              )}
                            </CTableDataCell>

                            <CTableDataCell>
                              <CBadge
                                className={`usuarios_badge_rol ${obtener_clase_badge_rol(usuario.rol)}`}
                              >
                                {formatear_rol(usuario.rol)}
                              </CBadge>
                            </CTableDataCell>

                            <CTableDataCell>
                              <CBadge
                                className={`usuarios_badge_estado ${
                                  es_activo
                                    ? 'usuarios_badge_estado--activo'
                                    : 'usuarios_badge_estado--inactivo'
                                }`}
                              >
                                <span className="usuarios_badge_estado_punto" aria-hidden="true" />
                                {es_activo ? 'Activo' : 'Inactivo'}
                              </CBadge>
                            </CTableDataCell>

                            <CTableDataCell className="usuarios_acciones_celda">
                              <CButton
                                type="button"
                                className="usuarios_accion_btn usuarios_accion_btn--ver"
                                onClick={() => abrir_modal_ver(usuario)}
                                title="Ver detalle"
                                aria-label={`Ver detalle de ${nombre_completo}`}
                                disabled={cargando_accion}
                              >
                                <CIcon icon={cilLowVision} size="sm" />
                              </CButton>

                              <CButton
                                type="button"
                                className="usuarios_accion_btn usuarios_accion_btn--editar"
                                onClick={() => abrir_modal_editar(usuario)}
                                title={
                                  puede_editar
                                    ? 'Editar usuario'
                                    : es_protegido
                                      ? 'Usuario protegido: solo puede editarse a sí mismo'
                                      : 'Solo el superadministrador puede editar este usuario'
                                }
                                aria-label={`Editar a ${nombre_completo}`}
                                disabled={cargando_accion || !puede_editar}
                              >
                                <CIcon icon={cilPencil} size="sm" />
                              </CButton>

                              <CButton
                                type="button"
                                className={`usuarios_accion_btn ${
                                  es_activo
                                    ? 'usuarios_accion_btn--desactivar'
                                    : 'usuarios_accion_btn--activar'
                                }`}
                                onClick={() => abrir_modal_estado(usuario)}
                                title={
                                  es_protegido
                                    ? 'Usuario protegido'
                                    : es_propio
                                      ? 'No puedes cambiar el estado de tu propia cuenta'
                                      : restringido_por_jerarquia
                                        ? 'Solo el superadministrador puede cambiar el estado de este usuario'
                                        : es_activo
                                          ? 'Desactivar usuario'
                                          : 'Activar usuario'
                                }
                                aria-label={
                                  es_activo
                                    ? `Desactivar a ${nombre_completo}`
                                    : `Activar a ${nombre_completo}`
                                }
                                disabled={cargando_accion || !puede_cambiar_estado}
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

              <CCardFooter className="usuarios_card_footer">
                <Paginacion
                  pagina_actual={pagina_segura}
                  total_registros={usuarios.length}
                  por_pagina={POR_PAGINA}
                  on_cambiar_pagina={set_pagina_actual}
                  mostrar_resumen={false}
                  mostrar_siempre
                  etiqueta_registros="usuarios"
                  deshabilitado={cargando || cargando_accion}
                  className="usuarios_paginacion_centrada"
                />
              </CCardFooter>
            </CCard>
          </CContainer>

          {/* PANEL 2: Formulario de Registro de Usuario */}
          <CContainer
            fluid
            className="usuarios_panel usuarios_panel--registro p-0"
            aria-hidden={vista_actual !== 'registro'}
            inert={vista_actual !== 'registro' ? true : undefined}
          >
            <Usuarios_registro
              roles={roles}
              profesiones={profesiones}
              instituciones={instituciones}
              cargando_catalogos={cargando_catalogos}
              error_catalogos={error_catalogos}
              on_reintentar_catalogos={cargar_catalogos}
              cargando_accion={cargando_accion}
              on_notificacion={set_notificacion}
              on_registrar={registrar_usuario}
              on_volver_usuarios={() => cambiar_vista('usuarios')}
            />
          </CContainer>
        </CContainer>
      </CContainer>
    </CContainer>
  )
}

export default Usuarios_page
