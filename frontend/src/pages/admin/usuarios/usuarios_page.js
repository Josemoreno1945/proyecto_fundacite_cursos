import { useCallback, useEffect, useMemo, useState } from 'react'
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
import { obtener_mensaje_error } from '../../../utils/errores.js'
import {
  OPCIONES_ESTADO_LISTA,
  OPCIONES_FILTRO_USUARIOS,
  es_rol_con_institucion,
  formatear_rol,
  obtener_clase_badge_rol,
  obtener_nombre_completo,
} from './usuarios_constantes.js'
import Usuarios_ver_modal from './usuarios_ver_modal.js'
import Usuarios_editar_modal from './usuarios_editar_modal.js'
import Usuarios_estado_modal from './usuarios_estado_modal.js'
import Usuarios_registro from './usuarios_registro.js'
import './usuarios_module.css'

const POR_PAGINA_PREDETERMINADO = 5

const obtener_ruta_lista = (estado_filtro) => {
  if (estado_filtro === 'activo') return '/usuarios_activos'
  if (estado_filtro === 'inactivo') return '/usuarios_inactivos'
  return '/usuarios'
}

const construir_peticion_busqueda = (criterio, texto, estado_filtro) => {
  const params = {}
  if (estado_filtro === 'activo' || estado_filtro === 'inactivo') {
    params.estado = estado_filtro
  }

  switch (criterio) {
    case 'nombre':
      return { ruta: '/f_nombre', params: { nombre: texto, ...params } }
    case 'correo':
      return { ruta: '/f_correo', params: { correo: texto, ...params } }
    case 'rol':
      return { ruta: '/f_rol', params: { nombre: texto, ...params } }
    case 'cedula':
    default:
      return { ruta: '/f_cedula', params: { cedula: texto, ...params } }
  }
}

const Usuarios_page = ({ vista_activa = 'usuarios', on_cambiar_vista }) => {
  const [vista_interna, set_vista_interna] = useState(vista_activa)
  const es_vista_controlada = typeof on_cambiar_vista === 'function'
  const vista_actual = es_vista_controlada ? vista_activa : vista_interna

  // Notificación unificada (mismo Message_banner de Login y Register)
  const [notificacion, set_notificacion] = useState(null)

  // Lista y carga general
  const [usuarios, set_usuarios] = useState([])
  const [cargando, set_cargando] = useState(true)
  const [cargando_accion, set_cargando_accion] = useState(false)

  // Paginación
  const [pagina_actual, set_pagina_actual] = useState(1)

  // Buscador y panel de filtros
  const [texto_busqueda, set_texto_busqueda] = useState('')
  const [criterio_filtro, set_criterio_filtro] = useState('cedula')
  const [filtro_estado, set_filtro_estado] = useState('todos')
  const [busqueda_aplicada, set_busqueda_aplicada] = useState(null)
  const [filtros_abiertos, set_filtros_abiertos] = useState(false)

  // Catálogos (roles, profesiones, instituciones)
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

  const cerrar_notificacion = useCallback(() => set_notificacion(null), [])

  const mostrar_error = useCallback((err, mensaje_predeterminado) => {
    const mensaje =
      typeof err === 'string' || Array.isArray(err)
        ? err
        : obtener_mensaje_error(err, mensaje_predeterminado)
    set_notificacion({ tipo: 'error', mensaje })
  }, [])

  const mostrar_exito = useCallback((mensaje) => {
    set_notificacion({ tipo: 'exito', mensaje })
  }, [])

  const cambiar_vista = (nueva_vista, limpiar_alerta = true) => {
    if (limpiar_alerta) {
      set_notificacion(null)
    }
    if (es_vista_controlada) {
      on_cambiar_vista(nueva_vista)
    } else {
      set_vista_interna(nueva_vista)
    }
  }

  const cargar_usuarios = useCallback(
    async ({ estado = 'todos', busqueda = null, reiniciar_pagina = false } = {}) => {
      set_cargando(true)
      try {
        let respuesta
        if (busqueda && busqueda.texto) {
          const { ruta, params } = construir_peticion_busqueda(
            busqueda.criterio,
            busqueda.texto,
            estado,
          )
          respuesta = await api.get(ruta, { params })
        } else {
          respuesta = await api.get(obtener_ruta_lista(estado))
        }

        set_usuarios(Array.isArray(respuesta.data) ? respuesta.data : [])
        if (reiniciar_pagina) {
          set_pagina_actual(1)
        }
      } catch (err) {
        mostrar_error(err, 'No se pudo obtener la lista de usuarios')
      } finally {
        set_cargando(false)
      }
    },
    [mostrar_error],
  )

  const cargar_catalogos = useCallback(async () => {
    set_cargando_catalogos(true)
    set_error_catalogos('')
    try {
      const [res_roles, res_profesiones, res_instituciones] = await Promise.all([
        api.get('/roles_activos'),
        api.get('/profesiones'),
        api.get('/instituciones_activas'),
      ])

      const lista_roles = Array.isArray(res_roles.data) ? res_roles.data : []
      const roles_filtrados = lista_roles.filter((rol) => rol.nombre !== 'superadmin')

      set_roles(roles_filtrados)
      set_profesiones(Array.isArray(res_profesiones.data) ? res_profesiones.data : [])
      set_instituciones(Array.isArray(res_instituciones.data) ? res_instituciones.data : [])
    } catch (err) {
      const msg = obtener_mensaje_error(err, 'No se pudieron cargar los catálogos del módulo')
      set_error_catalogos(Array.isArray(msg) ? msg.join(', ') : msg)
    } finally {
      set_cargando_catalogos(false)
    }
  }, [])

  useEffect(() => {
    let activo = true

    api
      .get('/usuarios')
      .then((respuesta) => {
        if (!activo) return
        set_usuarios(Array.isArray(respuesta.data) ? respuesta.data : [])
      })
      .catch((err) => {
        if (!activo) return
        mostrar_error(err, 'No se pudo obtener la lista de usuarios')
      })
      .finally(() => {
        if (!activo) return
        set_cargando(false)
      })

    Promise.all([
      api.get('/roles_activos'),
      api.get('/profesiones'),
      api.get('/instituciones_activas'),
    ])
      .then(([res_roles, res_profesiones, res_instituciones]) => {
        if (!activo) return
        const lista_roles = Array.isArray(res_roles.data) ? res_roles.data : []
        const roles_filtrados = lista_roles.filter((rol) => rol.nombre !== 'superadmin')

        set_roles(roles_filtrados)
        set_profesiones(Array.isArray(res_profesiones.data) ? res_profesiones.data : [])
        set_instituciones(Array.isArray(res_instituciones.data) ? res_instituciones.data : [])
      })
      .catch((err) => {
        if (!activo) return
        const msg = obtener_mensaje_error(err, 'No se pudieron cargar los catálogos del módulo')
        set_error_catalogos(Array.isArray(msg) ? msg.join(', ') : msg)
      })
      .finally(() => {
        if (!activo) return
        set_cargando_catalogos(false)
      })

    return () => {
      activo = false
    }
  }, [mostrar_error])

  // Búsqueda y filtros mediante botones
  const manejar_buscar = async (texto) => {
    set_notificacion(null)
    const texto_limpio = (texto || '').trim()
    if (!texto_limpio) {
      set_busqueda_aplicada(null)
      await cargar_usuarios({ estado: filtro_estado, busqueda: null, reiniciar_pagina: true })
      return
    }

    const nueva_busqueda = { criterio: criterio_filtro, texto: texto_limpio }
    set_busqueda_aplicada(nueva_busqueda)
    await cargar_usuarios({
      estado: filtro_estado,
      busqueda: nueva_busqueda,
      reiniciar_pagina: true,
    })
  }

  const seleccionar_criterio_filtro = async (nuevo_criterio) => {
    set_notificacion(null)
    set_criterio_filtro(nuevo_criterio)
    const texto_limpio = texto_busqueda.trim()
    if (texto_limpio) {
      const nueva_busqueda = { criterio: nuevo_criterio, texto: texto_limpio }
      set_busqueda_aplicada(nueva_busqueda)
      await cargar_usuarios({
        estado: filtro_estado,
        busqueda: nueva_busqueda,
        reiniciar_pagina: true,
      })
    }
  }

  const seleccionar_estado_filtro = async (nuevo_estado) => {
    set_notificacion(null)
    set_filtro_estado(nuevo_estado)
    await cargar_usuarios({
      estado: nuevo_estado,
      busqueda: busqueda_aplicada,
      reiniciar_pagina: true,
    })
  }

  const manejar_limpiar_busqueda = async () => {
    set_notificacion(null)
    set_texto_busqueda('')
    set_busqueda_aplicada(null)
    await cargar_usuarios({ estado: filtro_estado, busqueda: null, reiniciar_pagina: true })
  }

  const manejar_limpiar_filtros = async () => {
    set_notificacion(null)
    set_texto_busqueda('')
    set_criterio_filtro('cedula')
    set_filtro_estado('todos')
    set_busqueda_aplicada(null)
    await cargar_usuarios({ estado: 'todos', busqueda: null, reiniciar_pagina: true })
  }

  const manejar_recargar = async () => {
    set_notificacion(null)
    await cargar_usuarios({
      estado: filtro_estado,
      busqueda: busqueda_aplicada,
      reiniciar_pagina: false,
    })
  }

  // Acción: Ver detalle
  const abrir_modal_ver = async (usuario) => {
    set_notificacion(null)
    set_usuario_ver(usuario)
    set_modal_ver(true)
    set_cargando_ver(true)

    try {
      const respuesta = await api.get(`/usuarios_ver/${usuario.id}`)
      set_usuario_ver(respuesta.data)
    } catch (err) {
      set_modal_ver(false)
      set_usuario_ver(null)
      mostrar_error(err, 'No se pudo cargar el detalle del usuario')
    } finally {
      set_cargando_ver(false)
    }
  }

  const cerrar_modal_ver = () => {
    set_modal_ver(false)
    set_usuario_ver(null)
  }

  // Acción: Editar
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
    set_datos_editar({
      correo: '',
      telefono: '',
      institucion_id: '',
    })
  }

  const manejar_cambio_editar = (e) => {
    const { name, value } = e.target
    set_datos_editar((prev) => ({
      ...prev,
      [name]: value,
    }))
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

      const respuesta = await api.put(`/editar_usuario/${usuario_editando.id}`, payload)
      cerrar_modal_editar()
      await cargar_usuarios({
        estado: filtro_estado,
        busqueda: busqueda_aplicada,
        reiniciar_pagina: false,
      })
      mostrar_exito(respuesta.data?.message || 'Usuario actualizado con éxito')
    } catch (err) {
      mostrar_error(err, 'No se pudo actualizar el usuario')
    } finally {
      set_cargando_accion(false)
    }
  }

  // Acción: Activar / Desactivar (cambio de estado)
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
      const respuesta = await api.put(`/cambiar_estado_usuario/${usuario_estado.id}`, {
        estado: estado_destino,
      })
      cerrar_modal_estado()
      await cargar_usuarios({
        estado: filtro_estado,
        busqueda: busqueda_aplicada,
        reiniciar_pagina: false,
      })
      mostrar_exito(respuesta.data?.message || 'Estado del usuario actualizado con éxito')
    } catch (err) {
      cerrar_modal_estado()
      mostrar_error(err, 'No se pudo cambiar el estado del usuario')
    } finally {
      set_cargando_accion(false)
    }
  }

  // Acción: Registrar nuevo usuario (POST /api/post_usuario)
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

      const respuesta = await api.post('/post_usuario', payload)
      await cargar_usuarios({
        estado: filtro_estado,
        busqueda: busqueda_aplicada,
        reiniciar_pagina: true,
      })
      cambiar_vista('usuarios', false)
      mostrar_exito(respuesta.data?.message || 'Usuario registrado con éxito')
      return true
    } catch (err) {
      mostrar_error(err, 'No se pudo registrar el usuario')
      return false
    } finally {
      set_cargando_accion(false)
    }
  }

  // Cálculos de paginación segura
  const total_paginas = Math.max(1, Math.ceil(usuarios.length / POR_PAGINA_PREDETERMINADO))
  const pagina_segura = Math.min(pagina_actual, total_paginas)
  const inicio_pagina = (pagina_segura - 1) * POR_PAGINA_PREDETERMINADO
  const usuarios_paginados = usuarios.slice(
    inicio_pagina,
    inicio_pagina + POR_PAGINA_PREDETERMINADO,
  )

  const opcion_criterio_actual = useMemo(
    () =>
      OPCIONES_FILTRO_USUARIOS.find((op) => op.value === criterio_filtro) ||
      OPCIONES_FILTRO_USUARIOS[0],
    [criterio_filtro],
  )

  const tiene_filtros_activos = Boolean(
    texto_busqueda.trim() ||
      busqueda_aplicada ||
      filtro_estado !== 'todos' ||
      criterio_filtro !== 'cedula',
  )

  const titulo_tabla = useMemo(() => {
    if (filtro_estado === 'activo') return 'Usuarios activos'
    if (filtro_estado === 'inactivo') return 'Usuarios inactivos'
    return 'Listado de usuarios'
  }, [filtro_estado])

  return (
    <CContainer fluid className="usuarios_modulo p-0">
      {/* Banner unificado de errores y éxito (igual a Login y Register) */}
      <Message_banner
        mensaje={notificacion?.mensaje}
        tipo={notificacion?.tipo}
        on_cerrar={cerrar_notificacion}
      />

      {/* Modal Ver detalle completo */}
      <Usuarios_ver_modal
        visible={modal_ver}
        cargando={cargando_ver}
        usuario_detalle={usuario_ver}
        on_cerrar={cerrar_modal_ver}
      />

      {/* Modal Editar usuario */}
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

      {/* Modal Confirmación Activar / Desactivar */}
      <Usuarios_estado_modal
        visible={modal_estado}
        usuario_objetivo={usuario_estado}
        estado_destino={estado_destino}
        cargando_accion={cargando_accion}
        on_confirmar={confirmar_cambio_estado}
        on_cerrar={cerrar_modal_estado}
      />

      {/* Cabecera superior centrada: solo pestañas Usuarios y Registro */}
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
          {/* PANEL 1: Lista de usuarios + Buscador + Filtros con botones + Paginación */}
          <CContainer
            fluid
            className="usuarios_panel usuarios_panel--usuarios p-0"
            aria-hidden={vista_actual !== 'usuarios'}
            inert={vista_actual !== 'usuarios' ? true : undefined}
          >
            {/* Buscador centrado + botón clásico de filtros + panel colapsable de chips */}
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

                {/* Panel desplegable suave con botones de filtro (sin select) */}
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

            {/* Tabla de usuarios (datos básicos + acciones) */}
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
                    <CBadge className="usuarios_contador_badge">
                      Total: {usuarios.length}
                    </CBadge>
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
                        const nombre_completo = obtener_nombre_completo(usuario)

                        return (
                          <CTableRow key={usuario.id}>
                            <CTableDataCell>
                              <span className="usuarios_celda_nombre">{nombre_completo}</span>
                              {usuario.usuario_protegido && (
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
                                title="Editar usuario"
                                aria-label={`Editar a ${nombre_completo}`}
                                disabled={cargando_accion}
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
                                title={es_activo ? 'Desactivar usuario' : 'Activar usuario'}
                                aria-label={
                                  es_activo
                                    ? `Desactivar a ${nombre_completo}`
                                    : `Activar a ${nombre_completo}`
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

              <CCardFooter className="usuarios_card_footer">
                <Paginacion
                  pagina_actual={pagina_segura}
                  total_registros={usuarios.length}
                  por_pagina={POR_PAGINA_PREDETERMINADO}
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

          {/* PANEL 2: Formulario de Registro de Usuario (Wizard por pasos) */}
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

Usuarios_page.propTypes = {
  vista_activa: PropTypes.oneOf(['usuarios', 'registro']),
  on_cambiar_vista: PropTypes.func,
}

export default Usuarios_page
