import {
  get_roles,
  get_roles_activos,
  get_roles_inactivos,
  get_rol_id,
  get_rol_por_nombre,
  post_rol,
  put_rol,
  cambiar_estado_rol,
  filtro_nombre_rol,
  get_permisos_de_rol,
  asignar_permiso_a_rol,
  quitar_permiso_de_rol,
  get_permiso_en_rol,
} from "../models/roles.models.js";

import { get_permiso_id } from "../models/permisos.models.js";
import roles_schemas, {
  roles_put_schemas,
  roles_estado_schema,
  asignar_permiso_schema,
} from "../schemas/roles.schemas.js";
import { errors, throwError, validar_esquema } from "../utils/errors.js";
import { send_success, success_messages } from "../utils/success.js";

const ROLES_PROTEGIDOS = ["superadmin", "administrador"];

const validar_estado_filtro = (estado) => {
  if (!estado) return null;
  const estados_validos = ["activo", "inactivo"];
  if (!estados_validos.includes(estado)) {
    throwError(errors.datos_invalidos);
  }
  return estado;
};

//---------------------------------Filtro------------------------------------
export const c_filtrar_nombre_rol = async (req, res, next) => {
  try {
    const nombre = typeof req.query.nombre === "string" ? req.query.nombre.trim() : "";
    if (!nombre) {
      throwError(errors.campos_faltantes);
    }
    const estado_validado = validar_estado_filtro(req.query.estado);
    const rows = await filtro_nombre_rol(nombre, estado_validado);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

//---------------------------------Get---------------------------------------
export const c_get_roles = async (req, res, next) => {
  try {
    const rows = await get_roles();
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_get_roles_activos = async (req, res, next) => {
  try {
    const rows = await get_roles_activos();
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_get_roles_inactivos = async (req, res, next) => {
  try {
    const rows = await get_roles_inactivos();
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_get_rol_id = async (req, res, next) => {
  try {
    const id = req.params.id;
    const rows = await get_rol_id(id);
    if (!rows) {
      throwError(errors.rol_no_encontrado);
    }
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_get_rol_por_nombre = async (req, res, next) => {
  try {
    const nombre = req.params.nombre;

    const rows = await get_rol_por_nombre(nombre);
    if (!rows){
      throwError(errors.rol_no_encontrado)
    }

    return res.json(rows)
  } catch (error) {
    next(error);
  }
};

//-------------------------------Post-----------------------------------------
export const c_post_rol = async (req, res, next) => {
  try {
    const datos = validar_esquema(roles_schemas, req.body);

    //-------------------------------------------------------------
    if (datos.nombre === "superadmin" && req.usuarios?.rol !== "superadmin") {
      throwError(errors.acceso_denegado);
    }

    const rol_existe = await get_rol_por_nombre(datos.nombre);
    if (rol_existe) {
      throwError(errors.rol_duplicado);
    }
    //--------------------------------------------------------------

    const row = await post_rol(datos);
    return send_success(res, success_messages.rol_creado, row);
  } catch (error) {
    next(error);
  }
};

//--------------------------------Put----------------------------------------
export const c_put_rol = async (req, res, next) => {
  try {
    const id = req.params.id;
    const datos = validar_esquema(roles_put_schemas, req.body);

    //--------------------------------------------------------------
    if (Object.keys(datos).length === 0) {
      throwError(errors.campos_faltantes);
    }

    const rol_actual = await get_rol_id(id);
    if (!rol_actual) {
      throwError(errors.rol_no_encontrado);
    }

    if (rol_actual.nombre === "superadmin" && req.usuarios?.rol !== "superadmin") {
      throwError(errors.acceso_denegado);
    }

    if (datos.nombre && datos.nombre !== rol_actual.nombre) {
      if (ROLES_PROTEGIDOS.includes(rol_actual.nombre)) {
        throwError(errors.rol_protegido);
      }
      if (datos.nombre === "superadmin" && req.usuarios?.rol !== "superadmin") {
        throwError(errors.acceso_denegado);
      }
    }

    //--------------------------------------------------------------
    if (datos.nombre) {
      const rol_existe = await get_rol_por_nombre(datos.nombre, id);
      if (rol_existe) {
        throwError(errors.rol_duplicado);
      }
    }

    //--------------------------------------------------------------
    const rows = await put_rol(id, datos);
    if (!rows) {
      throwError(errors.rol_no_encontrado);
    }
    return send_success(res, success_messages.rol_actualizado, rows);
  } catch (error) {
    next(error);
  }
};

//-------------------------------Cambiar estado (activo / inactivo)-----------------------------------------
export const c_cambiar_estado_rol = async (req, res, next) => {
  try {
    const id = req.params.id;
    const { estado } = validar_esquema(roles_estado_schema, req.body);

    const rol = await get_rol_id(id);
    if (!rol) {
      throwError(errors.rol_no_encontrado);
    }

    if (rol.nombre === "superadmin" && req.usuarios?.rol !== "superadmin") {
      throwError(errors.acceso_denegado);
    }

    if (
      estado === "inactivo" &&
      ROLES_PROTEGIDOS.includes(rol.nombre)
    ) {
      throwError(errors.rol_protegido);
    }

    const row = await cambiar_estado_rol(id, estado);
    return send_success(res, success_messages.rol_estado_actualizado, row);
  } catch (error) {
    next(error);
  }
};

//-------------------------------PERMISOS DEL ROL-----------------------------------------
export const c_get_permisos_de_rol = async (req, res, next) => {
  try {
    const id = req.params.id;
    const rol = await get_rol_id(id);

    if (!rol) {
      throwError(errors.rol_no_encontrado);
    }

    const rows = await get_permisos_de_rol(id);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_asignar_permiso_a_rol = async (req, res, next) => {
  try {
    const id = req.params.id;
    const { permiso_id } = validar_esquema(asignar_permiso_schema, req.body);

    const rol = await get_rol_id(id);
    if (!rol) {
      throwError(errors.rol_no_encontrado);
    }

    if (rol.nombre === "superadmin" && req.usuarios?.rol !== "superadmin") {
      throwError(errors.acceso_denegado);
    }

    const permiso = await get_permiso_id(permiso_id);
    if (!permiso) {
      throwError(errors.permiso_no_encontrado);
    }

    const ya_asignado = await get_permiso_en_rol(id, permiso_id);
    if (ya_asignado) {
      throwError(errors.permiso_ya_asignado);
    }

    const row = await asignar_permiso_a_rol(id, permiso_id);
    return send_success(res, success_messages.permiso_asignado, row);
  } catch (error) {
    next(error);
  }
};

export const c_quitar_permiso_de_rol = async (req, res, next) => {
  try {
    const { id, permiso_id } = req.params;

    const rol = await get_rol_id(id);
    if (!rol) {
      throwError(errors.rol_no_encontrado);
    }

    if (rol.nombre === "superadmin" && req.usuarios?.rol !== "superadmin") {
      throwError(errors.acceso_denegado);
    }

    const rows = await quitar_permiso_de_rol(id, permiso_id);
    if (!rows) {
      throwError(errors.permiso_no_asignado)
    }
    return send_success(res, success_messages.permiso_removido, rows);
  } catch (error) {
    next(error);
  }
};

