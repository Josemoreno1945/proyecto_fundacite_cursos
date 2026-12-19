import {
  get_auditoria,
  get_auditoria_id,
  get_auditoria_por_usuario,
  post_auditoria,
  filtro_auditoria_por_modulo,
  filtro_auditoria_por_tabla,
} from "../models/auditoria.models.js";

import { get_usuario_id } from "../models/usuarios.models.js";

import auditoria_schemas from "../schemas/auditoria.schemas.js";
import { errors, throwError, validar_esquema } from "../utils/errors.js";
import { send_success, success_messages } from "../utils/success.js";

//---------------------------------Filtros------------------------------------
export const c_filtrar_auditoria_por_modulo = async (req, res, next) => {
  try {
    const modulo = typeof req.query.modulo === "string" ? req.query.modulo.trim() : "";
    if (!modulo) {
      throwError(errors.campos_faltantes);
    }
    const rows = await filtro_auditoria_por_modulo(modulo);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_filtrar_auditoria_por_tabla = async (req, res, next) => {
  try {
    const tabla = typeof req.query.tabla === "string" ? req.query.tabla.trim() : "";
    if (!tabla) {
      throwError(errors.campos_faltantes);
    }
    const rows = await filtro_auditoria_por_tabla(tabla);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

//---------------------------------Get---------------------------------------
export const c_get_auditoria = async (req, res, next) => {
  try {
    const rows = await get_auditoria();
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_get_auditoria_id = async (req, res, next) => {
  try {
    const id = req.params.id;
    const row = await get_auditoria_id(id);
    if (!row) {
      throwError(errors.auditoria_no_encontrada);
    }
    res.json(row);
  } catch (error) {
    next(error);
  }
};

export const c_get_auditoria_por_usuario = async (req, res, next) => {
  try {
    const usuario_id = req.params.usuario_id || req.params.id;
    if (!usuario_id) {
      throwError(errors.campos_faltantes);
    }

    const usuario = await get_usuario_id(usuario_id);
    if (!usuario) {
      throwError(errors.usuario_no_encontrado);
    }

    const rows = await get_auditoria_por_usuario(usuario_id);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

//-------------------------------Post-----------------------------------------
export const c_post_auditoria = async (req, res, next) => {
  try {
    const datos = validar_esquema(auditoria_schemas, req.body);

    if (datos.usuario_id) {
      const usuario = await get_usuario_id(datos.usuario_id);
      if (!usuario) {
        throwError(errors.usuario_no_encontrado);
      }
    }

    const datos_para_guardar = {
      ...datos,
      usuario_id: datos.usuario_id || req.usuarios?.id || null,
      ip: datos.ip || req.ip || req.connection?.remoteAddress || null,
      agente_usuario: datos.agente_usuario || req.headers["user-agent"] || null,
    };

    const row = await post_auditoria(datos_para_guardar);
    return send_success(res, success_messages.auditoria_creada, row);
  } catch (error) {
    next(error);
  }
};
