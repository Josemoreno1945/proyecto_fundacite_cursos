import {
  get_profesiones,
  get_profesion_id,
  get_profesion_por_nombre,
  post_profesion,
  put_profesion,
  filtro_nombre_profesion,
} from "../models/profesiones.models.js";

import profesion_schemas, {
  profesion_put_schemas,
} from "../schemas/profesiones.schemas.js";
import { errors, throwError, validar_esquema } from "../utils/errors.js";
import { send_success, success_messages } from "../utils/success.js";

//---------------------------------Filtro------------------------------------
export const c_filtrar_nombre_profesion = async (req, res, next) => {
  try {
    const nombre = typeof req.query.nombre === "string" ? req.query.nombre.trim() : "";
    if (!nombre) {
      throwError(errors.campos_faltantes);
    }
    const rows = await filtro_nombre_profesion(nombre);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

//---------------------------------Get---------------------------------------
export const c_get_profesiones = async (req, res, next) => {
  try {
    const rows = await get_profesiones();
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_get_profesion_id = async (req, res, next) => {
  try {
    const id = req.params.id;
    const rows = await get_profesion_id(id);
    if (!rows) {
      throwError(errors.profesion_no_encontrada);
    }
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

//-------------------------------Post-----------------------------------------
export const c_post_profesion = async (req, res, next) => {
  try {
    const datos = validar_esquema(profesion_schemas, req.body);

    //-------------------------------------------------------------
    const profesion_existe = await get_profesion_por_nombre(datos.nombre);
    if (profesion_existe) {
      throwError(errors.profesion_duplicada);
    }
    //--------------------------------------------------------------

    const row = await post_profesion(datos);
    return send_success(res, success_messages.profesion_creada, row);
  } catch (error) {
    next(error);
  }
};

//--------------------------------Put----------------------------------------
export const c_put_profesion = async (req, res, next) => {
  try {
    const id = req.params.id;
    const datos = validar_esquema(profesion_put_schemas, req.body);

    //--------------------------------------------------------------
    if (Object.keys(datos).length === 0) {
      throwError(errors.campos_faltantes);
    }

    //--------------------------------------------------------------
    if (datos.nombre) {
      const profesion_existe = await get_profesion_por_nombre(datos.nombre, id);
      if (profesion_existe) {
        throwError(errors.profesion_duplicada);
      }
    }

    //--------------------------------------------------------------
    const rows = await put_profesion(id, datos);
    if (!rows) {
      throwError(errors.profesion_no_encontrada);
    }
    return send_success(res, success_messages.profesion_actualizada, rows);
  } catch (error) {
    next(error);
  }
};

