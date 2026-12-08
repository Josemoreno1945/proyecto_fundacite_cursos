import {
  get_instituciones,
  get_instituciones_activas,
  get_instituciones_inactivas,
  get_institucion_id,
  get_institucion_por_nombre,
  post_institucion,
  put_institucion,
  cambiar_estado_institucion,
  filtro_nombre_institucion,
  filtro_tipo_institucion,
} from "../models/instituciones.models.js";

import { get_parroquia_id } from "../models/parroquias.models.js";

import institucion_schemas, {
  institucion_put_schemas,
} from "../schemas/instituciones.schemas.js";

import { errors, throwError } from "../utils/errors.js";
import { send_success, success_messages } from "../utils/success.js";

//---------------------------------Filtros------------------------------------
export const c_filtrar_nombre_institucion = async (req, res, next) => {
  try {
    const { nombre } = req.query;
    if (!nombre) {
      throwError(errors.campos_faltantes);
    }
    const es_admin =
      req.usuarios?.rol === "superadmin" ||
      req.usuarios?.rol === "administrador";
    const rows = await filtro_nombre_institucion(nombre, !es_admin);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_filtrar_tipo_institucion = async (req, res, next) => {
  try {
    const { tipo } = req.query;
    if (!tipo) {
      throwError(errors.campos_faltantes);
    }
    const es_admin =
      req.usuarios?.rol === "superadmin" ||
      req.usuarios?.rol === "administrador";
    const rows = await filtro_tipo_institucion(tipo, !es_admin);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

//---------------------------------Get---------------------------------------
export const c_get_instituciones = async (req, res, next) => {
  try {
    const rows = await get_instituciones();
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_get_instituciones_activas = async (req, res, next) => {
  try {
    const rows = await get_instituciones_activas();
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_get_instituciones_inactivas = async (req, res, next) => {
  try {
    const rows = await get_instituciones_inactivas();
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_get_institucion_id = async (req, res, next) => {
  try {
    const id = req.params.id;
    const es_admin =
      req.usuarios?.rol === "superadmin" ||
      req.usuarios?.rol === "administrador";
    const rows = await get_institucion_id(id);
    if (!rows || (!es_admin && rows.estado !== "activo")) {
      throwError(errors.institucion_no_encontrada);
    }
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

//-------------------------------Post-----------------------------------------
export const c_post_institucion = async (req, res, next) => {
  try {
    const data = req.body;

    const parseI = institucion_schemas.safeParse(data);
    if (!parseI.success) {
      return res.status(400).json({
        error: parseI.error.issues[0]?.message || "Datos inválidos",
        errors: parseI.error.issues,
      });
    }

    //-------------------------------------------------------------
    const parroquia = await get_parroquia_id(parseI.data.parroquia_id);
    if (!parroquia) {
      throwError(errors.parroquia_no_encontrada);
    }

    const institucion_existe = await get_institucion_por_nombre(parseI.data.nombre);
    if (institucion_existe) {
      throwError(errors.institucion_duplicada);
    }
    //--------------------------------------------------------------

    const row = await post_institucion(parseI.data);
    return send_success(res, success_messages.institucion_creada, row);
  } catch (error) {
    next(error);
  }
};

//--------------------------------Put----------------------------------------
export const c_put_institucion = async (req, res, next) => {
  try {
    const id = req.params.id;
    const data = { ...req.body };

    const parseI = institucion_put_schemas.safeParse(data);
    if (!parseI.success) {
      return res.status(400).json({
        error: parseI.error.issues[0]?.message || "Datos inválidos",
        errors: parseI.error.issues,
      });
    }

    //--------------------------------------------------------------
    if (Object.keys(parseI.data).length === 0) {
      throwError(errors.campos_faltantes);
    }

    //--------------------------------------------------------------
    const institucion_actual = await get_institucion_id(id);
    if (!institucion_actual) {
      throwError(errors.institucion_no_encontrada);
    }

    //--------------------------------------------------------------
    if (parseI.data.parroquia_id) {
      const parroquia = await get_parroquia_id(parseI.data.parroquia_id);
      if (!parroquia) {
        throwError(errors.parroquia_no_encontrada);
      }
    }

    //--------------------------------------------------------------
    if (parseI.data.nombre) {
      const institucion_existe = await get_institucion_por_nombre(parseI.data.nombre, id);
      if (institucion_existe) {
        throwError(errors.institucion_duplicada);
      }
    }

    //--------------------------------------------------------------
    const rows = await put_institucion(id, parseI.data);
    if (!rows) {
      throwError(errors.institucion_no_encontrada);
    }
    return send_success(res, success_messages.institucion_actualizada, rows);
  } catch (error) {
    next(error);
  }
};

//-------------------------------Cambiar estado (activo / inactivo)-----------------------------------------
export const c_cambiar_estado_institucion = async (req, res, next) => {
  try {
    const id = req.params.id;
    const { estado } = req.body || {};

    if (!estado) {
      throwError(errors.campos_faltantes);
    }

    const estados_validos = ["activo", "inactivo"];
    if (!estados_validos.includes(estado)) {
      throwError(errors.datos_invalidos);
    }

    const institucion = await get_institucion_id(id);
    if (!institucion) {
      throwError(errors.institucion_no_encontrada);
    }

    const row = await cambiar_estado_institucion(id, estado);
    return send_success(res, success_messages.institucion_estado_actualizado, row);
  } catch (error) {
    next(error);
  }
};

