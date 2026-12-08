import {
  get_asistencias_por_clase,
  get_asistencias_por_inscripcion,
  get_asistencia_id,
  get_asistencia_por_clase_e_inscripcion,
  post_asistencia,
  put_asistencia,
  filtro_asistencia_por_estado,
} from "../models/asistencias.models.js";

import {
  get_clase_id,
  get_facilitador_en_clase,
  get_facilitador_en_taller,
} from "../models/clases.models.js";
import { get_inscripcion_id } from "../models/inscripciones.models.js";

import asistencia_schemas, {
  asistencia_put_schemas,
} from "../schemas/asistencias.schemas.js";

import { errors, throwError } from "../utils/errors.js";
import { send_success, success_messages } from "../utils/success.js";

const verificar_facilitador_en_clase = async (req, clase_id) => {
  if (req.usuarios?.rol !== "facilitador") return;
  const asignado = await get_facilitador_en_clase(clase_id, req.usuarios.id);
  if (!asignado) {
    throwError(errors.acceso_denegado);
  }
};

//---------------------------------Filtros------------------------------------
export const c_filtrar_asistencia_por_estado = async (req, res, next) => {
  try {
    const { clase_id, asistio } = req.query;
    if (!clase_id || !asistio) {
      throwError(errors.campos_faltantes);
    }

    await verificar_facilitador_en_clase(req, clase_id);

    const rows = await filtro_asistencia_por_estado(clase_id, asistio);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

//---------------------------------Get---------------------------------------
export const c_get_asistencias_por_clase = async (req, res, next) => {
  try {
    const clase_id = req.params.clase_id || req.query.clase_id;
    if (!clase_id) {
      throwError(errors.campos_faltantes);
    }

    const clase = await get_clase_id(clase_id);
    if (!clase) {
      throwError(errors.clase_no_encontrada);
    }

    await verificar_facilitador_en_clase(req, clase_id);

    const rows = await get_asistencias_por_clase(clase_id);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_get_asistencias_por_inscripcion = async (req, res, next) => {
  try {
    const inscripcion_id = req.params.inscripcion_id || req.query.inscripcion_id;
    if (!inscripcion_id) {
      throwError(errors.campos_faltantes);
    }

    const inscripcion = await get_inscripcion_id(inscripcion_id);
    if (!inscripcion) {
      throwError(errors.inscripcion_no_encontrada);
    }

    const es_admin =
      req.usuarios?.rol === "superadmin" ||
      req.usuarios?.rol === "administrador";
    const es_facilitador = req.usuarios?.rol === "facilitador";
    const es_propio =
      inscripcion.usuario_id === req.usuarios?.id ||
      inscripcion.inscrito_por === req.usuarios?.id ||
      inscripcion.representante_id === req.usuarios?.id;

    let es_facilitador_asignado = false;
    if (es_facilitador && !es_propio) {
      es_facilitador_asignado = Boolean(
        await get_facilitador_en_taller(inscripcion.taller_id, req.usuarios.id)
      );
    }

    if (!es_admin && !es_propio && !es_facilitador_asignado) {
      throwError(errors.acceso_denegado);
    }

    const rows = await get_asistencias_por_inscripcion(inscripcion_id);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_get_asistencia_id = async (req, res, next) => {
  try {
    const id = req.params.id;
    const es_admin =
      req.usuarios?.rol === "superadmin" ||
      req.usuarios?.rol === "administrador";
    const es_facilitador = req.usuarios?.rol === "facilitador";

    const row = await get_asistencia_id(id);
    if (!row) {
      throwError(errors.asistencia_no_encontrada);
    }

    const es_propio =
      row.usuario_id === req.usuarios?.id ||
      row.inscrito_por === req.usuarios?.id ||
      row.representante_id === req.usuarios?.id;

    let es_facilitador_asignado = false;
    if (es_facilitador && !es_propio) {
      es_facilitador_asignado = Boolean(
        await get_facilitador_en_clase(row.clase_id, req.usuarios.id)
      );
    }

    if (!es_admin && !es_propio && !es_facilitador_asignado) {
      throwError(errors.acceso_denegado);
    }

    delete row.clase_id;
    delete row.usuario_id;
    delete row.inscrito_por;
    delete row.representante_id;
    res.json(row);
  } catch (error) {
    next(error);
  }
};

export const c_get_asistencia_por_clase_e_inscripcion = async (req, res, next) => {
  try {
    const clase_id = req.params.clase_id || req.query.clase_id;
    const inscripcion_id = req.params.inscripcion_id || req.query.inscripcion_id;

    if (!clase_id || !inscripcion_id) {
      throwError(errors.campos_faltantes);
    }

    await verificar_facilitador_en_clase(req, clase_id);

    const row = await get_asistencia_por_clase_e_inscripcion(clase_id, inscripcion_id);
    if (!row) {
      throwError(errors.asistencia_no_encontrada);
    }
    res.json(row);
  } catch (error) {
    next(error);
  }
};

//-------------------------------Post-----------------------------------------
export const c_post_asistencia = async (req, res, next) => {
  try {
    const data = req.body;

    const parseA = asistencia_schemas.safeParse(data);
    if (!parseA.success) {
      return res.status(400).json({
        error: parseA.error.issues[0]?.message || "Datos inválidos",
        errors: parseA.error.issues,
      });
    }

    //-------------------------------------------------------------
    const clase = await get_clase_id(parseA.data.clase_id);
    if (!clase) {
      throwError(errors.clase_no_encontrada);
    }

    await verificar_facilitador_en_clase(req, parseA.data.clase_id);

    const inscripcion = await get_inscripcion_id(parseA.data.inscripcion_id);
    if (!inscripcion) {
      throwError(errors.inscripcion_no_encontrada);
    }

    if (clase.taller_id !== inscripcion.taller_id) {
      throwError(errors.datos_invalidos);
    }

    if (clase.estado === "cancelada") {
      throwError(errors.clase_cancelada);
    }

    if (inscripcion.estado !== "confirmado") {
      throwError(errors.inscripcion_no_confirmada);
    }

    const asistencia_existe = await get_asistencia_por_clase_e_inscripcion(
      parseA.data.clase_id,
      parseA.data.inscripcion_id
    );
    if (asistencia_existe) {
      throwError(errors.asistencia_duplicada);
    }
    //--------------------------------------------------------------

    const datos_para_guardar = {
      ...parseA.data,
      registrado_por: req.usuarios.id,
    };

    const row = await post_asistencia(datos_para_guardar);
    return send_success(res, success_messages.asistencia_registrada, row);
  } catch (error) {
    next(error);
  }
};

//--------------------------------Put----------------------------------------
export const c_put_asistencia = async (req, res, next) => {
  try {
    const id = req.params.id;
    const data = { ...req.body };

    const parseA = asistencia_put_schemas.safeParse(data);
    if (!parseA.success) {
      return res.status(400).json({
        error: parseA.error.issues[0]?.message || "Datos inválidos",
        errors: parseA.error.issues,
      });
    }

    //--------------------------------------------------------------
    if (Object.keys(parseA.data).length === 0 || !parseA.data.asistio) {
      throwError(errors.campos_faltantes);
    }

    //--------------------------------------------------------------
    const asistencia_actual = await get_asistencia_id(id);
    if (!asistencia_actual) {
      throwError(errors.asistencia_no_encontrada);
    }

    await verificar_facilitador_en_clase(req, asistencia_actual.clase_id);

    if (asistencia_actual.clase_estado === "cancelada") {
      throwError(errors.clase_cancelada);
    }

    if (asistencia_actual.inscripcion_estado !== "confirmado") {
      throwError(errors.inscripcion_no_confirmada);
    }

    //--------------------------------------------------------------
    const row = await put_asistencia(id, parseA.data.asistio);
    if (!row) {
      throwError(errors.asistencia_no_encontrada);
    }
    return send_success(res, success_messages.asistencia_corregida, row);
  } catch (error) {
    next(error);
  }
};
