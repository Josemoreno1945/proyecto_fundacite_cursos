import {
  get_clases,
  get_clases_por_curso_taller,
  get_clase_id,
  get_clase_por_numero,
  get_clase_solapada,
  get_clases_por_estado,
  get_facilitadores_de_clase,
  get_facilitador_en_clase,
  get_facilitador_en_curso_taller,
  post_clase,
  put_clase,
  cambiar_estado_clase,
  filtro_titulo_clase,
  asignar_facilitador_a_clase,
  quitar_facilitador_de_clase,
} from "../models/clases.models.js";

import { get_curso_taller_id } from "../models/cursos_talleres.models.js";
import { get_usuario_id } from "../models/usuarios.models.js";
import { get_institucion_id } from "../models/instituciones.models.js";

import clases_schemas, {
  clases_put_schemas,
  clase_estado_schema,
  HORA_MAX_CLASE_SEGUNDOS,
  HORA_MIN_CLASE_SEGUNDOS,
  hora_a_segundos,
} from "../schemas/clases.schemas.js";
import { errors, throwError, validar_esquema } from "../utils/errors.js";
import { send_success, success_messages } from "../utils/success.js";

const ROLES_FACILITADOR = ["facilitador", "administrador", "superadmin"];
const ESTADOS_CLASE_VALIDOS = ["pendiente", "en_curso", "culminada", "cancelada"];

const TRANSICIONES_CLASE = {
  pendiente: ["en_curso", "cancelada"],
  en_curso: ["culminada", "cancelada"],
  culminada: [],
  cancelada: [],
};







const validar_modalidad_clase = (modalidad, institucion_id, enlace_acceso) => {
  if (modalidad === "presencial" && enlace_acceso) {
    throwError(errors.clase_modalidad_incoherente);
  }

  if (modalidad === "virtual" && (!enlace_acceso || institucion_id)) {
    throwError(errors.clase_modalidad_incoherente);
  }
};

const normalizar_fecha_iso = (fecha) => {
  if (typeof fecha === "string") return fecha.slice(0, 10);
  if (fecha instanceof Date && !Number.isNaN(fecha.getTime())) {
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, "0");
    const dia = String(fecha.getDate()).padStart(2, "0");
    return `${anio}-${mes}-${dia}`;
  }
  return fecha;
};

//---------------------------------Filtros------------------------------------
export const c_filtrar_titulo_clase = async (req, res, next) => {
  try {
    const titulo = typeof req.query.titulo === "string" ? req.query.titulo.trim() : "";
    if (!titulo) {
      throwError(errors.campos_faltantes);
    }
    const rows = await filtro_titulo_clase(titulo);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

//---------------------------------Get---------------------------------------
export const c_get_clases = async (req, res, next) => {
  try {
    const rows = await get_clases();
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_get_clases_por_curso_taller = async (req, res, next) => {
  try {
    const curso_taller_id = req.params.curso_taller_id || req.params.id;
    if (!curso_taller_id) {
      throwError(errors.campos_faltantes);
    }

    const curso_taller = await get_curso_taller_id(curso_taller_id);
    if (!curso_taller) {
      throwError(errors.curso_taller_no_encontrado);
    }
    const rows = await get_clases_por_curso_taller(curso_taller_id);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_get_clases_por_estado = async (req, res, next) => {
  try {
    const estado = (req.params.estado || req.params.estado_id || req.query.estado || "").trim();
    if (!estado) {
      throwError(errors.campos_faltantes);
    }
    if (!ESTADOS_CLASE_VALIDOS.includes(estado)) {
      throwError(errors.datos_invalidos);
    }
    const rows = await get_clases_por_estado(estado);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_get_clase_id = async (req, res, next) => {
  try {
    const id = req.params.id;
    const rows = await get_clase_id(id);
    if (!rows) {
      throwError(errors.clase_no_encontrada);
    }
    delete rows.institucion_id;
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

//-------------------------------FACILITADORES DE CLASE-----------------------------------------
export const c_get_facilitadores_de_clase = async (req, res, next) => {
  try {
    const clase_id = req.params.clase_id || req.params.id;
    if (!clase_id) {
      throwError(errors.campos_faltantes);
    }

    const clase = await get_clase_id(clase_id);
    if (!clase) {
      throwError(errors.clase_no_encontrada);
    }

    const rows = await get_facilitadores_de_clase(clase_id);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_get_facilitador_en_clase = async (req, res, next) => {
  try {
    const clase_id = req.params.clase_id || req.query.clase_id;
    const facilitador_id = req.params.facilitador_id || req.query.facilitador_id;

    if (!clase_id || !facilitador_id) {
      throwError(errors.campos_faltantes);
    }

    const clase = await get_clase_id(clase_id);
    if (!clase) {
      throwError(errors.clase_no_encontrada);
    }

    const rows = await get_facilitador_en_clase(clase_id, facilitador_id);
    if (!rows) {
      throwError(errors.facilitador_no_asignado_a_clase);
    }
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_asignar_facilitador_a_clase = async (req, res, next) => {
  try {
    const clase_id = req.params.clase_id || req.params.id;
    const facilitador_id = req.params.facilitador_id || req.body?.facilitador_id;

    if (!clase_id || !facilitador_id) {
      throwError(errors.campos_faltantes);
    }

    const clase = await get_clase_id(clase_id);
    if (!clase) {
      throwError(errors.clase_no_encontrada);
    }

    if (clase.estado === "cancelada") {
      throwError(errors.clase_cancelada);
    }

    if (clase.estado === "culminada") {
      throwError(errors.clase_no_editable);
    }

    const facilitador = await get_usuario_id(facilitador_id);
    if (!facilitador) {
      throwError(errors.usuario_no_encontrado);
    }

    if (!ROLES_FACILITADOR.includes(facilitador.rol)) {
      throwError(errors.facilitador_rol_invalido);
    }

    if (facilitador.estado !== "activo") {
      throwError(errors.cuenta_inactiva);
    }

    const ya_asignado = await get_facilitador_en_clase(clase_id, facilitador_id);
    if (ya_asignado) {
      throwError(errors.facilitador_ya_asignado_a_clase);
    }

    const row = await asignar_facilitador_a_clase(clase_id, facilitador_id);
    return send_success(res, success_messages.facilitador_asignado_a_clase, row);
  } catch (error) {
    next(error);
  }
};

export const c_quitar_facilitador_a_clase = async (req, res, next) => {
  try {
    const clase_id = req.params.clase_id || req.params.id;
    const facilitador_id = req.params.facilitador_id || req.body?.facilitador_id;

    if (!clase_id || !facilitador_id) {
      throwError(errors.campos_faltantes);
    }

    const clase = await get_clase_id(clase_id);
    if (!clase) {
      throwError(errors.clase_no_encontrada);
    }

    if (clase.estado === "cancelada") {
      throwError(errors.clase_cancelada);
    }

    if (clase.estado === "culminada") {
      throwError(errors.clase_no_editable);
    }

    const ya_asignado = await get_facilitador_en_clase(clase_id, facilitador_id);
    if (!ya_asignado) {
      throwError(errors.facilitador_no_asignado_a_clase);
    }

    await quitar_facilitador_de_clase(clase_id, facilitador_id);
    return send_success(res, success_messages.facilitador_removido_de_clase);
  } catch (error) {
    next(error);
  }
};

//-------------------------------Post-----------------------------------------
export const c_post_clases = async (req, res, next) => {
  try {
    const datos = validar_esquema(clases_schemas, req.body);

    //-------------------------------------------------------------
    const curso_taller = await get_curso_taller_id(datos.curso_taller_id);
    if (!curso_taller) {
      throwError(errors.curso_taller_no_encontrado);
    }

    if (["culminado", "cancelado", "rechazado"].includes(curso_taller.estado)) {
      throwError(errors.curso_taller_inactivo);
    }

    const es_admin =
      req.usuarios?.rol === "superadmin" ||
      req.usuarios?.rol === "administrador";

    if (!es_admin) {
      const asignado_al_curso_taller = await get_facilitador_en_curso_taller(
        datos.curso_taller_id,
        req.usuarios.id
      );
      if (!asignado_al_curso_taller) {
        throwError(errors.acceso_denegado);
      }
    }

    const numero_existe = await get_clase_por_numero(datos.curso_taller_id, datos.numero_clase);
    if (numero_existe) {
      throwError(errors.clase_numero_duplicado);
    }

    const clase_solapada = await get_clase_solapada(
      datos.curso_taller_id,
      datos.fecha,
      datos.hora_inicio,
      datos.hora_fin
    );
    if (clase_solapada) {
      throwError(errors.clase_horario_solapado);
    }

    if (datos.institucion_id) {
      const institucion = await get_institucion_id(datos.institucion_id);
      if (!institucion) {
        throwError(errors.institucion_no_encontrada);
      }
      if (institucion.estado !== "activo") {
        throwError(errors.institucion_inactiva);
      }
    }

    validar_modalidad_clase(
      datos.modalidad,
      datos.institucion_id,
      datos.enlace_acceso
    );
    //--------------------------------------------------------------

    const datos_para_guardar = {
      ...datos,
      estado: "pendiente",
    };

    const row = await post_clase(
      datos_para_guardar,
      es_admin ? null : req.usuarios.id
    );
    return send_success(res, success_messages.clase_creada, row);
  } catch (error) {
    next(error);
  }
};

//--------------------------------Put----------------------------------------
export const c_put_clases = async (req, res, next) => {
  try {
    const id = req.params.id;
    const datos = validar_esquema(clases_put_schemas, req.body);

    //--------------------------------------------------------------
    if (Object.keys(datos).length === 0) {
      throwError(errors.campos_faltantes);
    }

    //--------------------------------------------------------------
    const clase_actual = await get_clase_id(id);
    if (!clase_actual) {
      throwError(errors.clase_no_encontrada);
    }

    const es_admin =
      req.usuarios?.rol === "superadmin" ||
      req.usuarios?.rol === "administrador";

    if (!es_admin) {
      const asignado = await get_facilitador_en_clase(id, req.usuarios.id);
      if (!asignado) {
        throwError(errors.acceso_denegado);
      }
    }

    //--------------------------------------------------------------
    if (clase_actual.estado !== "pendiente") {
      throwError(errors.clase_no_editable);
    }

    //--------------------------------------------------------------
    if (datos.curso_taller_id && datos.curso_taller_id !== clase_actual.curso_taller_id) {
      throwError(errors.clase_curso_taller_inmutable);
    }
    delete datos.curso_taller_id;

    if (Object.keys(datos).length === 0) {
      throwError(errors.campos_faltantes);
    }

    //--------------------------------------------------------------
    if (datos.numero_clase) {
      const numero_existe = await get_clase_por_numero(clase_actual.curso_taller_id, datos.numero_clase, id);
      if (numero_existe) {
        throwError(errors.clase_numero_duplicado);
      }
    }

    if (datos.institucion_id) {
      const institucion = await get_institucion_id(datos.institucion_id);
      if (!institucion) {
        throwError(errors.institucion_no_encontrada);
      }
      if (institucion.estado !== "activo") {
        throwError(errors.institucion_inactiva);
      }
    }

    const modalidad_final = datos.modalidad ?? clase_actual.modalidad;
    const institucion_final =
      datos.institucion_id !== undefined
        ? datos.institucion_id
        : clase_actual.institucion_id;
    const enlace_final =
      datos.enlace_acceso !== undefined
        ? datos.enlace_acceso
        : clase_actual.enlace_acceso;

    validar_modalidad_clase(modalidad_final, institucion_final, enlace_final);

    const fecha_final = datos.fecha ?? normalizar_fecha_iso(clase_actual.fecha);
    const hora_inicio_final = datos.hora_inicio ?? clase_actual.hora_inicio;
    const hora_fin_final = datos.hora_fin ?? clase_actual.hora_fin;
    const inicio_seg = hora_a_segundos(hora_inicio_final);
    const fin_seg = hora_a_segundos(hora_fin_final);

    if (
      inicio_seg < HORA_MIN_CLASE_SEGUNDOS ||
      inicio_seg >= HORA_MAX_CLASE_SEGUNDOS ||
      fin_seg <= HORA_MIN_CLASE_SEGUNDOS ||
      fin_seg > HORA_MAX_CLASE_SEGUNDOS
    ) {
      throwError(errors.clase_horario_fuera_de_rango);
    }

    if (fin_seg <= inicio_seg) {
      throwError(errors.clase_horario_invalido);
    }

    const clase_solapada = await get_clase_solapada(
      clase_actual.curso_taller_id,
      fecha_final,
      hora_inicio_final,
      hora_fin_final,
      id
    );
    if (clase_solapada) {
      throwError(errors.clase_horario_solapado);
    }

    //--------------------------------------------------------------
    const rows = await put_clase(id, datos, {
      curso_taller_id: clase_actual.curso_taller_id,
      fecha: fecha_final,
      hora_inicio: hora_inicio_final,
      hora_fin: hora_fin_final,
    });
    if (!rows) {
      throwError(errors.clase_no_encontrada);
    }
    return send_success(res, success_messages.clase_actualizada, rows);
  } catch (error) {
    next(error);
  }
};

//-------------------------------Cambiar estado-----------------------------------------
export const c_cambiar_estado_clase = async (req, res, next) => {
  try {
    const id = req.params.id;
    const { estado } = validar_esquema(clase_estado_schema, req.body);

    const clase = await get_clase_id(id);
    if (!clase) {
      throwError(errors.clase_no_encontrada);
    }

    const es_admin =
      req.usuarios?.rol === "superadmin" ||
      req.usuarios?.rol === "administrador";

    if (!es_admin) {
      const asignado = await get_facilitador_en_clase(id, req.usuarios.id);
      if (!asignado) {
        throwError(errors.acceso_denegado);
      }
    }

    if (
      clase.estado !== estado &&
      !TRANSICIONES_CLASE[clase.estado]?.includes(estado)
    ) {
      throwError(errors.transicion_estado_invalida);
    }

    const row = await cambiar_estado_clase(id, estado);
    return send_success(res, success_messages.clase_estado_actualizado, row);
  } catch (error) {
    next(error);
  }
};
