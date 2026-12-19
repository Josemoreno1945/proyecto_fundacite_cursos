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
  institucion_estado_schema,
} from "../schemas/instituciones.schemas.js";

import { errors, throwError, validar_esquema } from "../utils/errors.js";
import { send_success, success_messages } from "../utils/success.js";

const TIPOS_INSTITUCION_VALIDOS = ["escuela", "liceo", "universidad", "sede_propia", "otro"];

const validar_estado_filtro = (estado) => {
  if (!estado) return null;
  const estados_validos = ["activo", "inactivo"];
  if (!estados_validos.includes(estado)) {
    throwError(errors.datos_invalidos);
  }
  return estado;
};

//---------------------------------Filtros------------------------------------
export const c_filtrar_nombre_institucion = async (req, res, next) => {
  try {
    const nombre = typeof req.query.nombre === "string" ? req.query.nombre.trim() : "";
    if (!nombre) {
      throwError(errors.campos_faltantes);
    }
    const es_admin =
      req.usuarios?.rol === "superadmin" ||
      req.usuarios?.rol === "administrador";
    const estado_filtro = es_admin ? validar_estado_filtro(req.query.estado) : "activo";
    const rows = await filtro_nombre_institucion(nombre, estado_filtro);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_filtrar_tipo_institucion = async (req, res, next) => {
  try {
    const tipo = typeof req.query.tipo === "string" ? req.query.tipo.trim() : "";
    if (!tipo) {
      throwError(errors.campos_faltantes);
    }
    if (!TIPOS_INSTITUCION_VALIDOS.includes(tipo)) {
      throwError(errors.datos_invalidos);
    }
    const es_admin =
      req.usuarios?.rol === "superadmin" ||
      req.usuarios?.rol === "administrador";
    const estado_filtro = es_admin ? validar_estado_filtro(req.query.estado) : "activo";
    const rows = await filtro_tipo_institucion(tipo, estado_filtro);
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
    const datos = validar_esquema(institucion_schemas, req.body);

    //-------------------------------------------------------------
    const parroquia = await get_parroquia_id(datos.parroquia_id);
    if (!parroquia) {
      throwError(errors.parroquia_no_encontrada);
    }

    const institucion_existe = await get_institucion_por_nombre(datos.nombre);
    if (institucion_existe) {
      throwError(errors.institucion_duplicada);
    }
    //--------------------------------------------------------------

    const row = await post_institucion(datos);
    return send_success(res, success_messages.institucion_creada, row);
  } catch (error) {
    next(error);
  }
};

//--------------------------------Put----------------------------------------
export const c_put_institucion = async (req, res, next) => {
  try {
    const id = req.params.id;
    const datos = validar_esquema(institucion_put_schemas, req.body);

    //--------------------------------------------------------------
    if (Object.keys(datos).length === 0) {
      throwError(errors.campos_faltantes);
    }

    //--------------------------------------------------------------
    const institucion_actual = await get_institucion_id(id);
    if (!institucion_actual) {
      throwError(errors.institucion_no_encontrada);
    }

    //--------------------------------------------------------------
    if (datos.parroquia_id) {
      const parroquia = await get_parroquia_id(datos.parroquia_id);
      if (!parroquia) {
        throwError(errors.parroquia_no_encontrada);
      }
    }

    //--------------------------------------------------------------
    if (datos.nombre) {
      const institucion_existe = await get_institucion_por_nombre(datos.nombre, id);
      if (institucion_existe) {
        throwError(errors.institucion_duplicada);
      }
    }

    //--------------------------------------------------------------
    const rows = await put_institucion(id, datos);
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
    const { estado } = validar_esquema(institucion_estado_schema, req.body);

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

