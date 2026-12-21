import {
  get_menores,
  get_menores_activos,
  get_menores_inactivos,
  get_menores_por_representante,
  get_menor_id,
  get_menor_por_cedula,
  post_menor,
  put_menor,
  cambiar_estado_menor,
  filtro_nombre_menor,
  filtro_cedula_menor,
} from "../models/menores.models.js";

import { get_usuario_id } from "../models/usuarios.models.js";
import { get_institucion_id } from "../models/instituciones.models.js";
import { get_facilitador_tiene_menor } from "../models/clases.models.js";

import menor_schemas, {
  menor_put_schemas,
  menor_estado_schema,
} from "../schemas/menores.schemas.js";

import { errors, throwError, validar_esquema } from "../utils/errors.js";
import { send_success, success_messages } from "../utils/success.js";

const ROLES_REPRESENTANTE = [
  "superadmin",
  "administrador",
  "representante",
  "representante_institucional",
];

const validar_estado_filtro = (estado) => {
  if (!estado) return null;
  const estados_validos = ["activo", "inactivo"];
  if (!estados_validos.includes(estado)) {
    throwError(errors.datos_invalidos);
  }
  return estado;
};

//---------------------------------Filtro------------------------------------
export const c_filtrar_nombre_menor = async (req, res, next) => {
  try {
    const nombre = typeof req.query.nombre === "string" ? req.query.nombre.trim() : "";
    if (!nombre) {
      throwError(errors.campos_faltantes);
    }
    const estado_validado = validar_estado_filtro(req.query.estado);
    const rows = await filtro_nombre_menor(nombre, estado_validado);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_filtrar_cedula_menor = async (req, res, next) => {
  try {
    const cedula = typeof req.query.cedula === "string" ? req.query.cedula.trim() : "";
    if (!cedula) {
      throwError(errors.campos_faltantes);
    }
    const estado_validado = validar_estado_filtro(req.query.estado);
    const rows = await filtro_cedula_menor(cedula, estado_validado);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

//---------------------------------Get---------------------------------------
export const c_get_menores = async (req, res, next) => {
  try {
    const rows = await get_menores();
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_get_menores_activos = async (req, res, next) => {
  try {
    const rows = await get_menores_activos();
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_get_menores_inactivos = async (req, res, next) => {
  try {
    const rows = await get_menores_inactivos();
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_get_menores_por_representante = async (req, res, next) => {
  try {
    const id = req.params.representante_id || req.params.id;
    const representante = await get_usuario_id(id);

    if (!representante) {
      throwError(errors.usuario_no_encontrado);
    }

    const estado_validado = validar_estado_filtro(req.query.estado);
    const rows = await get_menores_por_representante(id, estado_validado);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_get_menores_propios = async (req, res, next) => {
  try {
    const id = req.usuarios.id;
    const rows = await get_menores_por_representante(id);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_get_menor_id = async (req, res, next) => {
  try {
    const id = req.params.id;
    const rows = await get_menor_id(id);
    if (!rows) {
      throwError(errors.menor_no_encontrado);
    }

    const es_admin =
      req.usuarios?.rol === "superadmin" ||
      req.usuarios?.rol === "administrador";
    const es_facilitador = req.usuarios?.rol === "facilitador";
    const es_representante = rows.representante_id === req.usuarios?.id;

    let es_facilitador_asignado = false;
    if (es_facilitador && !es_representante) {
      es_facilitador_asignado = Boolean(
        await get_facilitador_tiene_menor(id, req.usuarios.id)
      );
    }

    if (!es_admin && !es_representante && !es_facilitador_asignado) {
      throwError(errors.acceso_denegado);
    }

    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_get_menor_por_cedula = async (req, res, next) => {
  try {
    const cedula = req.params.cedula;
    const rows = await get_menor_por_cedula(cedula);
    if (!rows) {
      throwError(errors.menor_no_encontrado);
    }
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

//-------------------------------Post-----------------------------------------
export const c_post_menor = async (req, res, next) => {
  try {
    const data = { ...(req.body || {}) };

    const es_admin =
      req.usuarios?.rol === "superadmin" ||
      req.usuarios?.rol === "administrador";

    if (!es_admin) {
      data.representante_id = req.usuarios.id;
      data.estado = "activo";
    }

    const datos = validar_esquema(menor_schemas, data);

    //-------------------------------------------------------------
    const representante = await get_usuario_id(datos.representante_id);
    if (!representante) {
      throwError(errors.usuario_no_encontrado);
    }
    if (representante.estado !== "activo") {
      throwError(errors.cuenta_inactiva);
    }
    if (!ROLES_REPRESENTANTE.includes(representante.rol)) {
      throwError(errors.representante_rol_invalido);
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

    if (datos.cedula) {
      const cedula_existe = await get_menor_por_cedula(datos.cedula);
      if (cedula_existe) {
        throwError(errors.menor_cedula_duplicada);
      }
    }
    //--------------------------------------------------------------

    const row = await post_menor(datos);
    return send_success(res, success_messages.menor_creado, row);
  } catch (error) {
    next(error);
  }
};

//--------------------------------Put----------------------------------------
export const c_put_menor = async (req, res, next) => {
  try {
    const id = req.params.id;
    const datos = validar_esquema(menor_put_schemas, req.body);

    //--------------------------------------------------------------
    if (Object.keys(datos).length === 0) {
      throwError(errors.campos_faltantes);
    }

    //--------------------------------------------------------------
    const menor_actual = await get_menor_id(id);
    if (!menor_actual) {
      throwError(errors.menor_no_encontrado);
    }

    const es_admin =
      req.usuarios?.rol === "superadmin" ||
      req.usuarios?.rol === "administrador";

    if (!es_admin && menor_actual.representante_id !== req.usuarios?.id) {
      throwError(errors.acceso_denegado);
    }

    if (!es_admin) {
      if (
        datos.representante_id !== undefined &&
        datos.representante_id !== req.usuarios?.id
      ) {
        throwError(errors.no_autorizado);
      }
      delete datos.representante_id;
    }

    if (Object.keys(datos).length === 0) {
      throwError(errors.campos_faltantes);
    }

    //--------------------------------------------------------------
    if (datos.representante_id) {
      const representante = await get_usuario_id(datos.representante_id);
      if (!representante) {
        throwError(errors.usuario_no_encontrado);
      }
      if (representante.estado !== "activo") {
        throwError(errors.cuenta_inactiva);
      }
      if (!ROLES_REPRESENTANTE.includes(representante.rol)) {
        throwError(errors.representante_rol_invalido);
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

    if (datos.cedula) {
      const cedula_existe = await get_menor_por_cedula(datos.cedula, id);
      if (cedula_existe) {
        throwError(errors.menor_cedula_duplicada);
      }
    }

    //--------------------------------------------------------------
    const rows = await put_menor(id, datos);
    if (!rows) {
      throwError(errors.menor_no_encontrado);
    }
    return send_success(res, success_messages.menor_actualizado, rows);
  } catch (error) {
    next(error);
  }
};

//-------------------------------Cambiar estado (activo / inactivo)-----------------------------------------
export const c_cambiar_estado_menor = async (req, res, next) => {
  try {
    const id = req.params.id;
    const { estado } = validar_esquema(menor_estado_schema, req.body);

    const menor = await get_menor_id(id);
    if (!menor) {
      throwError(errors.menor_no_encontrado);
    }

    const row = await cambiar_estado_menor(id, estado);
    return send_success(res, success_messages.menor_estado_actualizado, row);
  } catch (error) {
    next(error);
  }
};
