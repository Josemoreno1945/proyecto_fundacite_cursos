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
  cilCompass,
  cilEqualizer,
  cilFilterX,
  cilLocationPin,
  cilLowVision,
  cilMap,
  cilPencil,
  cilPlus,
  cilReload,
} from '@coreui/icons'
import Message_banner from '../../../components/message_banner.js'
import Buscador from '../../../components/ui/buscador.js'
import Paginacion from '../../../components/ui/paginacion.js'
import api from '../../../services/api.js'
import { obtener_mensaje_error, obtener_mensaje_exito } from '../../../utils/errores.js'
import Geografia_ver_modal from './geografia_ver_modal.js'
import Geografia_editar_modal from './geografia_editar_modal.js'
import Geografia_registro from './geografia_registro.js'
import './geografia_module.css'

const POR_PAGINA = 5

const formatear_fecha_corta = (fecha_iso) => {
  if (!fecha_iso) return 'Sin registros'
  const fecha = new Date(fecha_iso)
  if (Number.isNaN(fecha.getTime())) return 'Sin registros'
  return new Intl.DateTimeFormat('es-VE', {
    dateStyle: 'medium',
  }).format(fecha)
}

const Geografia_page = () => {
  const [seccion_activa, set_seccion_activa] = useState('estados')
  const [modo_registro, set_modo_registro] = useState(false)
  const [notificacion, set_notificacion] = useState(null)
  const [cargando_accion, set_cargando_accion] = useState(false)

  // Catálogo maestro de estados (para selectores de municipios, parroquias, filtros y modales)
  const [catalogo_estados, set_catalogo_estados] = useState([])

  // ---------------- SECCIÓN 1: ESTADOS ----------------
  const [estados, set_estados] = useState([])
  const [cargando_estados, set_cargando_estados] = useState(true)
  const [pagina_estados, set_pagina_estados] = useState(1)
  const [busqueda_estados, set_busqueda_estados] = useState('')
  const [busqueda_estados_aplicada, set_busqueda_estados_aplicada] = useState('')

  // ---------------- SECCIÓN 2: MUNICIPIOS ----------------
  const [municipios, set_municipios] = useState([])
  const [cargando_municipios, set_cargando_municipios] = useState(true)
  const [pagina_municipios, set_pagina_municipios] = useState(1)
  const [busqueda_municipios, set_busqueda_municipios] = useState('')
  const [busqueda_municipios_aplicada, set_busqueda_municipios_aplicada] = useState('')
  const [filtro_estado_mun, set_filtro_estado_mun] = useState('')
  const [filtros_mun_abiertos, set_filtros_mun_abiertos] = useState(false)

  // ---------------- SECCIÓN 3: PARROQUIAS ----------------
  const [parroquias, set_parroquias] = useState([])
  const [cargando_parroquias, set_cargando_parroquias] = useState(true)
  const [pagina_parroquias, set_pagina_parroquias] = useState(1)
  const [busqueda_parroquias, set_busqueda_parroquias] = useState('')
  const [busqueda_parroquias_aplicada, set_busqueda_parroquias_aplicada] = useState('')
  const [filtro_estado_parr, set_filtro_estado_parr] = useState('')
  const [filtro_municipio_parr, set_filtro_municipio_parr] = useState('')
  const [municipios_filtro_parr, set_municipios_filtro_parr] = useState([])
  const [cargando_mun_filtro_parr, set_cargando_mun_filtro_parr] = useState(false)
  const [filtros_parr_abiertos, set_filtros_parr_abiertos] = useState(false)

  // ---------------- MODAL VER ----------------
  const [modal_ver, set_modal_ver] = useState(false)
  const [cargando_ver, set_cargando_ver] = useState(false)
  const [tipo_ver, set_tipo_ver] = useState('estados')
  const [registro_ver, set_registro_ver] = useState(null)

  // ---------------- MODAL EDITAR ----------------
  const [modal_editar, set_modal_editar] = useState(false)
  const [tipo_editar, set_tipo_editar] = useState('estados')
  const [registro_editando, set_registro_editando] = useState(null)
  const [datos_editar, set_datos_editar] = useState({
    nombre: '',
    estado_id: '',
    municipio_id: '',
  })
  const [municipios_editar, set_municipios_editar] = useState([])
  const [cargando_municipios_editar, set_cargando_municipios_editar] = useState(false)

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

  //============================= CARGAS ESTADOS ===============================
  const cargar_catalogo_estados = async () => {
    try {
      const result = await api.get('/estados')
      set_catalogo_estados(result.data)
    } catch {
      // El error visible se muestra al cargar la tabla principal
    }
  }

  const cargar_estados = async () => {
    set_cargando_estados(true)
    try {
      const result = await api.get('/estados')
      set_estados(result.data)
      set_catalogo_estados(result.data)
      const max_pag = Math.max(1, Math.ceil(result.data.length / POR_PAGINA))
      set_pagina_estados((prev) => Math.min(prev, max_pag))
    } catch (err) {
      mostrar_error(err)
    } finally {
      set_cargando_estados(false)
    }
  }

  const buscar_estados = async (texto) => {
    set_notificacion(null)
    const limpio = (texto || '').trim()
    set_pagina_estados(1)

    if (!limpio) {
      set_busqueda_estados_aplicada('')
      await cargar_estados()
      return
    }

    set_busqueda_estados_aplicada(limpio)
    set_cargando_estados(true)
    try {
      const result = await api.get('/f_nombre_estado', { params: { nombre: limpio } })
      set_estados(result.data)
    } catch (err) {
      mostrar_error(err)
    } finally {
      set_cargando_estados(false)
    }
  }

  const limpiar_busqueda_estados = async () => {
    set_notificacion(null)
    set_busqueda_estados('')
    set_busqueda_estados_aplicada('')
    set_pagina_estados(1)
    await cargar_estados()
  }

  const refrescar_estados = async () => {
    if (busqueda_estados_aplicada) {
      await buscar_estados(busqueda_estados_aplicada)
      await cargar_catalogo_estados()
    } else {
      await cargar_estados()
    }
  }

  //=========================== CARGAS MUNICIPIOS ==============================
  const cargar_municipios = async (estado_id = filtro_estado_mun) => {
    set_cargando_municipios(true)
    try {
      let result
      if (estado_id) {
        result = await api.get(`/municipio_por_estado/${estado_id}`)
      } else {
        result = await api.get('/municipios')
      }
      set_municipios(result.data)
      const max_pag = Math.max(1, Math.ceil(result.data.length / POR_PAGINA))
      set_pagina_municipios((prev) => Math.min(prev, max_pag))
    } catch (err) {
      mostrar_error(err)
    } finally {
      set_cargando_municipios(false)
    }
  }

  const buscar_municipios = async (texto, estado_id = filtro_estado_mun) => {
    set_notificacion(null)
    const limpio = (texto || '').trim()
    set_pagina_municipios(1)

    if (!limpio) {
      set_busqueda_municipios_aplicada('')
      await cargar_municipios(estado_id)
      return
    }

    set_busqueda_municipios_aplicada(limpio)
    set_cargando_municipios(true)
    try {
      const result = await api.get('/f_nombre_municipio', { params: { nombre: limpio } })
      let lista = result.data
      if (estado_id) {
        lista = lista.filter((m) => m.estado_id === estado_id)
      }
      set_municipios(lista)
    } catch (err) {
      mostrar_error(err)
    } finally {
      set_cargando_municipios(false)
    }
  }

  const cambiar_filtro_estado_mun = async (e) => {
    const estado_id = e.target.value
    set_notificacion(null)
    set_filtro_estado_mun(estado_id)
    set_pagina_municipios(1)

    if (busqueda_municipios_aplicada) {
      await buscar_municipios(busqueda_municipios_aplicada, estado_id)
    } else {
      await cargar_municipios(estado_id)
    }
  }

  const limpiar_filtros_municipios = async () => {
    set_notificacion(null)
    set_busqueda_municipios('')
    set_busqueda_municipios_aplicada('')
    set_filtro_estado_mun('')
    set_pagina_municipios(1)
    await cargar_municipios('')
  }

  const refrescar_municipios = async () => {
    if (busqueda_municipios_aplicada) {
      await buscar_municipios(busqueda_municipios_aplicada, filtro_estado_mun)
    } else {
      await cargar_municipios(filtro_estado_mun)
    }
  }

  //=========================== CARGAS PARROQUIAS ==============================
  const cargar_parroquias = async (
    municipio_id = filtro_municipio_parr,
    estado_id = filtro_estado_parr,
  ) => {
    set_cargando_parroquias(true)
    try {
      let lista
      if (municipio_id) {
        const result = await api.get(`/parroquias_por_municipio/${municipio_id}`)
        lista = result.data
      } else {
        const result = await api.get('/parroquias')
        lista = estado_id ? result.data.filter((p) => p.estado_id === estado_id) : result.data
      }
      set_parroquias(lista)
      const max_pag = Math.max(1, Math.ceil(lista.length / POR_PAGINA))
      set_pagina_parroquias((prev) => Math.min(prev, max_pag))
    } catch (err) {
      mostrar_error(err)
    } finally {
      set_cargando_parroquias(false)
    }
  }

  const buscar_parroquias = async (
    texto,
    municipio_id = filtro_municipio_parr,
    estado_id = filtro_estado_parr,
  ) => {
    set_notificacion(null)
    const limpio = (texto || '').trim()
    set_pagina_parroquias(1)

    if (!limpio) {
      set_busqueda_parroquias_aplicada('')
      await cargar_parroquias(municipio_id, estado_id)
      return
    }

    set_busqueda_parroquias_aplicada(limpio)
    set_cargando_parroquias(true)
    try {
      const result = await api.get('/f_nombre_parroquia', { params: { nombre: limpio } })
      let lista = result.data
      if (municipio_id) {
        lista = lista.filter((p) => p.municipio_id === municipio_id)
      } else if (estado_id) {
        lista = lista.filter((p) => p.estado_id === estado_id)
      }
      set_parroquias(lista)
    } catch (err) {
      mostrar_error(err)
    } finally {
      set_cargando_parroquias(false)
    }
  }

  const cambiar_filtro_estado_parr = async (e) => {
    const estado_id = e.target.value
    set_notificacion(null)
    set_filtro_estado_parr(estado_id)
    set_filtro_municipio_parr('')
    set_municipios_filtro_parr([])
    set_pagina_parroquias(1)

    if (estado_id) {
      set_cargando_mun_filtro_parr(true)
      try {
        const res_mun = await api.get(`/municipio_por_estado/${estado_id}`)
        set_municipios_filtro_parr(res_mun.data)
      } catch (err) {
        mostrar_error(err)
      } finally {
        set_cargando_mun_filtro_parr(false)
      }
    }

    if (busqueda_parroquias_aplicada) {
      await buscar_parroquias(busqueda_parroquias_aplicada, '', estado_id)
    } else {
      await cargar_parroquias('', estado_id)
    }
  }

  const cambiar_filtro_municipio_parr = async (e) => {
    const municipio_id = e.target.value
    set_notificacion(null)
    set_filtro_municipio_parr(municipio_id)
    set_pagina_parroquias(1)

    if (busqueda_parroquias_aplicada) {
      await buscar_parroquias(busqueda_parroquias_aplicada, municipio_id, filtro_estado_parr)
    } else {
      await cargar_parroquias(municipio_id, filtro_estado_parr)
    }
  }

  const limpiar_filtros_parroquias = async () => {
    set_notificacion(null)
    set_busqueda_parroquias('')
    set_busqueda_parroquias_aplicada('')
    set_filtro_estado_parr('')
    set_filtro_municipio_parr('')
    set_municipios_filtro_parr([])
    set_pagina_parroquias(1)
    await cargar_parroquias('', '')
  }

  const refrescar_parroquias = async () => {
    if (busqueda_parroquias_aplicada) {
      await buscar_parroquias(
        busqueda_parroquias_aplicada,
        filtro_municipio_parr,
        filtro_estado_parr,
      )
    } else {
      await cargar_parroquias(filtro_municipio_parr, filtro_estado_parr)
    }
  }

  useEffect(() => {
    const iniciar = async () => {
      await cargar_estados()
      await cargar_municipios('')
      await cargar_parroquias('', '')
    }
    iniciar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  //=============================== VER DETALLE ================================
  const abrir_modal_ver = async (tipo, registro) => {
    set_notificacion(null)
    set_tipo_ver(tipo)
    set_registro_ver(registro)
    set_modal_ver(true)
    set_cargando_ver(true)

    try {
      let result
      if (tipo === 'estados') {
        result = await api.get(`/estado_id/${registro.id}`)
      } else if (tipo === 'municipios') {
        result = await api.get(`/municipio_id/${registro.id}`)
      } else {
        result = await api.get(`/parroquia_id/${registro.id}`)
      }
      set_registro_ver(result.data)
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
  }

  //================================== EDITAR ==================================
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

  const abrir_modal_editar = async (tipo, registro) => {
    set_notificacion(null)
    set_tipo_editar(tipo)
    set_registro_editando(registro)
    set_datos_editar({
      nombre: registro.nombre || '',
      estado_id: registro.estado_id || '',
      municipio_id: registro.municipio_id || '',
    })
    set_municipios_editar([])
    set_modal_editar(true)

    if (tipo === 'parroquias' && registro.estado_id) {
      await cargar_municipios_editar(registro.estado_id)
    }
  }

  const cerrar_modal_editar = () => {
    set_modal_editar(false)
    set_registro_editando(null)
    set_datos_editar({ nombre: '', estado_id: '', municipio_id: '' })
    set_municipios_editar([])
  }

  const manejar_cambio_editar = (e) => {
    const { name, value } = e.target
    set_datos_editar((prev) => ({ ...prev, [name]: value }))
  }

  const manejar_cambio_estado_parroquia_editar = async (e) => {
    const estado_id = e.target.value
    set_datos_editar((prev) => ({
      ...prev,
      estado_id,
      municipio_id: '',
    }))
    set_municipios_editar([])
    await cargar_municipios_editar(estado_id)
  }

  const guardar_edicion = async (e) => {
    if (e && e.preventDefault) e.preventDefault()
    if (!registro_editando) return

    set_notificacion(null)
    set_cargando_accion(true)

    try {
      let result
      if (tipo_editar === 'estados') {
        result = await api.put(`/editar_estado/${registro_editando.id}`, {
          nombre: datos_editar.nombre.trim(),
        })
        cerrar_modal_editar()
        await refrescar_estados()
        await refrescar_municipios()
        await refrescar_parroquias()
      } else if (tipo_editar === 'municipios') {
        result = await api.put(`/editar_municipio/${registro_editando.id}`, {
          nombre: datos_editar.nombre.trim(),
          estado_id: datos_editar.estado_id,
        })
        cerrar_modal_editar()
        await refrescar_municipios()
        await refrescar_parroquias()
        if (filtro_estado_parr) {
          const res_mun = await api.get(`/municipio_por_estado/${filtro_estado_parr}`)
          set_municipios_filtro_parr(res_mun.data)
        }
      } else {
        result = await api.put(`/editar_parroquia/${registro_editando.id}`, {
          nombre: datos_editar.nombre.trim(),
          municipio_id: datos_editar.municipio_id,
        })
        cerrar_modal_editar()
        await refrescar_parroquias()
      }

      mostrar_exito(result)
    } catch (err) {
      mostrar_error(err)
    } finally {
      set_cargando_accion(false)
    }
  }

  //================================ REGISTRAR =================================
  const registrar_elemento = async (tipo, datos_registro) => {
    set_notificacion(null)
    set_cargando_accion(true)

    try {
      let result
      if (tipo === 'estados') {
        result = await api.post('/post_estado', {
          nombre: datos_registro.nombre.trim(),
        })
        await refrescar_estados()
      } else if (tipo === 'municipios') {
        result = await api.post('/post_municipio', {
          nombre: datos_registro.nombre.trim(),
          estado_id: datos_registro.estado_id,
        })
        await refrescar_municipios()
        if (filtro_estado_parr && filtro_estado_parr === datos_registro.estado_id) {
          const res_mun = await api.get(`/municipio_por_estado/${filtro_estado_parr}`)
          set_municipios_filtro_parr(res_mun.data)
        }
      } else {
        result = await api.post('/post_parroquia', {
          nombre: datos_registro.nombre.trim(),
          municipio_id: datos_registro.municipio_id,
        })
        await refrescar_parroquias()
      }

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

  // Paginación de cada una de las 3 listas
  const total_pag_estados = Math.max(1, Math.ceil(estados.length / POR_PAGINA))
  const pag_segura_estados = Math.min(pagina_estados, total_pag_estados)
  const estados_paginados = estados.slice(
    (pag_segura_estados - 1) * POR_PAGINA,
    pag_segura_estados * POR_PAGINA,
  )

  const total_pag_municipios = Math.max(1, Math.ceil(municipios.length / POR_PAGINA))
  const pag_segura_municipios = Math.min(pagina_municipios, total_pag_municipios)
  const municipios_paginados = municipios.slice(
    (pag_segura_municipios - 1) * POR_PAGINA,
    pag_segura_municipios * POR_PAGINA,
  )

  const total_pag_parroquias = Math.max(1, Math.ceil(parroquias.length / POR_PAGINA))
  const pag_segura_parroquias = Math.min(pagina_parroquias, total_pag_parroquias)
  const parroquias_paginadas = parroquias.slice(
    (pag_segura_parroquias - 1) * POR_PAGINA,
    pag_segura_parroquias * POR_PAGINA,
  )

  const tiene_filtros_mun = Boolean(
    busqueda_municipios.trim() || busqueda_municipios_aplicada || filtro_estado_mun,
  )
  const tiene_filtros_parr = Boolean(
    busqueda_parroquias.trim() ||
      busqueda_parroquias_aplicada ||
      filtro_estado_parr ||
      filtro_municipio_parr,
  )

  return (
    <CContainer fluid className="geografia_modulo p-0">
      <Message_banner
        mensaje={notificacion?.mensaje}
        tipo={notificacion?.tipo}
        on_cerrar={() => set_notificacion(null)}
      />

      <Geografia_ver_modal
        visible={modal_ver}
        cargando={cargando_ver}
        tipo_registro={tipo_ver}
        registro_detalle={registro_ver}
        on_cerrar={cerrar_modal_ver}
      />

      <Geografia_editar_modal
        visible={modal_editar}
        tipo_registro={tipo_editar}
        registro_editando={registro_editando}
        datos_editar={datos_editar}
        estados={catalogo_estados}
        municipios_editar={municipios_editar}
        cargando_municipios_editar={cargando_municipios_editar}
        cargando_accion={cargando_accion}
        on_cambiar={manejar_cambio_editar}
        on_cambiar_estado_parroquia={manejar_cambio_estado_parroquia_editar}
        on_guardar={guardar_edicion}
        on_cerrar={cerrar_modal_editar}
      />

      {/* Cabecera superior: 3 pestañas (Estados | Municipios | Parroquias) + Registro a la derecha */}
      <CCard className="geografia_header_card border-0">
        <CCardBody className="geografia_header_body">
          <div className="geografia_header_fila">
            <div className="geografia_tabs_col">
              <span
                className="geografia_tabs_wrap"
                role="tablist"
                aria-label="Secciones de geografía"
              >
                <CButton
                  type="button"
                  role="tab"
                  aria-selected={seccion_activa === 'estados' && !modo_registro}
                  className={`geografia_tab_btn ${
                    seccion_activa === 'estados'
                      ? modo_registro
                        ? 'geografia_tab_btn--suave'
                        : 'geografia_tab_btn--activo'
                      : ''
                  }`}
                  onClick={() => cambiar_seccion('estados')}
                >
                  <CIcon icon={cilMap} size="sm" />
                  Estados
                </CButton>

                <CButton
                  type="button"
                  role="tab"
                  aria-selected={seccion_activa === 'municipios' && !modo_registro}
                  className={`geografia_tab_btn ${
                    seccion_activa === 'municipios'
                      ? modo_registro
                        ? 'geografia_tab_btn--suave'
                        : 'geografia_tab_btn--activo'
                      : ''
                  }`}
                  onClick={() => cambiar_seccion('municipios')}
                >
                  <CIcon icon={cilCompass} size="sm" />
                  Municipios
                </CButton>

                <CButton
                  type="button"
                  role="tab"
                  aria-selected={seccion_activa === 'parroquias' && !modo_registro}
                  className={`geografia_tab_btn ${
                    seccion_activa === 'parroquias'
                      ? modo_registro
                        ? 'geografia_tab_btn--suave'
                        : 'geografia_tab_btn--activo'
                      : ''
                  }`}
                  onClick={() => cambiar_seccion('parroquias')}
                >
                  <CIcon icon={cilLocationPin} size="sm" />
                  Parroquias
                </CButton>
              </span>
            </div>

            <div className="geografia_registro_col">
              <CButton
                type="button"
                className={`geografia_registro_btn ${
                  modo_registro ? 'geografia_registro_btn--activo' : ''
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
      <CContainer fluid className="geografia_slider_wrap p-0">
        <CContainer
          fluid
          className={`geografia_slider p-0 ${
            modo_registro ? 'geografia_slider--registro' : 'geografia_slider--lista'
          }`}
        >
          {/* PANEL 1: Slider horizontal entre Estados | Municipios | Parroquias */}
          <CContainer
            fluid
            className="geografia_panel geografia_panel--lista p-0"
            aria-hidden={modo_registro}
            inert={modo_registro ? true : undefined}
          >
            <CContainer fluid className="geografia_tabs_slider_wrap p-0">
              <CContainer
                fluid
                className={`geografia_tabs_slider p-0 geografia_tabs_slider--${seccion_activa}`}
              >
                {/* ==================== TAB 1: ESTADOS ==================== */}
                <CContainer
                  fluid
                  className="geografia_tab_panel geografia_tab_panel--estados p-0"
                  aria-hidden={seccion_activa !== 'estados'}
                  inert={seccion_activa !== 'estados' ? true : undefined}
                >
                  <CCard className="geografia_card border-0">
                    <CCardBody className="geografia_filtros_body">
                      <CRow className="justify-content-center align-items-center g-2">
                        <CCol xs={12} md={10} lg={8} xl={7} className="geografia_buscador_fila">
                          <Buscador
                            valor={busqueda_estados}
                            placeholder="Buscar estado por nombre..."
                            etiqueta="Buscar estados por nombre"
                            mostrar_boton
                            texto_boton="Buscar"
                            cargando={cargando_estados}
                            deshabilitado={cargando_accion}
                            on_cambiar={set_busqueda_estados}
                            on_buscar={buscar_estados}
                            on_limpiar={limpiar_busqueda_estados}
                          />

                          <CButton
                            type="button"
                            className="geografia_filtro_icono_btn"
                            onClick={refrescar_estados}
                            disabled={cargando_estados || cargando_accion}
                            title="Recargar estados"
                            aria-label="Recargar lista de estados"
                          >
                            <CIcon icon={cilReload} size="sm" />
                          </CButton>
                        </CCol>
                      </CRow>
                    </CCardBody>
                  </CCard>

                  <CCard className="geografia_card border-0">
                    <CCardHeader className="geografia_card_header">
                      <CRow className="align-items-center g-2">
                        <CCol xs={12} sm={8}>
                          <h3 className="geografia_card_titulo">Listado de estados</h3>
                          {busqueda_estados_aplicada && (
                            <p className="geografia_card_subtitulo">
                              Filtro activo: <strong>&ldquo;{busqueda_estados_aplicada}&rdquo;</strong>
                            </p>
                          )}
                        </CCol>
                        <CCol xs={12} sm={4} className="d-flex justify-content-sm-end">
                          <CBadge className="geografia_contador_badge">
                            Total: {estados.length}
                          </CBadge>
                        </CCol>
                      </CRow>
                    </CCardHeader>

                    <CCardBody className="geografia_card_body geografia_card_body--tabla">
                      <CTable responsive hover align="middle" className="geografia_tabla">
                        <CTableHead>
                          <CTableRow>
                            <CTableHeaderCell>Estado</CTableHeaderCell>
                            <CTableHeaderCell>Fecha de registro</CTableHeaderCell>
                            <CTableHeaderCell className="geografia_acciones_col_header">
                              Acciones
                            </CTableHeaderCell>
                          </CTableRow>
                        </CTableHead>

                        <CTableBody>
                          {cargando_estados ? (
                            <CTableRow>
                              <CTableDataCell colSpan={3} className="geografia_tabla_estado_celda">
                                <CSpinner color="primary" />
                                <p className="geografia_tabla_estado_texto">Cargando estados...</p>
                              </CTableDataCell>
                            </CTableRow>
                          ) : estados_paginados.length === 0 ? (
                            <CTableRow>
                              <CTableDataCell colSpan={3} className="geografia_tabla_estado_celda">
                                <p className="geografia_tabla_estado_texto m-0">
                                  No se encontraron estados con los criterios seleccionados.
                                </p>
                              </CTableDataCell>
                            </CTableRow>
                          ) : (
                            estados_paginados.map((estado) => (
                              <CTableRow key={estado.id}>
                                <CTableDataCell>
                                  <span className="geografia_celda_nombre">{estado.nombre}</span>
                                </CTableDataCell>
                                <CTableDataCell className="geografia_celda_texto">
                                  {formatear_fecha_corta(estado.creado_en)}
                                </CTableDataCell>
                                <CTableDataCell className="geografia_acciones_celda">
                                  <CButton
                                    type="button"
                                    className="geografia_accion_btn geografia_accion_btn--ver"
                                    onClick={() => abrir_modal_ver('estados', estado)}
                                    title="Ver detalle"
                                    aria-label={`Ver detalle de ${estado.nombre}`}
                                    disabled={cargando_accion}
                                  >
                                    <CIcon icon={cilLowVision} size="sm" />
                                  </CButton>

                                  <CButton
                                    type="button"
                                    className="geografia_accion_btn geografia_accion_btn--editar"
                                    onClick={() => abrir_modal_editar('estados', estado)}
                                    title="Editar estado"
                                    aria-label={`Editar ${estado.nombre}`}
                                    disabled={cargando_accion}
                                  >
                                    <CIcon icon={cilPencil} size="sm" />
                                  </CButton>
                                </CTableDataCell>
                              </CTableRow>
                            ))
                          )}
                        </CTableBody>
                      </CTable>
                    </CCardBody>

                    <CCardFooter className="geografia_card_footer">
                      <Paginacion
                        pagina_actual={pag_segura_estados}
                        total_registros={estados.length}
                        por_pagina={POR_PAGINA}
                        on_cambiar_pagina={set_pagina_estados}
                        mostrar_resumen={false}
                        mostrar_siempre
                        etiqueta_registros="estados"
                        deshabilitado={cargando_estados || cargando_accion}
                        className="geografia_paginacion_centrada"
                      />
                    </CCardFooter>
                  </CCard>
                </CContainer>

                {/* ==================== TAB 2: MUNICIPIOS ==================== */}
                <CContainer
                  fluid
                  className="geografia_tab_panel geografia_tab_panel--municipios p-0"
                  aria-hidden={seccion_activa !== 'municipios'}
                  inert={seccion_activa !== 'municipios' ? true : undefined}
                >
                  <CCard className="geografia_card border-0">
                    <CCardBody className="geografia_filtros_body">
                      <CRow className="justify-content-center align-items-center g-2">
                        <CCol xs={12} md={10} lg={8} xl={7} className="geografia_buscador_fila">
                          <Buscador
                            valor={busqueda_municipios}
                            placeholder="Buscar municipio por nombre..."
                            etiqueta="Buscar municipios por nombre"
                            mostrar_boton
                            texto_boton="Buscar"
                            cargando={cargando_municipios}
                            deshabilitado={cargando_accion}
                            on_cambiar={set_busqueda_municipios}
                            on_buscar={(texto) => buscar_municipios(texto, filtro_estado_mun)}
                            on_limpiar={() => buscar_municipios('', filtro_estado_mun)}
                          />

                          <CButton
                            type="button"
                            className={`geografia_filtro_icono_btn ${
                              filtros_mun_abiertos ? 'geografia_filtro_icono_btn--activo' : ''
                            }`}
                            onClick={() => set_filtros_mun_abiertos((prev) => !prev)}
                            disabled={cargando_accion}
                            aria-expanded={filtros_mun_abiertos}
                            aria-controls="geografia_filtros_municipios"
                            aria-label="Filtrar municipios por estado"
                            title="Filtros"
                          >
                            <CIcon icon={cilEqualizer} />
                            {tiene_filtros_mun && !filtros_mun_abiertos && (
                              <span className="geografia_filtro_icono_punto" aria-hidden="true" />
                            )}
                          </CButton>

                          <CButton
                            type="button"
                            className="geografia_filtro_icono_btn"
                            onClick={refrescar_municipios}
                            disabled={cargando_municipios || cargando_accion}
                            title="Recargar municipios"
                            aria-label="Recargar lista de municipios"
                          >
                            <CIcon icon={cilReload} size="sm" />
                          </CButton>
                        </CCol>
                      </CRow>

                      <CCollapse visible={filtros_mun_abiertos} id="geografia_filtros_municipios">
                        <CRow className="justify-content-center mt-3">
                          <CCol xs={12} md={10} lg={8} xl={7}>
                            <CCard className="geografia_filtros_panel border-0">
                              <CCardBody className="geografia_filtros_panel_body">
                                <CRow className="g-3 align-items-end">
                                  <CCol xs={12} sm={8}>
                                    <CFormLabel
                                      className="geografia_form_label"
                                      htmlFor="filtro_mun_estado"
                                    >
                                      Filtrar por estado
                                    </CFormLabel>
                                    <CInputGroup className="geografia_input_group">
                                      <CInputGroupText>
                                        <CIcon icon={cilMap} />
                                      </CInputGroupText>
                                      <CFormSelect
                                        id="filtro_mun_estado"
                                        value={filtro_estado_mun}
                                        onChange={cambiar_filtro_estado_mun}
                                        disabled={cargando_municipios || cargando_accion}
                                      >
                                        <option value="">Todos los estados</option>
                                        {catalogo_estados.map((estado) => (
                                          <option key={estado.id} value={estado.id}>
                                            {estado.nombre}
                                          </option>
                                        ))}
                                      </CFormSelect>
                                    </CInputGroup>
                                  </CCol>

                                  {tiene_filtros_mun && (
                                    <CCol xs={12} sm={4} className="d-flex justify-content-sm-end">
                                      <CButton
                                        type="button"
                                        size="sm"
                                        className="geografia_btn_secundario geografia_btn_limpiar_sm"
                                        onClick={limpiar_filtros_municipios}
                                        disabled={cargando_municipios || cargando_accion}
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

                  <CCard className="geografia_card border-0">
                    <CCardHeader className="geografia_card_header">
                      <CRow className="align-items-center g-2">
                        <CCol xs={12} sm={8}>
                          <h3 className="geografia_card_titulo">Listado de municipios</h3>
                          {busqueda_municipios_aplicada && (
                            <p className="geografia_card_subtitulo">
                              Nombre: <strong>&ldquo;{busqueda_municipios_aplicada}&rdquo;</strong>
                            </p>
                          )}
                        </CCol>
                        <CCol xs={12} sm={4} className="d-flex justify-content-sm-end">
                          <CBadge className="geografia_contador_badge">
                            Total: {municipios.length}
                          </CBadge>
                        </CCol>
                      </CRow>
                    </CCardHeader>

                    <CCardBody className="geografia_card_body geografia_card_body--tabla">
                      <CTable responsive hover align="middle" className="geografia_tabla">
                        <CTableHead>
                          <CTableRow>
                            <CTableHeaderCell>Municipio</CTableHeaderCell>
                            <CTableHeaderCell>Estado</CTableHeaderCell>
                            <CTableHeaderCell className="geografia_acciones_col_header">
                              Acciones
                            </CTableHeaderCell>
                          </CTableRow>
                        </CTableHead>

                        <CTableBody>
                          {cargando_municipios ? (
                            <CTableRow>
                              <CTableDataCell colSpan={3} className="geografia_tabla_estado_celda">
                                <CSpinner color="primary" />
                                <p className="geografia_tabla_estado_texto">
                                  Cargando municipios...
                                </p>
                              </CTableDataCell>
                            </CTableRow>
                          ) : municipios_paginados.length === 0 ? (
                            <CTableRow>
                              <CTableDataCell colSpan={3} className="geografia_tabla_estado_celda">
                                <p className="geografia_tabla_estado_texto m-0">
                                  No se encontraron municipios con los criterios seleccionados.
                                </p>
                              </CTableDataCell>
                            </CTableRow>
                          ) : (
                            municipios_paginados.map((municipio) => (
                              <CTableRow key={municipio.id}>
                                <CTableDataCell>
                                  <span className="geografia_celda_nombre">{municipio.nombre}</span>
                                </CTableDataCell>
                                <CTableDataCell>
                                  <CBadge className="geografia_badge_nivel">
                                    {municipio.estado || '—'}
                                  </CBadge>
                                </CTableDataCell>
                                <CTableDataCell className="geografia_acciones_celda">
                                  <CButton
                                    type="button"
                                    className="geografia_accion_btn geografia_accion_btn--ver"
                                    onClick={() => abrir_modal_ver('municipios', municipio)}
                                    title="Ver detalle"
                                    aria-label={`Ver detalle de ${municipio.nombre}`}
                                    disabled={cargando_accion}
                                  >
                                    <CIcon icon={cilLowVision} size="sm" />
                                  </CButton>

                                  <CButton
                                    type="button"
                                    className="geografia_accion_btn geografia_accion_btn--editar"
                                    onClick={() => abrir_modal_editar('municipios', municipio)}
                                    title="Editar municipio"
                                    aria-label={`Editar ${municipio.nombre}`}
                                    disabled={cargando_accion}
                                  >
                                    <CIcon icon={cilPencil} size="sm" />
                                  </CButton>
                                </CTableDataCell>
                              </CTableRow>
                            ))
                          )}
                        </CTableBody>
                      </CTable>
                    </CCardBody>

                    <CCardFooter className="geografia_card_footer">
                      <Paginacion
                        pagina_actual={pag_segura_municipios}
                        total_registros={municipios.length}
                        por_pagina={POR_PAGINA}
                        on_cambiar_pagina={set_pagina_municipios}
                        mostrar_resumen={false}
                        mostrar_siempre
                        etiqueta_registros="municipios"
                        deshabilitado={cargando_municipios || cargando_accion}
                        className="geografia_paginacion_centrada"
                      />
                    </CCardFooter>
                  </CCard>
                </CContainer>

                {/* ==================== TAB 3: PARROQUIAS ==================== */}
                <CContainer
                  fluid
                  className="geografia_tab_panel geografia_tab_panel--parroquias p-0"
                  aria-hidden={seccion_activa !== 'parroquias'}
                  inert={seccion_activa !== 'parroquias' ? true : undefined}
                >
                  <CCard className="geografia_card border-0">
                    <CCardBody className="geografia_filtros_body">
                      <CRow className="justify-content-center align-items-center g-2">
                        <CCol xs={12} md={10} lg={8} xl={7} className="geografia_buscador_fila">
                          <Buscador
                            valor={busqueda_parroquias}
                            placeholder="Buscar parroquia por nombre..."
                            etiqueta="Buscar parroquias por nombre"
                            mostrar_boton
                            texto_boton="Buscar"
                            cargando={cargando_parroquias}
                            deshabilitado={cargando_accion}
                            on_cambiar={set_busqueda_parroquias}
                            on_buscar={(texto) =>
                              buscar_parroquias(texto, filtro_municipio_parr, filtro_estado_parr)
                            }
                            on_limpiar={() =>
                              buscar_parroquias('', filtro_municipio_parr, filtro_estado_parr)
                            }
                          />

                          <CButton
                            type="button"
                            className={`geografia_filtro_icono_btn ${
                              filtros_parr_abiertos ? 'geografia_filtro_icono_btn--activo' : ''
                            }`}
                            onClick={() => set_filtros_parr_abiertos((prev) => !prev)}
                            disabled={cargando_accion}
                            aria-expanded={filtros_parr_abiertos}
                            aria-controls="geografia_filtros_parroquias"
                            aria-label="Filtrar parroquias por estado y municipio"
                            title="Filtros"
                          >
                            <CIcon icon={cilEqualizer} />
                            {tiene_filtros_parr && !filtros_parr_abiertos && (
                              <span className="geografia_filtro_icono_punto" aria-hidden="true" />
                            )}
                          </CButton>

                          <CButton
                            type="button"
                            className="geografia_filtro_icono_btn"
                            onClick={refrescar_parroquias}
                            disabled={cargando_parroquias || cargando_accion}
                            title="Recargar parroquias"
                            aria-label="Recargar lista de parroquias"
                          >
                            <CIcon icon={cilReload} size="sm" />
                          </CButton>
                        </CCol>
                      </CRow>

                      <CCollapse visible={filtros_parr_abiertos} id="geografia_filtros_parroquias">
                        <CRow className="justify-content-center mt-3">
                          <CCol xs={12} md={10} lg={8} xl={7}>
                            <CCard className="geografia_filtros_panel border-0">
                              <CCardBody className="geografia_filtros_panel_body">
                                <CRow className="g-3 align-items-end">
                                  <CCol xs={12} md={6}>
                                    <CFormLabel
                                      className="geografia_form_label"
                                      htmlFor="filtro_parr_estado"
                                    >
                                      Estado
                                    </CFormLabel>
                                    <CInputGroup className="geografia_input_group">
                                      <CInputGroupText>
                                        <CIcon icon={cilMap} />
                                      </CInputGroupText>
                                      <CFormSelect
                                        id="filtro_parr_estado"
                                        value={filtro_estado_parr}
                                        onChange={cambiar_filtro_estado_parr}
                                        disabled={cargando_parroquias || cargando_accion}
                                      >
                                        <option value="">Todos los estados</option>
                                        {catalogo_estados.map((estado) => (
                                          <option key={estado.id} value={estado.id}>
                                            {estado.nombre}
                                          </option>
                                        ))}
                                      </CFormSelect>
                                    </CInputGroup>
                                  </CCol>

                                  <CCol xs={12} md={6}>
                                    <CFormLabel
                                      className="geografia_form_label"
                                      htmlFor="filtro_parr_municipio"
                                    >
                                      Municipio
                                    </CFormLabel>
                                    <CInputGroup className="geografia_input_group">
                                      <CInputGroupText>
                                        {cargando_mun_filtro_parr ? (
                                          <CSpinner size="sm" />
                                        ) : (
                                          <CIcon icon={cilCompass} />
                                        )}
                                      </CInputGroupText>
                                      <CFormSelect
                                        id="filtro_parr_municipio"
                                        value={filtro_municipio_parr}
                                        onChange={cambiar_filtro_municipio_parr}
                                        disabled={
                                          cargando_parroquias ||
                                          cargando_mun_filtro_parr ||
                                          cargando_accion ||
                                          !filtro_estado_parr
                                        }
                                      >
                                        <option value="">
                                          {!filtro_estado_parr
                                            ? 'Selecciona un estado primero'
                                            : 'Todos los municipios'}
                                        </option>
                                        {municipios_filtro_parr.map((municipio) => (
                                          <option key={municipio.id} value={municipio.id}>
                                            {municipio.nombre}
                                          </option>
                                        ))}
                                      </CFormSelect>
                                    </CInputGroup>
                                  </CCol>

                                  {tiene_filtros_parr && (
                                    <CCol xs={12} className="d-flex justify-content-end pt-1">
                                      <CButton
                                        type="button"
                                        size="sm"
                                        className="geografia_btn_secundario geografia_btn_limpiar_sm"
                                        onClick={limpiar_filtros_parroquias}
                                        disabled={cargando_parroquias || cargando_accion}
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

                  <CCard className="geografia_card border-0">
                    <CCardHeader className="geografia_card_header">
                      <CRow className="align-items-center g-2">
                        <CCol xs={12} sm={8}>
                          <h3 className="geografia_card_titulo">Listado de parroquias</h3>
                          {busqueda_parroquias_aplicada && (
                            <p className="geografia_card_subtitulo">
                              Nombre: <strong>&ldquo;{busqueda_parroquias_aplicada}&rdquo;</strong>
                            </p>
                          )}
                        </CCol>
                        <CCol xs={12} sm={4} className="d-flex justify-content-sm-end">
                          <CBadge className="geografia_contador_badge">
                            Total: {parroquias.length}
                          </CBadge>
                        </CCol>
                      </CRow>
                    </CCardHeader>

                    <CCardBody className="geografia_card_body geografia_card_body--tabla">
                      <CTable responsive hover align="middle" className="geografia_tabla">
                        <CTableHead>
                          <CTableRow>
                            <CTableHeaderCell>Parroquia</CTableHeaderCell>
                            <CTableHeaderCell>Municipio</CTableHeaderCell>
                            <CTableHeaderCell>Estado</CTableHeaderCell>
                            <CTableHeaderCell className="geografia_acciones_col_header">
                              Acciones
                            </CTableHeaderCell>
                          </CTableRow>
                        </CTableHead>

                        <CTableBody>
                          {cargando_parroquias ? (
                            <CTableRow>
                              <CTableDataCell colSpan={4} className="geografia_tabla_estado_celda">
                                <CSpinner color="primary" />
                                <p className="geografia_tabla_estado_texto">
                                  Cargando parroquias...
                                </p>
                              </CTableDataCell>
                            </CTableRow>
                          ) : parroquias_paginadas.length === 0 ? (
                            <CTableRow>
                              <CTableDataCell colSpan={4} className="geografia_tabla_estado_celda">
                                <p className="geografia_tabla_estado_texto m-0">
                                  No se encontraron parroquias con los criterios seleccionados.
                                </p>
                              </CTableDataCell>
                            </CTableRow>
                          ) : (
                            parroquias_paginadas.map((parroquia) => (
                              <CTableRow key={parroquia.id}>
                                <CTableDataCell>
                                  <span className="geografia_celda_nombre">{parroquia.nombre}</span>
                                </CTableDataCell>
                                <CTableDataCell>
                                  <CBadge className="geografia_badge_nivel geografia_badge_nivel--municipio">
                                    {parroquia.municipio || '—'}
                                  </CBadge>
                                </CTableDataCell>
                                <CTableDataCell className="geografia_celda_texto">
                                  {parroquia.estado || '—'}
                                </CTableDataCell>
                                <CTableDataCell className="geografia_acciones_celda">
                                  <CButton
                                    type="button"
                                    className="geografia_accion_btn geografia_accion_btn--ver"
                                    onClick={() => abrir_modal_ver('parroquias', parroquia)}
                                    title="Ver detalle"
                                    aria-label={`Ver detalle de ${parroquia.nombre}`}
                                    disabled={cargando_accion}
                                  >
                                    <CIcon icon={cilLowVision} size="sm" />
                                  </CButton>

                                  <CButton
                                    type="button"
                                    className="geografia_accion_btn geografia_accion_btn--editar"
                                    onClick={() => abrir_modal_editar('parroquias', parroquia)}
                                    title="Editar parroquia"
                                    aria-label={`Editar ${parroquia.nombre}`}
                                    disabled={cargando_accion}
                                  >
                                    <CIcon icon={cilPencil} size="sm" />
                                  </CButton>
                                </CTableDataCell>
                              </CTableRow>
                            ))
                          )}
                        </CTableBody>
                      </CTable>
                    </CCardBody>

                    <CCardFooter className="geografia_card_footer">
                      <Paginacion
                        pagina_actual={pag_segura_parroquias}
                        total_registros={parroquias.length}
                        por_pagina={POR_PAGINA}
                        on_cambiar_pagina={set_pagina_parroquias}
                        mostrar_resumen={false}
                        mostrar_siempre
                        etiqueta_registros="parroquias"
                        deshabilitado={cargando_parroquias || cargando_accion}
                        className="geografia_paginacion_centrada"
                      />
                    </CCardFooter>
                  </CCard>
                </CContainer>
              </CContainer>
            </CContainer>
          </CContainer>

          {/* PANEL 2: Formulario de Registro según sección activa (Estado / Municipio / Parroquia) */}
          <CContainer
            fluid
            className="geografia_panel geografia_panel--registro p-0"
            aria-hidden={!modo_registro}
            inert={!modo_registro ? true : undefined}
          >
            <Geografia_registro
              key={seccion_activa}
              seccion_activa={seccion_activa}
              estados={catalogo_estados}
              cargando_accion={cargando_accion}
              on_notificacion={set_notificacion}
              on_registrar={registrar_elemento}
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

export default Geografia_page
