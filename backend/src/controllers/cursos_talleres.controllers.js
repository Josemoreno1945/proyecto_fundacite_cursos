import {
  get_cursos_talleres,
  get_cursos_talleres_por_estado,
  get_curso_taller_id,
  get_curso_taller_por_nombre,
  post_curso_taller,
  put_curso_taller,
  cambiar_estado_curso_taller,
  filtro_nombre_curso_taller,
  filtro_area_curso_taller,
  filtro_dirigido_a_curso_taller,
} from "../models/cursos_talleres.models.js";

import curso_taller_schemas, { curso_taller_editar_schemas } from "../schemas/cursos_talleres.schemas.js";
import { errors, throwError } from "../utils/errors.js";
import { send_success, success_messages } from "../utils/success.js";

const TRANSICIONES_CURSO_TALLER = {
  borrador: ["activo", "inactivo", "cancelado"],
  activo: ["inactivo", "en_curso", "cancelado"],
  inactivo: ["borrador", "activo", "cancelado"],
  en_curso: ["culminado", "cancelado"],
  culminado: [],
  cancelado: [],
};

//---------------------------------Filtros------------------------------------
export const c_filtrar_nombre_curso_taller = async (req, res, next) => {
  try {
    const { nombre } = req.query;
    if (!nombre) {
      throwError(errors.campos_faltantes);
    }
    const rows = await filtro_nombre_curso_taller(nombre);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_filtrar_area_curso_taller = async (req, res, next) => {
  try {
    const { area } = req.query;
    if (!area) {
      throwError(errors.campos_faltantes);
    }
    const rows = await filtro_area_curso_taller(area);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_filtrar_dirigido_a = async (req, res, next) => {
  try {
    const { dirigido_a } = req.query;
    if (!dirigido_a) {
      throwError(errors.campos_faltantes);
    }
    const rows = await filtro_dirigido_a_curso_taller(dirigido_a);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

//---------------------------------Get---------------------------------------
export const c_get_cursos_talleres = async (req, res, next) => {
  try {
    const rows = await get_cursos_talleres();
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_get_cursos_talleres_por_estado = async (req, res, next) => {
  try {
    const estado = req.params.estado || req.query.estado;
    if (!estado) {
      throwError(errors.campos_faltantes);
    }
    const rows = await get_cursos_talleres_por_estado(estado);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_get_curso_taller_id = async (req, res, next) => {
  try {
    const id = req.params.id;
    const rows = await get_curso_taller_id(id);
    if (!rows) {
      throwError(errors.curso_taller_no_encontrado);
    }
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

//-------------------------------Post-----------------------------------------
export const c_post_curso_taller = async (req, res, next) => {
  try {
    const data = req.body;

    const parseT = curso_taller_schemas.safeParse(data);
    if (!parseT.success) {
      return res.status(400).json({
        error: parseT.error.issues[0]?.message || "Datos inválidos",
        errors: parseT.error.issues,
      });
    }

    //-------------------------------------------------------------
    const curso_taller_existe = await get_curso_taller_por_nombre(parseT.data.nombre);
    if (curso_taller_existe) {
      throwError(errors.curso_taller_duplicado);
    }
    //--------------------------------------------------------------

    const datos_para_guardar = {
      ...parseT.data,
      estado: "borrador",
      creado_por: req.usuarios.id,
    };

    const row = await post_curso_taller(datos_para_guardar);
    return send_success(res, success_messages.curso_taller_creado, row);
  } catch (error) {
    next(error);
  }
};

//--------------------------------put----------------------------------------
export const c_editar_curso_taller = async (req, res, next) => {
  try {
    const id = req.params.id;
    const data = { ...req.body };

    const parseT = curso_taller_editar_schemas.safeParse(data);
    if (!parseT.success) {
      return res.status(400).json({
        error: parseT.error.issues[0]?.message || "Datos inválidos",
        errors: parseT.error.issues,
      });
    }

    //--------------------------------------------------------------
    if (Object.keys(parseT.data).length === 0) {
      throwError(errors.campos_faltantes);
    }

    //--------------------------------------------------------------
    const curso_taller_actual = await get_curso_taller_id(id);
    if (!curso_taller_actual) {
      throwError(errors.curso_taller_no_encontrado);
    }

    //--------------------------------------------------------------
    if (!["borrador", "inactivo"].includes(curso_taller_actual.estado)) {
      throwError(errors.curso_taller_no_editable);
    }

    //--------------------------------------------------------------
    if (parseT.data.nombre) {
      const curso_taller_existe = await get_curso_taller_por_nombre(parseT.data.nombre, id);
      if (curso_taller_existe) {
        throwError(errors.curso_taller_duplicado);
      }
    }

    //--------------------------------------------------------------
    const rows = await put_curso_taller(id, parseT.data);
    if (!rows) {
      throwError(errors.curso_taller_no_encontrado);
    }
    return send_success(res, success_messages.curso_taller_actualizado, rows);
  } catch (error) {
    next(error);
  }
};

//-------------------------------Cambiar estado-----------------------------------------
export const c_cambiar_estado_curso_taller = async (req, res, next) => {
  try {
    const id = req.params.id;
    const { estado } = req.body || {};

    if (!estado) {
      throwError(errors.campos_faltantes);
    }

    const estados_validos = ["borrador", "activo", "inactivo", "en_curso", "culminado", "cancelado"];
    if (!estados_validos.includes(estado)) {
      throwError(errors.datos_invalidos);
    }

    const curso_taller = await get_curso_taller_id(id);
    if (!curso_taller) {
      throwError(errors.curso_taller_no_encontrado);
    }

    if (
      curso_taller.estado !== estado &&
      !TRANSICIONES_CURSO_TALLER[curso_taller.estado]?.includes(estado)
    ) {
      throwError(errors.transicion_estado_invalida);
    }

    const row = await cambiar_estado_curso_taller(id, estado);
    return send_success(res, success_messages.curso_taller_estado_actualizado, row);
  } catch (error) {
    next(error);
  }
};
