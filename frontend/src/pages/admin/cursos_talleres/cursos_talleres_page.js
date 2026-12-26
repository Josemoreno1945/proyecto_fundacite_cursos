import { useEffect, useState } from 'react'
import {
  CBadge,
  CButton,
  CCard,
  CCardBody,
  CCardFooter,
  CCardHeader,
  CCardText,
  CCardTitle,
  CCol,
  CCollapse,
  CContainer,
  CFormLabel,
  CFormSelect,
  CInputGroup,
  CInputGroupText,
  CProgress,
  CProgressBar,
  CRow,
  CSpinner,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import {
  cilArrowRight,
  cilBook,
  cilCheckCircle,
  cilClock,
  cilEqualizer,
  cilFilterX,
  cilGroup,
  cilInfo,
  cilLayers,
  cilList,
  cilPeople,
  cilPlus,
  cilReload,
} from '@coreui/icons'
import Message_banner from '../../../components/message_banner.js'
import Buscador from '../../../components/ui/buscador.js'
import Paginacion from '../../../components/ui/paginacion.js'
import api from '../../../services/api.js'
import {
  errores_frontend,
  notificacion_error,
  notificacion_exito,
} from '../../../utils/errores.js'
import {
  AREAS_CURSO_TALLER,
  ESTADOS_VISIBLES_PUBLICO,
  OPCIONES_DIRIGIDO_FILTRO,
  OPCIONES_ESTADO_LISTA,
  calcular_metricas_cupos,
  es_rol_admin,
  es_rol_gestor_clases,
  es_rol_representante,
  formatear_area,
  formatear_audiencia,
  formatear_estado_curso_taller_corto,
  leer_usuario_sesion,
  obtener_clase_badge_audiencia,
  obtener_clase_badge_estado,
  parsear_numero_input,
  puede_ver_todos_cursos_talleres,
} from './cursos_talleres_constantes.js'
import Cursos_talleres_detalle from './cursos_talleres_detalle.js'
import Cursos_talleres_inscritos from './cursos_talleres_inscritos.js'
import Cursos_talleres_mis_cursos from './cursos_talleres_mis_cursos.js'
import Cursos_talleres_registro from './cursos_talleres_registro.js'
import './cursos_talleres_module.css'

const POR_PAGINA = 6

const Cursos_talleres_page = () => {
  const usuario_sesion = leer_usuario_sesion()
  const es_admin = es_rol_admin(usuario_sesion?.rol)
  const puede_ver_todos = puede_ver_todos_cursos_talleres(usuario_sesion?.rol)
  const puede_gestionar_clases = es_rol_gestor_clases(usuario_sesion?.rol)
  const es_representante = es_rol_representante(usuario_sesion?.rol)
  const usuario_id = usuario_sesion?.id

  const [vista_actual, set_vista_actual] = useState('cursos_talleres')
  const [tab_detalle, set_tab_detalle] = useState('detalle')
  const [notificacion, set_notificacion] = useState(null)

  // Lista y paginación (paginación gestionada en frontend)
  const [cursos_talleres, set_cursos_talleres] = useState([])
  const [cargando, set_cargando] = useState(true)
  const [cargando_accion, set_cargando_accion] = useState(false)
  const [pagina_actual, set_pagina_actual] = useState(1)

  // Buscador y filtros
  const [texto_busqueda, set_texto_busqueda] = useState('')
  const [busqueda_aplicada, set_busqueda_aplicada] = useState('')
  const [filtro_area, set_filtro_area] = useState('todas')
  const [filtro_dirigido_a, set_filtro_dirigido_a] = useState('todos')
  const [filtro_estado, set_filtro_estado] = useState('todos')
  const [filtros_abiertos, set_filtros_abiertos] = useState(false)

  // Vista de detalle, sus clases/horarios y lista de inscritos
  const [curso_taller_detalle, set_curso_taller_detalle] = useState(null)
  const [clases_detalle, set_clases_detalle] = useState([])
  const [inscritos_detalle, set_inscritos_detalle] = useState([])
  const [cargando_detalle, set_cargando_detalle] = useState(false)
  const [cargando_clases, set_cargando_clases] = useState(false)
  const [cargando_inscritos, set_cargando_inscritos] = useState(false)

  // Catálogo de instituciones activas (para clases presenciales)
  const [instituciones, set_instituciones] = useState([])
  const [cargando_instituciones, set_cargando_instituciones] = useState(false)

  // Inscripciones propias (usuario y menores a cargo) para el flujo de inscribirse
  const [inscripciones_propias, set_inscripciones_propias] = useState([])
  const [menores_propios, set_menores_propios] = useState([])
  const [cargando_inscripciones, set_cargando_inscripciones] = useState(false)

  const mostrar_error = (err) => {
    set_notificacion(notificacion_error(err))
  }

  const mostrar_exito = (res) => {
    set_notificacion(notificacion_exito(res))
  }

  const cambiar_vista = (nueva_vista, limpiar_alerta = true) => {
    if (limpiar_alerta) set_notificacion(null)
    set_tab_detalle('detalle')
    if (nueva_vista !== 'detalle') {
      set_inscritos_detalle([])
    }
    set_vista_actual(nueva_vista)
  }

  const aplicar_lista = (
    lista,
    area_objetivo = filtro_area,
    dirigido_objetivo = filtro_dirigido_a,
    estado_objetivo = filtro_estado,
  ) => {
    let filas = Array.isArray(lista) ? lista : []

    // Visibilidad por rol manejada en frontend:
    // usuarios que no son administradores ni facilitadores solo ven cursos/talleres aprobados
    if (!puede_ver_todos) {
      filas = filas.filter((item) => ESTADOS_VISIBLES_PUBLICO.includes(item.estado))
    } else if (estado_objetivo !== 'todos') {
      filas = filas.filter((item) => item.estado === estado_objetivo)
    }

    if (area_objetivo !== 'todas') {
      filas = filas.filter((item) => item.area === area_objetivo)
    }

    if (dirigido_objetivo !== 'todos') {
      filas = filas.filter((item) => item.dirigido_a === dirigido_objetivo)
    }

    set_cursos_talleres(filas)
    const max_pagina = Math.max(1, Math.ceil(filas.length / POR_PAGINA))
    set_pagina_actual((prev) => Math.min(prev, max_pagina))
  }

  //-------------------------- CARGA DE CURSOS/TALLERES -------------------------
  const cargar_cursos_talleres = async ({
    texto = busqueda_aplicada,
    area = filtro_area,
    dirigido_a = filtro_dirigido_a,
    estado = filtro_estado,
  } = {}) => {
    set_cargando(true)
    try {
      let result
      if (texto) {
        result = await api.get('/f_nombre_curso_taller', { params: { nombre: texto } })
      } else if (puede_ver_todos && estado !== 'todos') {
        result = await api.get(`/cursos_talleres_por_estado/${estado}`)
      } else if (area !== 'todas') {
        result = await api.get('/f_area_curso_taller', { params: { area } })
      } else if (dirigido_a !== 'todos') {
        result = await api.get('/f_dirigido_a', { params: { dirigido_a } })
      } else {
        result = await api.get('/cursos_talleres')
      }

      aplicar_lista(result.data, area, dirigido_a, estado)
    } catch (err) {
      mostrar_error(err)
    } finally {
      set_cargando(false)
    }
  }

  const refrescar_lista = async () => {
    await cargar_cursos_talleres({
      texto: busqueda_aplicada,
      area: filtro_area,
      dirigido_a: filtro_dirigido_a,
      estado: filtro_estado,
    })
  }

  const cargar_instituciones = async () => {
    if (!puede_gestionar_clases) return
    set_cargando_instituciones(true)
    try {
      const result = await api.get('/instituciones_activas')
      set_instituciones(Array.isArray(result.data) ? result.data : [])
    } catch (err) {
      mostrar_error(err)
    } finally {
      set_cargando_instituciones(false)
    }
  }

  //------------------------- INSCRIPCIONES PROPIAS -----------------------------
  const cargar_inscripciones_propias = async () => {
    if (puede_ver_todos || !usuario_id) return
    set_cargando_inscripciones(true)
    try {
      const res_usuario = await api.get(`/inscripciones_por_usuario/${usuario_id}`)
      let lista = (Array.isArray(res_usuario.data) ? res_usuario.data : []).map((item) => ({
        ...item,
        menor_id: null,
        inscrito_nombre: '',
      }))

      if (es_representante) {
        const res_menores = await api.get('/menores_propios')
        const menores = Array.isArray(res_menores.data) ? res_menores.data : []
        set_menores_propios(menores)

        const res_inscripciones_menores = await Promise.all(
          menores.map((menor) => api.get(`/inscripciones_por_menor/${menor.id}`)),
        )
        res_inscripciones_menores.forEach((res_menor, indice) => {
          const menor = menores[indice]
          const filas = Array.isArray(res_menor.data) ? res_menor.data : []
          lista = lista.concat(
            filas.map((item) => ({
              ...item,
              menor_id: menor.id,
              inscrito_nombre: `${menor.primer_nombre} ${menor.primer_apellido}`,
            })),
          )
        })
      }

      lista.sort((a, b) => new Date(b.inscrito_en) - new Date(a.inscrito_en))
      set_inscripciones_propias(lista)
    } catch (err) {
      mostrar_error(err)
    } finally {
      set_cargando_inscripciones(false)
    }
  }

  const cargar_inscritos_curso_taller = async (curso_taller_id) => {
    if (!puede_ver_todos || !curso_taller_id) return
    set_cargando_inscritos(true)
    try {
      const result = await api.get(`/inscripciones_por_curso_taller/${curso_taller_id}`)
      set_inscritos_detalle(Array.isArray(result.data) ? result.data : [])
    } catch (err) {
      set_inscritos_detalle([])
      mostrar_error(err)
    } finally {
      set_cargando_inscritos(false)
    }
  }

  const seleccionar_tab_detalle = async (nuevo_tab) => {
    set_notificacion(null)
    set_tab_detalle(nuevo_tab)
    if (nuevo_tab === 'inscritos' && curso_taller_detalle?.id) {
      await cargar_inscritos_curso_taller(curso_taller_detalle.id)
    }
  }

  const recargar_inscritos_actual = async () => {
    if (!curso_taller_detalle?.id) return
    set_notificacion(null)
    await cargar_inscritos_curso_taller(curso_taller_detalle.id)
  }

  const inscribir_curso_taller = async (payload) => {
    set_notificacion(null)
    set_cargando_accion(true)

    try {
      const result = await api.post('/post_inscripcion', payload)
      await Promise.all([
        cargar_detalle_y_clases(payload.curso_taller_id, false),
        refrescar_lista(),
        cargar_inscripciones_propias(),
        es_admin ? cargar_inscritos_curso_taller(payload.curso_taller_id) : Promise.resolve(),
      ])
      mostrar_exito(result)
      return true
    } catch (err) {
      mostrar_error(err)
      return false
    } finally {
      set_cargando_accion(false)
    }
  }

  const cancelar_inscripcion = async (inscripcion_id) => {
    set_notificacion(null)
    set_cargando_accion(true)

    try {
      const result = await api.put(`/cambiar_estado_inscripcion/${inscripcion_id}`, {
        estado: 'cancelado',
      })
      await Promise.all([
        curso_taller_detalle?.id
          ? cargar_detalle_y_clases(curso_taller_detalle.id, false)
          : Promise.resolve(),
        refrescar_lista(),
        cargar_inscripciones_propias(),
      ])
      mostrar_exito(result)
      return true
    } catch (err) {
      mostrar_error(err)
      return false
    } finally {
      set_cargando_accion(false)
    }
  }

  useEffect(() => {
    const iniciar = async () => {
      await cargar_cursos_talleres({
        texto: '',
        area: 'todas',
        dirigido_a: 'todos',
        estado: 'todos',
      })
      if (puede_gestionar_clases) {
        await cargar_instituciones()
      }
      await cargar_inscripciones_propias()
    }
    iniciar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  //---------------------------- BUSCADOR Y FILTROS -----------------------------
  const manejar_buscar = async (texto) => {
    set_notificacion(null)
    const texto_limpio = (texto || '').trim()
    set_pagina_actual(1)
    set_busqueda_aplicada(texto_limpio)
    await cargar_cursos_talleres({
      texto: texto_limpio,
      area: filtro_area,
      dirigido_a: filtro_dirigido_a,
      estado: filtro_estado,
    })
  }

  const seleccionar_area_filtro = async (e) => {
    const nueva_area = e.target.value
    set_notificacion(null)
    set_filtro_area(nueva_area)
    set_pagina_actual(1)
    await cargar_cursos_talleres({
      texto: busqueda_aplicada,
      area: nueva_area,
      dirigido_a: filtro_dirigido_a,
      estado: filtro_estado,
    })
  }

  const seleccionar_dirigido_filtro = async (nuevo_dirigido) => {
    set_notificacion(null)
    set_filtro_dirigido_a(nuevo_dirigido)
    set_pagina_actual(1)
    await cargar_cursos_talleres({
      texto: busqueda_aplicada,
      area: filtro_area,
      dirigido_a: nuevo_dirigido,
      estado: filtro_estado,
    })
  }

  const seleccionar_estado_filtro = async (nuevo_estado) => {
    set_notificacion(null)
    set_filtro_estado(nuevo_estado)
    set_pagina_actual(1)
    await cargar_cursos_talleres({
      texto: busqueda_aplicada,
      area: filtro_area,
      dirigido_a: filtro_dirigido_a,
      estado: nuevo_estado,
    })
  }

  const manejar_limpiar_busqueda = async () => {
    set_notificacion(null)
    set_texto_busqueda('')
    set_busqueda_aplicada('')
    set_pagina_actual(1)
    await cargar_cursos_talleres({
      texto: '',
      area: filtro_area,
      dirigido_a: filtro_dirigido_a,
      estado: filtro_estado,
    })
  }

  const manejar_limpiar_filtros = async () => {
    set_notificacion(null)
    set_texto_busqueda('')
    set_busqueda_aplicada('')
    set_filtro_area('todas')
    set_filtro_dirigido_a('todos')
    set_filtro_estado('todos')
    set_pagina_actual(1)
    await cargar_cursos_talleres({
      texto: '',
      area: 'todas',
      dirigido_a: 'todos',
      estado: 'todos',
    })
  }

  const manejar_recargar = async () => {
    set_notificacion(null)
    await refrescar_lista()
  }

  //------------------------------ VISTA DETALLE --------------------------------
  const cargar_detalle_y_clases = async (curso_taller_id, mostrar_spinner_detalle = true) => {
    if (mostrar_spinner_detalle) set_cargando_detalle(true)
    set_cargando_clases(true)

    try {
      const [res_curso, res_clases] = await Promise.all([
        api.get(`/curso_taller_id/${curso_taller_id}`),
        api.get(`/clases_por_curso_taller/${curso_taller_id}`),
      ])

      const detalle = res_curso.data
      if (!puede_ver_todos && !ESTADOS_VISIBLES_PUBLICO.includes(detalle?.estado)) {
        set_curso_taller_detalle(null)
        set_clases_detalle([])
        cambiar_vista('cursos_talleres', false)
        return
      }

      set_curso_taller_detalle(detalle)
      set_clases_detalle(Array.isArray(res_clases.data) ? res_clases.data : [])
    } catch (err) {
      mostrar_error(err)
    } finally {
      set_cargando_detalle(false)
      set_cargando_clases(false)
    }
  }

  const abrir_detalle_curso_taller = async (curso_taller) => {
    set_notificacion(null)
    set_curso_taller_detalle(curso_taller)
    set_clases_detalle([])
    set_inscritos_detalle([])
    set_tab_detalle('detalle')
    cambiar_vista('detalle', false)

    if (puede_gestionar_clases && instituciones.length === 0 && !cargando_instituciones) {
      cargar_instituciones()
    }

    await cargar_detalle_y_clases(curso_taller.id, true)
  }

  const manejar_tecla_tarjeta = (curso_taller) => (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      abrir_detalle_curso_taller(curso_taller)
    }
  }

  const recargar_detalle_actual = async () => {
    if (!curso_taller_detalle?.id) return
    set_notificacion(null)
    await cargar_detalle_y_clases(curso_taller_detalle.id, false)
  }

  //-------------------------- REGISTRAR CURSO/TALLER ---------------------------
  const registrar_curso_taller = async (datos_registro) => {
    set_notificacion(null)
    set_cargando_accion(true)

    try {
      const payload = {
        nombre: datos_registro.nombre.trim(),
        descripcion: datos_registro.descripcion.trim(),
        area: datos_registro.area,
        dirigido_a: datos_registro.dirigido_a,
        cupos_totales: parsear_numero_input(datos_registro.cupos_totales),
      }

      const total_horas_num = parsear_numero_input(datos_registro.total_horas)
      if (total_horas_num !== undefined) {
        payload.total_horas = total_horas_num
      }

      const result = await api.post('/post_curso_taller', payload)
      await refrescar_lista()
      cambiar_vista('cursos_talleres', false)
      mostrar_exito(result)
      return true
    } catch (err) {
      mostrar_error(err)
      return false
    } finally {
      set_cargando_accion(false)
    }
  }

  //--------------------------- EDITAR CURSO/TALLER -----------------------------
  const editar_curso_taller = async (curso_taller_id, datos_editar) => {
    set_notificacion(null)
    set_cargando_accion(true)

    try {
      const payload = {
        nombre: datos_editar.nombre.trim(),
        descripcion: datos_editar.descripcion.trim(),
        total_horas: parsear_numero_input(datos_editar.total_horas),
      }

      const result = await api.put(`/editar_curso_taller/${curso_taller_id}`, payload)
      await Promise.all([
        cargar_detalle_y_clases(curso_taller_id, false),
        refrescar_lista(),
      ])
      mostrar_exito(result)
      return true
    } catch (err) {
      mostrar_error(err)
      return false
    } finally {
      set_cargando_accion(false)
    }
  }

  //---------------------- CAMBIAR ESTADO DE CURSO/TALLER -----------------------
  const cambiar_estado_curso_taller = async (curso_taller_id, nuevo_estado) => {
    set_notificacion(null)
    set_cargando_accion(true)

    try {
      const result = await api.put(`/cambiar_estado_curso_taller/${curso_taller_id}`, {
        estado: nuevo_estado,
      })
      await Promise.all([
        cargar_detalle_y_clases(curso_taller_id, false),
        refrescar_lista(),
      ])
      mostrar_exito(result)
      return true
    } catch (err) {
      mostrar_error(err)
      return false
    } finally {
      set_cargando_accion(false)
    }
  }

  //--------------------------- GESTIÓN DE CLASES -------------------------------
  const crear_clase = async (curso_taller_id, datos_clase) => {
    set_notificacion(null)
    set_cargando_accion(true)

    try {
      const payload = {
        curso_taller_id,
        numero_clase: parsear_numero_input(datos_clase.numero_clase),
        titulo: datos_clase.titulo.trim(),
        descripcion: datos_clase.descripcion.trim(),
        fecha: datos_clase.fecha.trim(),
        hora_inicio: datos_clase.hora_inicio.trim(),
        hora_fin: datos_clase.hora_fin.trim(),
        modalidad: datos_clase.modalidad,
        institucion_id:
          datos_clase.modalidad === 'presencial' ? datos_clase.institucion_id || null : null,
        enlace_acceso:
          datos_clase.modalidad === 'virtual' ? datos_clase.enlace_acceso.trim() : null,
      }

      const result = await api.post('/post_clases', payload)
      await cargar_detalle_y_clases(curso_taller_id, false)
      mostrar_exito(result)
      return true
    } catch (err) {
      mostrar_error(err)
      return false
    } finally {
      set_cargando_accion(false)
    }
  }

  const editar_clase = async (clase_original, datos_clase) => {
    set_notificacion(null)
    set_cargando_accion(true)

    try {
      const payload = {
        numero_clase: parsear_numero_input(datos_clase.numero_clase),
        titulo: datos_clase.titulo.trim(),
        descripcion: datos_clase.descripcion.trim(),
        fecha: datos_clase.fecha.trim(),
        hora_inicio: datos_clase.hora_inicio.trim(),
        hora_fin: datos_clase.hora_fin.trim(),
        modalidad: datos_clase.modalidad,
      }

      if (datos_clase.modalidad === 'virtual') {
        payload.institucion_id = null
        payload.enlace_acceso = datos_clase.enlace_acceso.trim()
      } else {
        payload.enlace_acceso = null
        if (
          datos_clase.institucion_id !== (clase_original.institucion_id_inicial || '') ||
          clase_original.modalidad !== 'presencial'
        ) {
          payload.institucion_id = datos_clase.institucion_id || null
        }
      }

      const result = await api.put(`/editar_clase/${clase_original.id}`, payload)
      if (curso_taller_detalle?.id) {
        await cargar_detalle_y_clases(curso_taller_detalle.id, false)
      }
      mostrar_exito(result)
      return true
    } catch (err) {
      mostrar_error(err)
      return false
    } finally {
      set_cargando_accion(false)
    }
  }

  const cambiar_estado_clase = async (clase_id, nuevo_estado) => {
    set_notificacion(null)
    set_cargando_accion(true)

    try {
      const result = await api.put(`/cambiar_estado_clase/${clase_id}`, {
        estado: nuevo_estado,
      })
      if (curso_taller_detalle?.id) {
        await cargar_detalle_y_clases(curso_taller_detalle.id, false)
      }
      mostrar_exito(result)
      return true
    } catch (err) {
      mostrar_error(err)
      return false
    } finally {
      set_cargando_accion(false)
    }
  }

  // Paginación y etiquetas derivadas
  const total_paginas = Math.max(1, Math.ceil(cursos_talleres.length / POR_PAGINA))
  const pagina_segura = Math.min(pagina_actual, total_paginas)
  const inicio_pagina = (pagina_segura - 1) * POR_PAGINA
  const cursos_talleres_paginados = cursos_talleres.slice(
    inicio_pagina,
    inicio_pagina + POR_PAGINA,
  )

  const tiene_filtros_activos = Boolean(
    texto_busqueda.trim() ||
      busqueda_aplicada ||
      filtro_area !== 'todas' ||
      filtro_dirigido_a !== 'todos' ||
      (puede_ver_todos && filtro_estado !== 'todos'),
  )

  let titulo_listado = puede_ver_todos
    ? 'Catálogo de cursos/talleres'
    : 'Cursos/talleres disponibles'
  if (puede_ver_todos && filtro_estado !== 'todos') {
    titulo_listado = `Cursos/talleres — ${formatear_estado_curso_taller_corto(filtro_estado)}`
  }

  const en_contexto_detalle = vista_actual === 'detalle' && puede_ver_todos
  const tab_catalogo_activo =
    vista_actual === 'cursos_talleres' || (vista_actual === 'detalle' && !puede_ver_todos)

  return (
    <CContainer fluid className="cursos_talleres_modulo p-0">
      <Message_banner
        mensaje={notificacion?.mensaje}
        tipo={notificacion?.tipo}
        on_cerrar={() => set_notificacion(null)}
      />

      {/* Cabecera superior centrada: pestañas Cursos/Talleres, Detalle (contextual) y Registro */}
      <CCard className="cursos_talleres_header_card border-0">
        <CCardBody className="cursos_talleres_header_body cursos_talleres_header_body--centrado">
          <CRow className="justify-content-center g-0">
            <CCol xs="auto" className="cursos_talleres_tabs_col">
              <span
                className="cursos_talleres_tabs_wrap"
                role="tablist"
                aria-label="Vistas del módulo de cursos/talleres"
              >
                {en_contexto_detalle ? (
                  <>
                    <CButton
                      type="button"
                      role="tab"
                      aria-selected={tab_detalle === 'detalle'}
                      className={`cursos_talleres_tab_btn ${
                        tab_detalle === 'detalle' ? 'cursos_talleres_tab_btn--activo' : ''
                      }`}
                      onClick={() => seleccionar_tab_detalle('detalle')}
                    >
                      <CIcon icon={cilInfo} size="sm" />
                      Detalle
                    </CButton>

                    <CButton
                      type="button"
                      role="tab"
                      aria-selected={tab_detalle === 'inscritos'}
                      className={`cursos_talleres_tab_btn ${
                        tab_detalle === 'inscritos' ? 'cursos_talleres_tab_btn--activo' : ''
                      }`}
                      onClick={() => seleccionar_tab_detalle('inscritos')}
                    >
                      <CIcon icon={cilPeople} size="sm" />
                      Inscritos
                    </CButton>

                    <CButton
                      type="button"
                      role="tab"
                      aria-selected="false"
                      className="cursos_talleres_tab_btn"
                      disabled
                      title={errores_frontend.modulo_no_disponible}
                    >
                      <CIcon icon={cilCheckCircle} size="sm" />
                      Asistencia
                    </CButton>
                  </>
                ) : (
                  <>
                    <CButton
                      type="button"
                      role="tab"
                      aria-selected={tab_catalogo_activo}
                      className={`cursos_talleres_tab_btn ${
                        tab_catalogo_activo ? 'cursos_talleres_tab_btn--activo' : ''
                      }`}
                      onClick={() => cambiar_vista('cursos_talleres')}
                    >
                      <CIcon icon={cilBook} size="sm" />
                      Cursos/Talleres
                    </CButton>

                    {es_admin && (
                      <CButton
                        type="button"
                        role="tab"
                        aria-selected={vista_actual === 'registro'}
                        className={`cursos_talleres_tab_btn ${
                          vista_actual === 'registro' ? 'cursos_talleres_tab_btn--activo' : ''
                        }`}
                        onClick={() => cambiar_vista('registro')}
                      >
                        <CIcon icon={cilPlus} size="sm" />
                        Registro
                      </CButton>
                    )}

                    {!puede_ver_todos && (
                      <CButton
                        type="button"
                        role="tab"
                        aria-selected={vista_actual === 'mis_cursos'}
                        className={`cursos_talleres_tab_btn ${
                          vista_actual === 'mis_cursos' ? 'cursos_talleres_tab_btn--activo' : ''
                        }`}
                        onClick={() => cambiar_vista('mis_cursos')}
                      >
                        <CIcon icon={cilList} size="sm" />
                        Mis cursos/talleres
                      </CButton>
                    )}
                  </>
                )}
              </span>
            </CCol>
          </CRow>
        </CCardBody>
      </CCard>

      {/* Contenedor deslizante animado (Lista <-> Detalle <-> Registro) */}
      <CContainer fluid className="cursos_talleres_slider_wrap p-0">
        <CContainer
          fluid
          className={`cursos_talleres_slider p-0 cursos_talleres_slider--${vista_actual}`}
        >
          {/* PANEL 1: Buscador, filtros y cuadrícula de tarjetas */}
          <CContainer
            fluid
            className="cursos_talleres_panel cursos_talleres_panel--cursos_talleres p-0"
            aria-hidden={vista_actual !== 'cursos_talleres'}
            inert={vista_actual !== 'cursos_talleres' ? true : undefined}
          >
            <CCard className="cursos_talleres_card border-0">
              <CCardBody className="cursos_talleres_filtros_body">
                <CRow className="justify-content-center align-items-center g-2">
                  <CCol xs={12} md={10} lg={8} xl={7} className="cursos_talleres_buscador_fila">
                    <Buscador
                      valor={texto_busqueda}
                      placeholder="Buscar cursos/talleres por nombre..."
                      etiqueta="Buscar cursos/talleres por nombre"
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
                      className={`cursos_talleres_filtro_icono_btn ${
                        filtros_abiertos ? 'cursos_talleres_filtro_icono_btn--activo' : ''
                      }`}
                      onClick={() => set_filtros_abiertos((prev) => !prev)}
                      disabled={cargando_accion}
                      aria-expanded={filtros_abiertos}
                      aria-controls="cursos_talleres_panel_filtros"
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
                      onClick={manejar_recargar}
                      disabled={cargando || cargando_accion}
                      title="Recargar lista"
                      aria-label="Recargar lista de cursos/talleres"
                    >
                      <CIcon icon={cilReload} size="sm" />
                    </CButton>
                  </CCol>
                </CRow>

                <CCollapse visible={filtros_abiertos} id="cursos_talleres_panel_filtros">
                  <CRow className="justify-content-center mt-3">
                    <CCol xs={12} md={10} lg={8} xl={7}>
                      <CCard className="cursos_talleres_filtros_panel border-0">
                        <CCardBody className="cursos_talleres_filtros_panel_body">
                          <CRow className="g-3 align-items-center">
                            <CCol xs={12} md={6}>
                              <CFormLabel
                                className="cursos_talleres_filtros_grupo_label mb-1"
                                htmlFor="filtro_ct_area"
                              >
                                Área temática
                              </CFormLabel>
                              <CInputGroup className="cursos_talleres_input_group">
                                <CInputGroupText>
                                  <CIcon icon={cilLayers} />
                                </CInputGroupText>
                                <CFormSelect
                                  id="filtro_ct_area"
                                  value={filtro_area}
                                  onChange={seleccionar_area_filtro}
                                  disabled={cargando || cargando_accion}
                                >
                                  <option value="todas">Todas las áreas</option>
                                  {AREAS_CURSO_TALLER.map((item) => (
                                    <option key={item.value} value={item.value}>
                                      {item.label}
                                    </option>
                                  ))}
                                </CFormSelect>
                              </CInputGroup>
                            </CCol>

                            <CCol xs={12} md={6}>
                              <span className="cursos_talleres_filtros_grupo_label">Dirigido a</span>
                              <CRow className="g-2 mt-1">
                                {OPCIONES_DIRIGIDO_FILTRO.map((opcion) => {
                                  const es_activo = filtro_dirigido_a === opcion.value
                                  return (
                                    <CCol xs="auto" key={opcion.value}>
                                      <CButton
                                        type="button"
                                        size="sm"
                                        className={`cursos_talleres_chip_btn ${
                                          es_activo ? 'cursos_talleres_chip_btn--activo' : ''
                                        }`}
                                        onClick={() => seleccionar_dirigido_filtro(opcion.value)}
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

                            {puede_ver_todos && (
                              <CCol xs={12}>
                                <span className="cursos_talleres_filtros_grupo_label">Estado</span>
                                <CRow className="g-2 mt-1">
                                  {OPCIONES_ESTADO_LISTA.map((opcion) => {
                                    const es_activo = filtro_estado === opcion.value
                                    const clase_estado =
                                      opcion.value === 'aprobado'
                                        ? 'cursos_talleres_chip_btn--estado_aprobado'
                                        : opcion.value === 'pendiente'
                                          ? 'cursos_talleres_chip_btn--estado_pendiente'
                                          : opcion.value === 'rechazado' || opcion.value === 'cancelado'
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
                            )}

                            {tiene_filtros_activos && (
                              <CCol xs={12} className="d-flex justify-content-end pt-1">
                                <CButton
                                  type="button"
                                  size="sm"
                                  className="cursos_talleres_btn_secundario cursos_talleres_btn_limpiar_sm"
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

            {/* Contenedor de tarjetas de cursos/talleres */}
            <CCard className="cursos_talleres_card border-0">
              <CCardHeader className="cursos_talleres_card_header">
                <CRow className="align-items-center g-2">
                  <CCol xs={12} sm={8}>
                    <h3 className="cursos_talleres_card_titulo">{titulo_listado}</h3>
                    {(busqueda_aplicada ||
                      filtro_area !== 'todas' ||
                      filtro_dirigido_a !== 'todos') && (
                      <p className="cursos_talleres_card_subtitulo">
                        {busqueda_aplicada && (
                          <>
                            Nombre: <strong>&ldquo;{busqueda_aplicada}&rdquo;</strong>
                          </>
                        )}
                        {busqueda_aplicada && filtro_area !== 'todas' && ' · '}
                        {filtro_area !== 'todas' && (
                          <>
                            Área: <strong>{formatear_area(filtro_area)}</strong>
                          </>
                        )}
                        {(busqueda_aplicada || filtro_area !== 'todas') &&
                          filtro_dirigido_a !== 'todos' &&
                          ' · '}
                        {filtro_dirigido_a !== 'todos' && (
                          <>
                            Dirigido a: <strong>{formatear_audiencia(filtro_dirigido_a)}</strong>
                          </>
                        )}
                      </p>
                    )}
                  </CCol>

                  <CCol xs={12} sm={4} className="d-flex justify-content-sm-end">
                    <CBadge className="cursos_talleres_contador_badge">
                      Total: {cursos_talleres.length}
                    </CBadge>
                  </CCol>
                </CRow>
              </CCardHeader>

              <CCardBody className="cursos_talleres_card_body">
                {cargando ? (
                  <CContainer fluid className="cursos_talleres_estado_vacio p-0">
                    <CSpinner color="primary" />
                    <p className="cursos_talleres_estado_texto">Cargando cursos/talleres...</p>
                  </CContainer>
                ) : cursos_talleres_paginados.length === 0 ? (
                  <CContainer fluid className="cursos_talleres_estado_vacio p-0">
                    <span className="cursos_talleres_estado_vacio_icono" aria-hidden="true">
                      <CIcon icon={cilBook} size="lg" />
                    </span>
                    <p className="cursos_talleres_estado_texto m-0">
                      No se encontraron cursos/talleres con los criterios seleccionados.
                    </p>
                  </CContainer>
                ) : (
                  <CRow className="g-4">
                    {cursos_talleres_paginados.map((curso_taller) => {
                      const cupos = calcular_metricas_cupos(
                        curso_taller.cupos_totales,
                        curso_taller.cupos_disponibles,
                      )

                      return (
                        <CCol xs={12} md={6} xl={4} key={curso_taller.id}>
                          <CCard
                            role="button"
                            tabIndex={0}
                            className={`cursos_talleres_item_card cursos_talleres_item_card--${curso_taller.estado} h-100 border-0`}
                            onClick={() => abrir_detalle_curso_taller(curso_taller)}
                            onKeyDown={manejar_tecla_tarjeta(curso_taller)}
                            aria-label={`Ver detalle del curso/taller ${curso_taller.nombre}`}
                          >
                            <CCardBody className="cursos_talleres_item_body">
                              <CRow className="align-items-center justify-content-end g-2">
                                <CCol xs="auto">
                                  <CBadge
                                    className={`cursos_talleres_badge_estado ${obtener_clase_badge_estado(
                                      curso_taller.estado,
                                    )}`}
                                  >
                                    <span
                                      className="cursos_talleres_badge_estado_punto"
                                      aria-hidden="true"
                                    />
                                    {formatear_estado_curso_taller_corto(curso_taller.estado)}
                                  </CBadge>
                                </CCol>
                              </CRow>

                              <CCardTitle as="h4" className="cursos_talleres_item_titulo">
                                {curso_taller.nombre}
                              </CCardTitle>

                              <CCardText className="cursos_talleres_item_desc">
                                {curso_taller.descripcion || 'Sin descripción registrada.'}
                              </CCardText>

                              <CRow className="g-2">
                                <CCol xs="auto">
                                  <CBadge
                                    className={`cursos_talleres_badge_audiencia ${obtener_clase_badge_audiencia(
                                      curso_taller.dirigido_a,
                                    )}`}
                                  >
                                    <CIcon icon={cilGroup} size="sm" className="me-1" />
                                    {formatear_audiencia(curso_taller.dirigido_a)}
                                  </CBadge>
                                </CCol>
                                <CCol xs="auto">
                                  <span className="cursos_talleres_item_meta_pill">
                                    <CIcon icon={cilClock} size="sm" />
                                    {curso_taller.total_horas ?? 0} h
                                  </span>
                                </CCol>
                              </CRow>

                              <CCard className="cursos_talleres_cupos_box border-0">
                                <CCardBody className="cursos_talleres_cupos_box_body">
                                  <CRow className="align-items-center justify-content-between g-1 mb-2">
                                    <CCol xs="auto">
                                      <span className="cursos_talleres_cupos_etiqueta">
                                        <CIcon icon={cilPeople} size="sm" />
                                        Cupos disponibles
                                      </span>
                                    </CCol>
                                    <CCol xs="auto">
                                      <span className="cursos_talleres_cupos_valor">
                                        {cupos.disponibles} / {cupos.totales}
                                      </span>
                                    </CCol>
                                  </CRow>
                                  <CProgress className="cursos_talleres_cupos_progreso">
                                    <CProgressBar
                                      value={cupos.porcentaje_ocupacion}
                                      color={cupos.disponibles === 0 ? 'danger' : 'info'}
                                    />
                                  </CProgress>
                                </CCardBody>
                              </CCard>
                            </CCardBody>

                            <CCardFooter className="cursos_talleres_item_footer">
                              <CRow className="align-items-center justify-content-end g-2">
                                <CCol xs="auto">
                                  <span className="cursos_talleres_item_cta">
                                    Ver detalle
                                    <CIcon icon={cilArrowRight} size="sm" />
                                  </span>
                                </CCol>
                              </CRow>
                            </CCardFooter>
                          </CCard>
                        </CCol>
                      )
                    })}
                  </CRow>
                )}
              </CCardBody>

              <CCardFooter className="cursos_talleres_card_footer">
                <Paginacion
                  pagina_actual={pagina_segura}
                  total_registros={cursos_talleres.length}
                  por_pagina={POR_PAGINA}
                  on_cambiar_pagina={set_pagina_actual}
                  mostrar_resumen={false}
                  mostrar_siempre
                  etiqueta_registros="cursos/talleres"
                  deshabilitado={cargando || cargando_accion}
                  className="cursos_talleres_paginacion_centrada"
                />
              </CCardFooter>
            </CCard>
          </CContainer>

          {/* PANEL 2: Vista de Detalle + Clases/Horarios + Inscritos */}
          <CContainer
            fluid
            className="cursos_talleres_panel cursos_talleres_panel--detalle p-0"
            aria-hidden={vista_actual !== 'detalle'}
            inert={vista_actual !== 'detalle' ? true : undefined}
          >
            {tab_detalle === 'inscritos' && puede_ver_todos && curso_taller_detalle ? (
              <Cursos_talleres_inscritos
                key={curso_taller_detalle.id}
                curso_taller={curso_taller_detalle}
                inscritos={inscritos_detalle}
                cargando={cargando_inscritos}
                on_volver={() => cambiar_vista('cursos_talleres')}
                on_recargar={recargar_inscritos_actual}
              />
            ) : (
              <Cursos_talleres_detalle
                key={curso_taller_detalle?.id || 'sin_detalle'}
                curso_taller={curso_taller_detalle}
                clases={clases_detalle}
                instituciones={instituciones}
                cargando_detalle={cargando_detalle}
                cargando_clases={cargando_clases}
                cargando_instituciones={cargando_instituciones}
                cargando_accion={cargando_accion}
                es_admin={es_admin}
                puede_gestionar_clases={puede_gestionar_clases}
                rol={usuario_sesion?.rol}
                usuario_id={usuario_id}
                inscripciones_propias={inscripciones_propias}
                menores_propios={menores_propios}
                on_inscribir={inscribir_curso_taller}
                on_volver={() => cambiar_vista('cursos_talleres')}
                on_recargar={recargar_detalle_actual}
                on_editar_curso_taller={editar_curso_taller}
                on_cambiar_estado_curso_taller={cambiar_estado_curso_taller}
                on_crear_clase={crear_clase}
                on_editar_clase={editar_clase}
                on_cambiar_estado_clase={cambiar_estado_clase}
                on_notificacion={set_notificacion}
              />
            )}
          </CContainer>

          {/* PANEL 3: Formulario de Registro de Curso/Taller */}
          <CContainer
            fluid
            className="cursos_talleres_panel cursos_talleres_panel--registro p-0"
            aria-hidden={vista_actual !== 'registro'}
            inert={vista_actual !== 'registro' ? true : undefined}
          >
            {es_admin && (
              <Cursos_talleres_registro
                cargando_accion={cargando_accion}
                on_notificacion={set_notificacion}
                on_registrar={registrar_curso_taller}
                on_volver_cursos_talleres={() => cambiar_vista('cursos_talleres')}
              />
            )}
          </CContainer>

          {/* PANEL 4: Mis cursos/talleres (usuarios normales) */}
          <CContainer
            fluid
            className="cursos_talleres_panel cursos_talleres_panel--mis_cursos p-0"
            aria-hidden={vista_actual !== 'mis_cursos'}
            inert={vista_actual !== 'mis_cursos' ? true : undefined}
          >
            {!puede_ver_todos && (
              <Cursos_talleres_mis_cursos
                inscripciones={inscripciones_propias}
                cargando={cargando_inscripciones}
                cargando_accion={cargando_accion}
                on_recargar={cargar_inscripciones_propias}
                on_cancelar={cancelar_inscripcion}
              />
            )}
          </CContainer>
        </CContainer>
      </CContainer>
    </CContainer>
  )
}

export default Cursos_talleres_page
