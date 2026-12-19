import {
  get_municipios,
  get_municipios_por_estado,
  get_municipio_id,
  get_municipio_por_nombre,
  post_municipio,
  put_municipio,
  filtro_nombre_municipio,
} from "../models/municipios.models.js";

import { get_estado_id } from "../models/estados.models.js";

import municipio_schemas, {
  municipio_put_schemas,
} from "../schemas/municipios.schemas.js";
import { errors, throwError, validar_esquema } from "../utils/errors.js";
import { send_success, success_messages } from "../utils/success.js";

//---------------------------------Filtro------------------------------------
export const c_filtrar_nombre_municipio = async (req, res, next) => {
  try {
    const nombre = typeof req.query.nombre === "string" ? req.query.nombre.trim() : "";
    if (!nombre) {
      throwError(errors.campos_faltantes);
    }
    const rows = await filtro_nombre_municipio(nombre);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

//---------------------------------Get---------------------------------------
export const c_get_municipios = async (req, res, next) => {
  try {
    const rows = await get_municipios();
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_get_municipios_por_estado = async (req, res, next) => {
  try {
    const estado_id = req.params.estado_id || req.params.id;
    const estado = await get_estado_id(estado_id);
    if (!estado) {
      throwError(errors.estado_no_encontrado);
    }
    const rows = await get_municipios_por_estado(estado_id);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_get_municipio_id = async (req, res, next) => {
  try {
    const id = req.params.id;
    const rows = await get_municipio_id(id);
    if (!rows) {
      throwError(errors.municipio_no_encontrado);
    }
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

//-------------------------------Post-----------------------------------------
export const c_post_municipio = async (req, res, next) => {
  try {
    const datos = validar_esquema(municipio_schemas, req.body);

    //-------------------------------------------------------------
    const estado = await get_estado_id(datos.estado_id);
    if (!estado) {
      throwError(errors.estado_no_encontrado);
    }

    const municipio_existe = await get_municipio_por_nombre(datos.nombre, datos.estado_id);
    if (municipio_existe) {
      throwError(errors.municipio_duplicado);
    }
    //--------------------------------------------------------------

    const row = await post_municipio(datos);
    return send_success(res, success_messages.municipio_creado, row);
  } catch (error) {
    next(error);
  }
};

//--------------------------------Put----------------------------------------
export const c_put_municipio = async (req, res, next) => {
  try {
    const id = req.params.id;
    const datos = validar_esquema(municipio_put_schemas, req.body);

    //--------------------------------------------------------------
    if (Object.keys(datos).length === 0) {
      throwError(errors.campos_faltantes);
    }

    //--------------------------------------------------------------
    const municipio_actual = await get_municipio_id(id);
    if (!municipio_actual) {
      throwError(errors.municipio_no_encontrado);
    }

    //--------------------------------------------------------------
    if (datos.estado_id) {
      const estado = await get_estado_id(datos.estado_id);
      if (!estado) {
        throwError(errors.estado_no_encontrado);
      }
    }

    //--------------------------------------------------------------
    if (datos.nombre || datos.estado_id) {
      const estado_id_a_usar = datos.estado_id ?? municipio_actual.estado_id;
      const nombre_a_usar = datos.nombre ?? municipio_actual.nombre;
      const municipio_existe = await get_municipio_por_nombre(nombre_a_usar, estado_id_a_usar, id);
      if (municipio_existe) {
        throwError(errors.municipio_duplicado);
      }
    }

    //--------------------------------------------------------------
    const rows = await put_municipio(id, datos);
    if (!rows) {
      throwError(errors.municipio_no_encontrado);
    }
    return send_success(res, success_messages.municipio_actualizado, rows);
  } catch (error) {
    next(error);
  }
};

