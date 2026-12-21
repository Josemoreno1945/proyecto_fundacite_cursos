import {
  get_estados,
  get_estado_id,
  get_estado_por_nombre,
  post_estado,
  put_estado,
  filtro_nombre_estado,
} from "../models/estados.models.js";

import estado_schemas, { estado_put_schemas } from "../schemas/estados.schemas.js";
import { errors, throwError, validar_esquema } from "../utils/errors.js";
import { send_success, success_messages } from "../utils/success.js";

//---------------------------------Filtro------------------------------------
export const c_filtrar_nombre_estado = async (req, res, next) => {
  try {
    const nombre = typeof req.query.nombre === "string" ? req.query.nombre.trim() : "";
    if (!nombre) {
      throwError(errors.campos_faltantes);
    }
    const rows = await filtro_nombre_estado(nombre);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

//---------------------------------Get---------------------------------------
export const c_get_estados = async (req, res, next) => {
  try {
    const rows = await get_estados();
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_get_estado_id = async (req, res, next) => {
  try {
    const id = req.params.id;
    const rows = await get_estado_id(id);
    if (!rows) {
      throwError(errors.estado_no_encontrado);
    }
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

//-------------------------------Post-----------------------------------------
export const c_post_estado = async (req, res, next) => {
  try {
    const datos = validar_esquema(estado_schemas, req.body);
    //-------------------------------------------------------------
    const estado_existe = await get_estado_por_nombre(datos.nombre);
    if (estado_existe) {
      throwError(errors.estado_duplicado);
    }
    //--------------------------------------------------------------

    const row = await post_estado(datos);
    return send_success(res, success_messages.estado_creado, row);
  } catch (error) {
    next(error);
  }
};

//--------------------------------Put----------------------------------------
export const c_put_estado = async (req, res, next) => {
  try {
    const id = req.params.id;
    const datos = validar_esquema(estado_put_schemas, req.body);

    //--------------------------------------------------------------
    if (Object.keys(datos).length === 0) {
      throwError(errors.campos_faltantes);
    }

    //--------------------------------------------------------------
    const estado_actual = await get_estado_id(id);
    if (!estado_actual) {
      throwError(errors.estado_no_encontrado);
    }

    //--------------------------------------------------------------
    if (datos.nombre) {
      const estado_existe = await get_estado_por_nombre(datos.nombre, id);
      if (estado_existe) {
        throwError(errors.estado_duplicado);
      }
    }

    //--------------------------------------------------------------
    const rows = await put_estado(id, datos);
    if (!rows) {
      throwError(errors.estado_no_encontrado);
    }
    return send_success(res, success_messages.estado_actualizado, rows);
  } catch (error) {
    next(error);
  }
};

