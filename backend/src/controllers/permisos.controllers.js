import {
  get_permisos,
  get_permiso_id,
  get_permiso_por_nombre,
  post_permiso,
  filtro_nombre_permiso,
} from "../models/permisos.models.js";

import permiso_schemas from "../schemas/permisos.schemas.js";
import { errors, throwError, validar_esquema } from "../utils/errors.js";
import { send_success, success_messages } from "../utils/success.js";

//---------------------------------Filtro-------------------------------------
export const c_filtrar_nombre_permiso = async (req, res, next) => {
  try {
    const nombre = typeof req.query.nombre === "string" ? req.query.nombre.trim() : "";
    if (!nombre) {
      throwError(errors.campos_faltantes);
    }
    const rows = await filtro_nombre_permiso(nombre);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

//---------------------------------Get---------------------------------------
export const c_get_permisos = async (req, res, next) => {
  try {
    const rows = await get_permisos();
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_get_permiso_id = async (req, res, next) => {
  try {
    const id = req.params.id;
    const rows = await get_permiso_id(id);
    if (!rows) {
      throwError(errors.permiso_no_encontrado);
    }
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

//-------------------------------Post-----------------------------------------
export const c_post_permiso = async (req, res, next) => {
  try {
    const datos = validar_esquema(permiso_schemas, req.body);

    //-------------------------------------------------------------
    const permiso_existe = await get_permiso_por_nombre(datos.nombre);
    if (permiso_existe) {
      throwError(errors.permiso_duplicado);
    }
    //--------------------------------------------------------------

    const row = await post_permiso(datos);
    return send_success(res, success_messages.permiso_creado, row);
  } catch (error) {
    next(error);
  }
};
