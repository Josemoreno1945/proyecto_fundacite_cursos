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
  cilLockLocked,
  cilLockUnlocked,
  cilLowVision,
  cilPencil,
  cilPlus,
  cilReload,
  cilShieldAlt,
  cilXCircle,
} from '@coreui/icons'
import Message_banner from '../../../components/message_banner.js'
import Buscador from '../../../components/ui/buscador.js'
import Paginacion from '../../../components/ui/paginacion.js'
import api from '../../../services/api.js'
import { obtener_mensaje_error, obtener_mensaje_exito } from '../../../utils/errores.js'
import {
  OPCIONES_ESTADO_LISTA,
  ROLES_PROTEGIDOS,
  formatear_permiso,
  formatear_rol,
  leer_usuario_sesion,
  obtener_clase_badge_rol,
} from './roles_permisos_constantes.js'
import Roles_ver_modal from './roles_ver_modal.js'
import Roles_editar_modal from './roles_editar_modal.js'
import Roles_estado_modal from './roles_estado_modal.js'
import Roles_asignar_permisos_modal from './roles_asignar_permisos_modal.js'
import Roles_permisos_registro from './roles_permisos_registro.js'
import './roles_permisos_module.css'

const POR_PAGINA = 5

const Roles_permisos_page = () => {
  const usuario_sesion = leer_usuario_sesion()
  const es_superadmin = usuario_sesion?.rol === 'superadmin'

  const [seccion_activa, set_seccion_activa] = useState('roles')
  const [modo_registro, set_modo_registro] = useState(false)
  const [notificacion, set_notificacion] = useState(null)
  const [cargando_accion, set_cargando_accion] = useState(false)

  // Catálogos completos (para registro de roles disponibles y modal de asignación)
  const [catalogo_roles, set_catalogo_roles] = useState([])
  const [catalogo_permisos, set_catalogo_permisos] = useState([])

  // ---------------- SECCIÓN 1: ROLES ----------------
  const [roles, set_roles] = useState([])
  const [cargando_roles, set_cargando_roles] = useState(true)
  const [pagina_roles, set_pagina_roles] = useState(1)
  const [busqueda_roles, set_busqueda_roles] = useState('')
  const [busqueda_roles_aplicada, set_busqueda_roles_aplicada] = useState('')
  const [filtro_estado_rol, set_filtro_estado_rol] = useState('todos')
  const [filtros_roles_abiertos, set_filtros_roles_abiertos] = useState(false)

  // ---------------- SECCIÓN 2: PERMISOS ----------------
  const [permisos, set_permisos] = useState([])
  const [cargando_permisos, set_cargando_permisos] = useState(true)
  const [pagina_permisos, set_pagina_permisos] = useState(1)
  const [busqueda_permisos, set_busqueda_permisos] = useState('')
  const [busqueda_permisos_aplicada, set_busqueda_permisos_aplicada] = useState('')

  // ---------------- MODAL VER ----------------
  const [modal_ver, set_modal_ver] = useState(false)
  const [cargando_ver, set_cargando_ver] = useState(false)
  const [tipo_ver, set_tipo_ver] = useState('roles')
  const [registro_ver, set_registro_ver] = useState(null)
  const [permisos_ver, set_permisos_ver] = useState([])

  // ---------------- MODAL EDITAR ROL ----------------
  const [modal_editar, set_modal_editar] = useState(false)
  const [rol_editando, set_rol_editando] = useState(null)
  const [datos_editar, set_datos_editar] = useState({ descripcion: '' })

  // ---------------- MODAL ACTIVAR / DESACTIVAR ROL ----------------
  const [modal_estado, set_modal_estado] = useState(false)
  const [rol_estado, set_rol_estado] = useState(null)
  const [estado_destino, set_estado_destino] = useState('')

  // ---------------- MODAL GESTIONAR PERMISOS DE ROL ----------------
  const [modal_permisos, set_modal_permisos] = useState(false)
  const [cargando_modal_permisos, set_cargando_modal_permisos] = useState(false)
  const [rol_permisos, set_rol_permisos] = useState(null)
  const [permisos_del_rol, set_permisos_del_rol] = useState([])

  const mostrar_error = (err) => {
    set_notificacion({ tipo: 'error', mensaje: obtener_mensaje_error(err) })
  }

  const mostrar_exito = (res) => {
    set_notificacion({ tipo: 'exito', mensaje: obtener_mensaje_exito(res) })
  }

  const cambiar_seccion = (nueva_seccion, limpiar_alerta = true) => {
    if (limpiar_alerta) set_notificacion(null)
    set_seccion_activa(nueva_seccion)
    set_modo_registro(false)
  }

  const alternar_registro = () => {
    set_notificacion(null)
    set_modo_registro((prev) => !prev)
  }

  //============================== CARGAS ROLES ================================
  const cargar_catalogo_roles = async () => {
    try {
      const result = await api.get('/roles')
      set_catalogo_roles(result.data)
    } catch {
      // El error visible se muestra en la carga principal
    }
  }

  const cargar_roles = async (estado = filtro_estado_rol) => {
    set_cargando_roles(true)
    try {
      let result
      if (estado === 'activo') {
        result = await api.get('/roles_activos')
      } else if (estado === 'inactivo') {
        result = await api.get('/roles_inactivos')
      } else {
        result = await api.get('/roles')
        set_catalogo_roles(result.data)
      }
      set_roles(result.data)
      const max_pag = Math.max(1, Math.ceil(result.data.length / POR_PAGINA))
      set_pagina_roles((prev) => Math.min(prev, max_pag))
    } catch (err) {
      mostrar_error(err)
    } finally {
      set_cargando_roles(false)
    }
  }

  const buscar_roles = async (texto, estado = filtro_estado_rol) => {
    set_notificacion(null)
    const limpio = (texto || '').trim()
    set_pagina_roles(1)

    if (!limpio) {
      set_busqueda_roles_aplicada('')
      await cargar_roles(estado)
      return
    }

    set_busqueda_roles_aplicada(limpio)
    set_cargando_roles(true)
    const estado_param = estado === 'todos' ? undefined : estado
    try {
      const result = await api.get('/f_nombre_rol', {
        params: { nombre: limpio, estado: estado_param },
      })
      set_roles(result.data)
    } catch (err) {
      mostrar_error(err)
    } finally {
      set_cargando_roles(false)
    }
  }

  const seleccionar_estado_rol = async (nuevo_estado) => {
    set_notificacion(null)
    set_filtro_estado_rol(nuevo_estado)
    set_pagina_roles(1)

    if (busqueda_roles_aplicada) {
      await buscar_roles(busqueda_roles_aplicada, nuevo_estado)
    } else {
      await cargar_roles(nuevo_estado)
    }
  }

  const limpiar_filtros_roles = async () => {
    set_notificacion(null)
    set_busqueda_roles('')
    set_busqueda_roles_aplicada('')
    set_filtro_estado_rol('todos')
    set_pagina_roles(1)
    await cargar_roles('todos')
  }

  const refrescar_roles = async () => {
    if (busqueda_roles_aplicada) {
      await buscar_roles(busqueda_roles_aplicada, filtro_estado_rol)
      await cargar_catalogo_roles()
    } else {
      await cargar_roles(filtro_estado_rol)
      if (filtro_estado_rol !== 'todos') {
        await cargar_catalogo_roles()
      }
    }
  }

  //============================= CARGAS PERMISOS ==============================
  const cargar_permisos = async () => {
    set_cargando_permisos(true)
    try {
      const result = await api.get('/permisos')
      set_permisos(result.data)
      set_catalogo_permisos(result.data)
      const max_pag = Math.max(1, Math.ceil(result.data.length / POR_PAGINA))
      set_pagina_permisos((prev) => Math.min(prev, max_pag))
    } catch (err) {
      mostrar_error(err)
    } finally {
      set_cargando_permisos(false)
    }
  }

  const buscar_permisos = async (texto) => {
    set_notificacion(null)
    const limpio = (texto || '').trim()
    set_pagina_permisos(1)

    if (!limpio) {
      set_busqueda_permisos_aplicada('')
      await cargar_permisos()
      return
    }

    set_busqueda_permisos_aplicada(limpio)
    set_cargando_permisos(true)
    try {
      const result = await api.get('/f_nombre_permiso', { params: { nombre: limpio } })
      set_permisos(result.data)
    } catch (err) {
      mostrar_error(err)
    } finally {
      set_cargando_permisos(false)
    }
  }

  const limpiar_busqueda_permisos = async () => {
    set_notificacion(null)
    set_busqueda_permisos('')
    set_busqueda_permisos_aplicada('')
    set_pagina_permisos(1)
    await cargar_permisos()
  }

  const refrescar_permisos = async () => {
    if (busqueda_permisos_aplicada) {
      await buscar_permisos(busqueda_permisos_aplicada)
      try {
        const res_all = await api.get('/permisos')
        set_catalogo_permisos(res_all.data)
      } catch {
        // Sin acción adicional
      }
    } else {
      await cargar_permisos()
    }
  }

  useEffect(() => {
    const iniciar = async () => {
      await cargar_roles('todos')
      await cargar_permisos()
    }
    iniciar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  //=============================== VER DETALLE ================================
  const abrir_modal_ver = async (tipo, registro) => {
    set_notificacion(null)
    set_tipo_ver(tipo)
    set_registro_ver(registro)
    set_permisos_ver([])
    set_modal_ver(true)
    set_cargando_ver(true)

    try {
      if (tipo === 'roles') {
        const res_rol = await api.get(`/roles_id/${registro.id}`)
        set_registro_ver(res_rol.data)
        const res_permisos = await api.get(`/permisos_roles/${registro.id}`)
        set_permisos_ver(res_permisos.data)
      } else {
        const res_permiso = await api.get(`/permiso_id/${registro.id}`)
        set_registro_ver(res_permiso.data)
      }
    } catch (err) {
      set_modal_ver(false)
      set_registro_ver(null)
      mostrar_error(err)
    } finally {
      set_cargando_ver(false)
    }
  }

  const cerrar_modal_ver = () => {
    set_modal_ver(false)
    set_registro_ver(null)
    set_permisos_ver([])
  }

  //================================ EDITAR ROL ================================
  const abrir_modal_editar = (rol) => {
    set_notificacion(null)
    set_rol_editando(rol)
    set_datos_editar({
      descripcion: rol.descripcion || '',
    })
    set_modal_editar(true)
  }

  const cerrar_modal_editar = () => {
    set_modal_editar(false)
    set_rol_editando(null)
    set_datos_editar({ descripcion: '' })
  }

  const manejar_cambio_editar = (e) => {
    const { name, value } = e.target
    set_datos_editar((prev) => ({ ...prev, [name]: value }))
  }

  const guardar_edicion_rol = async (e) => {
    if (e && e.preventDefault) e.preventDefault()
    if (!rol_editando) return

    set_notificacion(null)
    set_cargando_accion(true)

    try {
      const result = await api.put(`/editar_rol/${rol_editando.id}`, {
        descripcion: datos_editar.descripcion.trim(),
      })
      cerrar_modal_editar()
      await refrescar_roles()
      mostrar_exito(result)
    } catch (err) {
      mostrar_error(err)
    } finally {
      set_cargando_accion(false)
    }
  }

  //========================== ACTIVAR / DESACTIVAR ROL ========================
  const abrir_modal_estado = (rol) => {
    set_notificacion(null)
    const nuevo_estado = rol.estado === 'activo' ? 'inactivo' : 'activo'
    set_rol_estado(rol)
    set_estado_destino(nuevo_estado)
    set_modal_estado(true)
  }

  const cerrar_modal_estado = () => {
    set_modal_estado(false)
    set_rol_estado(null)
    set_estado_destino('')
  }

  const confirmar_cambio_estado = async () => {
    if (!rol_estado || !estado_destino) return

    set_notificacion(null)
    set_cargando_accion(true)

    try {
      const result = await api.put(`/cambiar_estado_rol/${rol_estado.id}`, {
        estado: estado_destino,
      })
      cerrar_modal_estado()
      await refrescar_roles()
      mostrar_exito(result)
    } catch (err) {
      cerrar_modal_estado()
      mostrar_error(err)
    } finally {
      set_cargando_accion(false)
    }
  }

  //========================= GESTIONAR PERMISOS DEL ROL =======================
  const abrir_modal_permisos = async (rol) => {
    set_notificacion(null)
    set_rol_permisos(rol)
    set_permisos_del_rol([])
    set_modal_permisos(true)
    set_cargando_modal_permisos(true)

    try {
      const res_asignados = await api.get(`/permisos_roles/${rol.id}`)
      set_permisos_del_rol(res_asignados.data)

      if (catalogo_permisos.length === 0) {
        const res_todos = await api.get('/permisos')
        set_catalogo_permisos(res_todos.data)
      }
    } catch (err) {
      set_modal_permisos(false)
      set_rol_permisos(null)
      mostrar_error(err)
    } finally {
      set_cargando_modal_permisos(false)
    }
  }

  const cerrar_modal_permisos = () => {
    set_modal_permisos(false)
    set_rol_permisos(null)
    set_permisos_del_rol([])
  }

  const asignar_permiso = async (permiso_id) => {
    if (!rol_permisos) return false
    set_notificacion(null)
    set_cargando_accion(true)

    try {
      const result = await api.post(`/asignar_permiso_a_rol/${rol_permisos.id}`, {
        permiso_id,
      })
      const res_asignados = await api.get(`/permisos_roles/${rol_permisos.id}`)
      set_permisos_del_rol(res_asignados.data)
      await refrescar_roles()
      mostrar_exito(result)
      return true
    } catch (err) {
      mostrar_error(err)
      return false
    } finally {
      set_cargando_accion(false)
    }
  }

  const quitar_permiso = async (permiso_id) => {
    if (!rol_permisos) return
    set_notificacion(null)
    set_cargando_accion(true)

    try {
      const result = await api.delete(`/quitar_permiso_de_rol/${rol_permisos.id}/${permiso_id}`)
      const res_asignados = await api.get(`/permisos_roles/${rol_permisos.id}`)
      set_permisos_del_rol(res_asignados.data)
      await refrescar_roles()
      mostrar_exito(result)
    } catch (err) {
      mostrar_error(err)
    } finally {
      set_cargando_accion(false)
    }
  }

  //================================ REGISTRAR =================================
  const registrar_rol = async (datos_rol) => {
    set_notificacion(null)
    set_cargando_accion(true)

    try {
      const result = await api.post('/post_rol', {
        nombre: datos_rol.nombre,
        descripcion: datos_rol.descripcion.trim(),
        estado: datos_rol.estado || 'activo',
      })
      await refrescar_roles()
      set_modo_registro(false)
      mostrar_exito(result)
      return true
    } catch (err) {
      mostrar_error(err)
      return false
    } finally {
      set_cargando_accion(false)
    }
  }

  const registrar_permiso = async (datos_permiso) => {
    set_notificacion(null)
    set_cargando_accion(true)

    try {
      const result = await api.post('/post_permiso', {
        nombre: datos_permiso.nombre.trim(),
        descripcion: datos_permiso.descripcion.trim(),
      })
      await refrescar_permisos()
      set_modo_registro(false)
      mostrar_exito(result)
      return true
    } catch (err) {
      mostrar_error(err)
      return false
    } finally {
      set_cargando_accion(false)
    }
  }

  // Paginación de Roles y Permisos
  const total_pag_roles = Math.max(1, Math.ceil(roles.length / POR_PAGINA))
  const pag_segura_roles = Math.min(pagina_roles, total_pag_roles)
  const roles_paginados = roles.slice(
    (pag_segura_roles - 1) * POR_PAGINA,
    pag_segura_roles * POR_PAGINA,
  )

  const total_pag_permisos = Math.max(1, Math.ceil(permisos.length / POR_PAGINA))
  const pag_segura_permisos = Math.min(pagina_permisos, total_pag_permisos)
  const permisos_paginados = permisos.slice(
    (pag_segura_permisos - 1) * POR_PAGINA,
    pag_segura_permisos * POR_PAGINA,
  )

  const tiene_filtros_roles = Boolean(
    busqueda_roles.trim() || busqueda_roles_aplicada || filtro_estado_rol !== 'todos',
  )

  let titulo_tabla_roles = 'Listado de roles'
  if (filtro_estado_rol === 'activo') titulo_tabla_roles = 'Roles activos'
  if (filtro_estado_rol === 'inactivo') titulo_tabla_roles = 'Roles inactivos'

  const puede_modificar_permisos_rol = Boolean(
    rol_permisos && (rol_permisos.nombre !== 'superadmin' || es_superadmin),
  )

  return (
    <CContainer fluid className="roles_modulo p-0">
      <Message_banner
        mensaje={notificacion?.mensaje}
        tipo={notificacion?.tipo}
        on_cerrar={() => set_notificacion(null)}
      />

      <Roles_ver_modal
        visible={modal_ver}
        cargando={cargando_ver}
        tipo_registro={tipo_ver}
        registro_detalle={registro_ver}
        permisos_del_rol={permisos_ver}
        on_cerrar={cerrar_modal_ver}
      />

      <Roles_editar_modal
        visible={modal_editar}
        rol_editando={rol_editando}
        datos_editar={datos_editar}
        cargando_accion={cargando_accion}
        on_cambiar={manejar_cambio_editar}
        on_guardar={guardar_edicion_rol}
        on_cerrar={cerrar_modal_editar}
      />

      <Roles_estado_modal
        visible={modal_estado}
        rol_objetivo={rol_estado}
        estado_destino={estado_destino}
        cargando_accion={cargando_accion}
        on_confirmar={confirmar_cambio_estado}
        on_cerrar={cerrar_modal_estado}
      />

      <Roles_asignar_permisos_modal
        visible={modal_permisos}
        rol_objetivo={rol_permisos}
        cargando={cargando_modal_permisos}
        cargando_accion={cargando_accion}
        puede_modificar={puede_modificar_permisos_rol}
        permisos_asignados={permisos_del_rol}
        catalogo_permisos={catalogo_permisos}
        on_asignar={asignar_permiso}
        on_quitar={quitar_permiso}
        on_cerrar={cerrar_modal_permisos}
      />

      {/* Cabecera superior: Roles | Permisos a la izquierda y Registro a la derecha */}
      <CCard className="roles_header_card border-0">
        <CCardBody className="roles_header_body">
          <div className="roles_header_fila">
            <div className="roles_tabs_col">
              <span
                className="roles_tabs_wrap"
                role="tablist"
                aria-label="Vistas de roles y permisos"
              >
                <CButton
                  type="button"
                  role="tab"
                  aria-selected={seccion_activa === 'roles' && !modo_registro}
                  className={`roles_tab_btn ${
                    seccion_activa === 'roles'
                      ? modo_registro
                        ? 'roles_tab_btn--suave'
                        : 'roles_tab_btn--activo'
                      : ''
                  }`}
                  onClick={() => cambiar_seccion('roles')}
                >
                  <CIcon icon={cilShieldAlt} size="sm" />
                  Roles
                </CButton>

                <CButton
                  type="button"
                  role="tab"
                  aria-selected={seccion_activa === 'permisos' && !modo_registro}
                  className={`roles_tab_btn ${
                    seccion_activa === 'permisos'
                      ? modo_registro
                        ? 'roles_tab_btn--suave'
                        : 'roles_tab_btn--activo'
                      : ''
                  }`}
                  onClick={() => cambiar_seccion('permisos')}
                >
                  <CIcon icon={cilLockLocked} size="sm" />
                  Permisos
                </CButton>
              </span>
            </div>

            <div className="roles_registro_col">
              <CButton
                type="button"
                className={`roles_registro_btn ${
                  modo_registro ? 'roles_registro_btn--activo' : ''
                }`}
                onClick={alternar_registro}
                aria-pressed={modo_registro}
              >
                <CIcon icon={cilPlus} size="sm" />
                Registro
              </CButton>
            </div>
          </div>
        </CCardBody>
      </CCard>

      {/* Slider principal: Listado <-> Registro */}
      <CContainer fluid className="roles_slider_wrap p-0">
        <CContainer
          fluid
          className={`roles_slider p-0 ${
            modo_registro ? 'roles_slider--registro' : 'roles_slider--lista'
          }`}
        >
          {/* PANEL 1: Slider entre Roles y Permisos */}
          <CContainer
            fluid
            className="roles_panel roles_panel--lista p-0"
            aria-hidden={modo_registro}
            inert={modo_registro ? true : undefined}
          >
            <CContainer fluid className="roles_tabs_slider_wrap p-0">
              <CContainer
                fluid
                className={`roles_tabs_slider p-0 roles_tabs_slider--${seccion_activa}`}
              >
                {/* ==================== TAB 1: ROLES ==================== */}
                <CContainer
                  fluid
                  className="roles_tab_panel roles_tab_panel--roles p-0"
                  aria-hidden={seccion_activa !== 'roles'}
                  inert={seccion_activa !== 'roles' ? true : undefined}
                >
                  <CCard className="roles_card border-0">
                    <CCardBody className="roles_filtros_body">
                      <CRow className="justify-content-center align-items-center g-2">
                        <CCol xs={12} md={10} lg={8} xl={7} className="roles_buscador_fila">
                          <Buscador
                            valor={busqueda_roles}
                            placeholder="Buscar rol por nombre..."
                            etiqueta="Buscar roles por nombre"
                            mostrar_boton
                            texto_boton="Buscar"
                            cargando={cargando_roles}
                            deshabilitado={cargando_accion}
                            on_cambiar={set_busqueda_roles}
                            on_buscar={(texto) => buscar_roles(texto, filtro_estado_rol)}
                            on_limpiar={() => buscar_roles('', filtro_estado_rol)}
                          />

                          <CButton
                            type="button"
                            className={`roles_filtro_icono_btn ${
                              filtros_roles_abiertos ? 'roles_filtro_icono_btn--activo' : ''
                            }`}
                            onClick={() => set_filtros_roles_abiertos((prev) => !prev)}
                            disabled={cargando_accion}
                            aria-expanded={filtros_roles_abiertos}
                            aria-controls="roles_panel_filtros"
                            aria-label="Mostrar u ocultar filtros de roles"
                            title="Filtros"
                          >
                            <CIcon icon={cilEqualizer} />
                            {tiene_filtros_roles && !filtros_roles_abiertos && (
                              <span className="roles_filtro_icono_punto" aria-hidden="true" />
                            )}
                          </CButton>

                          <CButton
                            type="button"
                            className="roles_filtro_icono_btn"
                            onClick={refrescar_roles}
                            disabled={cargando_roles || cargando_accion}
                            title="Recargar roles"
                            aria-label="Recargar lista de roles"
                          >
                            <CIcon icon={cilReload} size="sm" />
                          </CButton>
                        </CCol>
                      </CRow>

                      <CCollapse visible={filtros_roles_abiertos} id="roles_panel_filtros">
                        <CRow className="justify-content-center mt-3">
                          <CCol xs={12} md={10} lg={8} xl={7}>
                            <CCard className="roles_filtros_panel border-0">
                              <CCardBody className="roles_filtros_panel_body">
                                <CRow className="g-3 align-items-center">
                                  <CCol xs={12} sm={8}>
                                    <span className="roles_filtros_grupo_label">Estado</span>
                                    <CRow className="g-2 mt-1">
                                      {OPCIONES_ESTADO_LISTA.map((opcion) => {
                                        const es_activo = filtro_estado_rol === opcion.value
                                        const clase_estado =
                                          opcion.value === 'activo'
                                            ? 'roles_chip_btn--estado_activo'
                                            : opcion.value === 'inactivo'
                                              ? 'roles_chip_btn--estado_inactivo'
                                              : ''
                                        return (
                                          <CCol xs="auto" key={opcion.value}>
                                            <CButton
                                              type="button"
                                              size="sm"
                                              className={`roles_chip_btn ${clase_estado} ${
                                                es_activo ? 'roles_chip_btn--activo' : ''
                                              }`}
                                              onClick={() => seleccionar_estado_rol(opcion.value)}
                                              disabled={cargando_roles || cargando_accion}
                                              aria-pressed={es_activo}
                                            >
                                              {opcion.label}
                                            </CButton>
                                          </CCol>
                                        )
                                      })}
                                    </CRow>
                                  </CCol>

                                  {tiene_filtros_roles && (
                                    <CCol xs={12} sm={4} className="d-flex justify-content-sm-end">
                                      <CButton
                                        type="button"
                                        size="sm"
                                        className="roles_btn_secundario roles_btn_limpiar_sm"
                                        onClick={limpiar_filtros_roles}
                                        disabled={cargando_roles || cargando_accion}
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

                  <CCard className="roles_card border-0">
                    <CCardHeader className="roles_card_header">
                      <CRow className="align-items-center g-2">
                        <CCol xs={12} sm={8}>
                          <h3 className="roles_card_titulo">{titulo_tabla_roles}</h3>
                          {busqueda_roles_aplicada && (
                            <p className="roles_card_subtitulo">
                              Filtro activo: <strong>&ldquo;{busqueda_roles_aplicada}&rdquo;</strong>
                            </p>
                          )}
                        </CCol>
                        <CCol xs={12} sm={4} className="d-flex justify-content-sm-end">
                          <CBadge className="roles_contador_badge">Total: {roles.length}</CBadge>
                        </CCol>
                      </CRow>
                    </CCardHeader>

                    <CCardBody className="roles_card_body roles_card_body--tabla">
                      <CTable responsive hover align="middle" className="roles_tabla">
                        <CTableHead>
                          <CTableRow>
                            <CTableHeaderCell>Rol</CTableHeaderCell>
                            <CTableHeaderCell>Descripción</CTableHeaderCell>
                            <CTableHeaderCell>Permisos</CTableHeaderCell>
                            <CTableHeaderCell>Estado</CTableHeaderCell>
                            <CTableHeaderCell className="roles_acciones_col_header">
                              Acciones
                            </CTableHeaderCell>
                          </CTableRow>
                        </CTableHead>

                        <CTableBody>
                          {cargando_roles ? (
                            <CTableRow>
                              <CTableDataCell colSpan={5} className="roles_tabla_estado_celda">
                                <CSpinner color="primary" />
                                <p className="roles_tabla_estado_texto">Cargando roles...</p>
                              </CTableDataCell>
                            </CTableRow>
                          ) : roles_paginados.length === 0 ? (
                            <CTableRow>
                              <CTableDataCell colSpan={5} className="roles_tabla_estado_celda">
                                <p className="roles_tabla_estado_texto m-0">
                                  No se encontraron roles con los criterios seleccionados.
                                </p>
                              </CTableDataCell>
                            </CTableRow>
                          ) : (
                            roles_paginados.map((rol) => {
                              const es_activo = rol.estado === 'activo'
                              const es_protegido = ROLES_PROTEGIDOS.includes(rol.nombre)
                              const bloqueado_superadmin =
                                rol.nombre === 'superadmin' && !es_superadmin
                              const puede_editar = !bloqueado_superadmin
                              const puede_cambiar_estado = !es_protegido && !bloqueado_superadmin
                              const total_perm = Number(rol.total_permisos) || 0
                              const etiqueta_rol = formatear_rol(rol.nombre)

                              return (
                                <CTableRow key={rol.id}>
                                  <CTableDataCell>
                                    <CBadge
                                      className={`roles_badge_rol ${obtener_clase_badge_rol(rol.nombre)}`}
                                    >
                                      {etiqueta_rol}
                                    </CBadge>
                                    {es_protegido && (
                                      <CBadge className="roles_celda_protegido">Protegido</CBadge>
                                    )}
                                  </CTableDataCell>

                                  <CTableDataCell className="roles_celda_texto">
                                    {rol.descripcion ? (
                                      rol.descripcion
                                    ) : (
                                      <span className="roles_celda_vacia">Sin descripción</span>
                                    )}
                                  </CTableDataCell>

                                  <CTableDataCell>
                                    <CBadge className="roles_badge_permisos_count">
                                      {total_perm} {total_perm === 1 ? 'permiso' : 'permisos'}
                                    </CBadge>
                                  </CTableDataCell>

                                  <CTableDataCell>
                                    <CBadge
                                      className={`roles_badge_estado ${
                                        es_activo
                                          ? 'roles_badge_estado--activo'
                                          : 'roles_badge_estado--inactivo'
                                      }`}
                                    >
                                      <span
                                        className="roles_badge_estado_punto"
                                        aria-hidden="true"
                                      />
                                      {es_activo ? 'Activo' : 'Inactivo'}
                                    </CBadge>
                                  </CTableDataCell>

                                  <CTableDataCell className="roles_acciones_celda">
                                    <CButton
                                      type="button"
                                      className="roles_accion_btn roles_accion_btn--ver"
                                      onClick={() => abrir_modal_ver('roles', rol)}
                                      title="Ver detalle"
                                      aria-label={`Ver detalle de ${etiqueta_rol}`}
                                      disabled={cargando_accion}
                                    >
                                      <CIcon icon={cilLowVision} size="sm" />
                                    </CButton>

                                    <CButton
                                      type="button"
                                      className="roles_accion_btn roles_accion_btn--permisos"
                                      onClick={() => abrir_modal_permisos(rol)}
                                      title="Gestionar permisos del rol"
                                      aria-label={`Gestionar permisos de ${etiqueta_rol}`}
                                      disabled={cargando_accion}
                                    >
                                      <CIcon icon={cilLockUnlocked} size="sm" />
                                    </CButton>

                                    <CButton
                                      type="button"
                                      className="roles_accion_btn roles_accion_btn--editar"
                                      onClick={() => abrir_modal_editar(rol)}
                                      title={
                                        puede_editar
                                          ? 'Editar descripción del rol'
                                          : 'Solo el superadministrador puede editar este rol'
                                      }
                                      aria-label={`Editar ${etiqueta_rol}`}
                                      disabled={cargando_accion || !puede_editar}
                                    >
                                      <CIcon icon={cilPencil} size="sm" />
                                    </CButton>

                                    <CButton
                                      type="button"
                                      className={`roles_accion_btn ${
                                        es_activo
                                          ? 'roles_accion_btn--desactivar'
                                          : 'roles_accion_btn--activar'
                                      }`}
                                      onClick={() => abrir_modal_estado(rol)}
                                      title={
                                        es_protegido
                                          ? 'Rol principal protegido'
                                          : es_activo
                                            ? 'Desactivar rol'
                                            : 'Activar rol'
                                      }
                                      aria-label={
                                        es_activo
                                          ? `Desactivar ${etiqueta_rol}`
                                          : `Activar ${etiqueta_rol}`
                                      }
                                      disabled={cargando_accion || !puede_cambiar_estado}
                                    >
                                      <CIcon
                                        icon={es_activo ? cilXCircle : cilCheckCircle}
                                        size="sm"
                                      />
                                    </CButton>
                                  </CTableDataCell>
                                </CTableRow>
                              )
                            })
                          )}
                        </CTableBody>
                      </CTable>
                    </CCardBody>

                    <CCardFooter className="roles_card_footer">
                      <Paginacion
                        pagina_actual={pag_segura_roles}
                        total_registros={roles.length}
                        por_pagina={POR_PAGINA}
                        on_cambiar_pagina={set_pagina_roles}
                        mostrar_resumen={false}
                        mostrar_siempre
                        etiqueta_registros="roles"
                        deshabilitado={cargando_roles || cargando_accion}
                        className="roles_paginacion_centrada"
                      />
                    </CCardFooter>
                  </CCard>
                </CContainer>

                {/* ==================== TAB 2: PERMISOS ==================== */}
                <CContainer
                  fluid
                  className="roles_tab_panel roles_tab_panel--permisos p-0"
                  aria-hidden={seccion_activa !== 'permisos'}
                  inert={seccion_activa !== 'permisos' ? true : undefined}
                >
                  <CCard className="roles_card border-0">
                    <CCardBody className="roles_filtros_body">
                      <CRow className="justify-content-center align-items-center g-2">
                        <CCol xs={12} md={10} lg={8} xl={7} className="roles_buscador_fila">
                          <Buscador
                            valor={busqueda_permisos}
                            placeholder="Buscar permiso por nombre o descripción..."
                            etiqueta="Buscar permisos por nombre o descripción"
                            mostrar_boton
                            texto_boton="Buscar"
                            cargando={cargando_permisos}
                            deshabilitado={cargando_accion}
                            on_cambiar={set_busqueda_permisos}
                            on_buscar={buscar_permisos}
                            on_limpiar={limpiar_busqueda_permisos}
                          />

                          <CButton
                            type="button"
                            className="roles_filtro_icono_btn"
                            onClick={refrescar_permisos}
                            disabled={cargando_permisos || cargando_accion}
                            title="Recargar permisos"
                            aria-label="Recargar catálogo de permisos"
                          >
                            <CIcon icon={cilReload} size="sm" />
                          </CButton>
                        </CCol>
                      </CRow>
                    </CCardBody>
                  </CCard>

                  <CCard className="roles_card border-0">
                    <CCardHeader className="roles_card_header">
                      <CRow className="align-items-center g-2">
                        <CCol xs={12} sm={8}>
                          <h3 className="roles_card_titulo">Catálogo de permisos</h3>
                          {busqueda_permisos_aplicada && (
                            <p className="roles_card_subtitulo">
                              Filtro activo:{' '}
                              <strong>&ldquo;{busqueda_permisos_aplicada}&rdquo;</strong>
                            </p>
                          )}
                        </CCol>
                        <CCol xs={12} sm={4} className="d-flex justify-content-sm-end">
                          <CBadge className="roles_contador_badge">
                            Total: {permisos.length}
                          </CBadge>
                        </CCol>
                      </CRow>
                    </CCardHeader>

                    <CCardBody className="roles_card_body roles_card_body--tabla">
                      <CTable responsive hover align="middle" className="roles_tabla">
                        <CTableHead>
                          <CTableRow>
                            <CTableHeaderCell>Permiso</CTableHeaderCell>
                            <CTableHeaderCell>Descripción</CTableHeaderCell>
                            <CTableHeaderCell className="roles_acciones_col_header">
                              Acciones
                            </CTableHeaderCell>
                          </CTableRow>
                        </CTableHead>

                        <CTableBody>
                          {cargando_permisos ? (
                            <CTableRow>
                              <CTableDataCell colSpan={3} className="roles_tabla_estado_celda">
                                <CSpinner color="primary" />
                                <p className="roles_tabla_estado_texto">Cargando permisos...</p>
                              </CTableDataCell>
                            </CTableRow>
                          ) : permisos_paginados.length === 0 ? (
                            <CTableRow>
                              <CTableDataCell colSpan={3} className="roles_tabla_estado_celda">
                                <p className="roles_tabla_estado_texto m-0">
                                  No se encontraron permisos con los criterios seleccionados.
                                </p>
                              </CTableDataCell>
                            </CTableRow>
                          ) : (
                            permisos_paginados.map((permiso) => (
                              <CTableRow key={permiso.id}>
                                <CTableDataCell>
                                  <span className="roles_celda_nombre">
                                    {formatear_permiso(permiso.nombre)}
                                  </span>
                                  <span className="roles_celda_clave">{permiso.nombre}</span>
                                </CTableDataCell>

                                <CTableDataCell className="roles_celda_texto">
                                  {permiso.descripcion ? (
                                    permiso.descripcion
                                  ) : (
                                    <span className="roles_celda_vacia">Sin descripción</span>
                                  )}
                                </CTableDataCell>

                                <CTableDataCell className="roles_acciones_celda">
                                  <CButton
                                    type="button"
                                    className="roles_accion_btn roles_accion_btn--ver"
                                    onClick={() => abrir_modal_ver('permisos', permiso)}
                                    title="Ver detalle"
                                    aria-label={`Ver detalle de ${permiso.nombre}`}
                                    disabled={cargando_accion}
                                  >
                                    <CIcon icon={cilLowVision} size="sm" />
                                  </CButton>
                                </CTableDataCell>
                              </CTableRow>
                            ))
                          )}
                        </CTableBody>
                      </CTable>
                    </CCardBody>

                    <CCardFooter className="roles_card_footer">
                      <Paginacion
                        pagina_actual={pag_segura_permisos}
                        total_registros={permisos.length}
                        por_pagina={POR_PAGINA}
                        on_cambiar_pagina={set_pagina_permisos}
                        mostrar_resumen={false}
                        mostrar_siempre
                        etiqueta_registros="permisos"
                        deshabilitado={cargando_permisos || cargando_accion}
                        className="roles_paginacion_centrada"
                      />
                    </CCardFooter>
                  </CCard>
                </CContainer>
              </CContainer>
            </CContainer>
          </CContainer>

          {/* PANEL 2: Formulario de Registro según pestaña activa (Rol o Permiso) */}
          <CContainer
            fluid
            className="roles_panel roles_panel--registro p-0"
            aria-hidden={!modo_registro}
            inert={!modo_registro ? true : undefined}
          >
            <Roles_permisos_registro
              key={seccion_activa}
              seccion_activa={seccion_activa}
              roles_existentes={catalogo_roles}
              es_superadmin={es_superadmin}
              cargando_accion={cargando_accion}
              on_notificacion={set_notificacion}
              on_registrar_rol={registrar_rol}
              on_registrar_permiso={registrar_permiso}
              on_volver={() => {
                set_notificacion(null)
                set_modo_registro(false)
              }}
            />
          </CContainer>
        </CContainer>
      </CContainer>
    </CContainer>
  )
}

export default Roles_permisos_page
