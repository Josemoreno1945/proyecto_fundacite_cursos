import {
  get_inscripciones,
  get_inscripciones_por_curso_taller,
  get_inscripciones_por_usuario,
  get_inscripciones_por_usuario_y_facilitador,
  get_inscripciones_por_menor,
  get_inscripciones_por_menor_y_facilitador,
  get_inscripcion_id,
  verificar_inscripcion_adulto,
  verificar_inscripcion_menor,
  post_inscripcion,
  cambiar_estado_inscripcion,
  filtro_estado_inscripcion,
} from "../models/inscripciones.models.js";

import { get_curso_taller_id } from "../models/cursos_talleres.models.js";

import { get_usuario_id } from "../models/usuarios.models.js";
import { get_menor_id } from "../models/menores.models.js";
import {
  get_facilitador_en_curso_taller,
  get_facilitador_tiene_usuario,
  get_facilitador_tiene_menor,
} from "../models/clases.models.js";

import inscripcion_schemas, {
  inscripcion_estado_schema,
} from "../schemas/inscripciones.schemas.js";
import { errors, throwError, validar_esquema } from "../utils/errors.js";
import { send_success, success_messages } from "../utils/success.js";

const ESTADOS_INSCRIPCION_VALIDOS = ["confirmado", "cancelado", "lista_espera"];

//---------------------------------Filtros------------------------------------
export const c_filtrar_estado_inscripcion = async (req, res, next) => {
  try {
    const estado = typeof req.query.estado === "string" ? req.query.estado.trim() : "";
    if (!estado) {
      throwError(errors.campos_faltantes);
    }
    if (!ESTADOS_INSCRIPCION_VALIDOS.includes(estado)) {
      throwError(errors.datos_invalidos);
    }
    const rows = await filtro_estado_inscripcion(estado);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

//---------------------------------Get---------------------------------------
export const c_get_inscripciones = async (req, res, next) => {
  try {
    const rows = await get_inscripciones();
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_get_inscripciones_por_curso_taller = async (req, res, next) => {
  try {
    const curso_taller_id = req.params.curso_taller_id || req.params.id;
    if (!curso_taller_id) {
      throwError(errors.campos_faltantes);
    }

    const curso_taller = await get_curso_taller_id(curso_taller_id);
    if (!curso_taller) {
      throwError(errors.curso_taller_no_encontrado);
    }

    if (req.usuarios?.rol === "facilitador") {
      const asignado = await get_facilitador_en_curso_taller(
        curso_taller_id,
        req.usuarios.id
      );
      if (!asignado) {
        throwError(errors.acceso_denegado);
      }
    }

    const rows = await get_inscripciones_por_curso_taller(curso_taller_id);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_get_inscripciones_por_usuario = async (req, res, next) => {
  try {
    const usuario_id = req.params.usuario_id || req.params.id;
    if (!usuario_id) {
      throwError(errors.campos_faltantes);
    }

    const es_propio = req.usuarios?.id === usuario_id;
    const es_admin =
      req.usuarios?.rol === "superadmin" ||
      req.usuarios?.rol === "administrador";
    const es_facilitador = req.usuarios?.rol === "facilitador";

    let es_facilitador_asignado = false;
    if (es_facilitador && !es_propio) {
      es_facilitador_asignado = Boolean(
        await get_facilitador_tiene_usuario(usuario_id, req.usuarios.id)
      );
    }

    if (!es_propio && !es_admin && !es_facilitador_asignado) {
      throwError(errors.acceso_denegado);
    }

    const usuario = await get_usuario_id(usuario_id);
    if (!usuario) {
      throwError(errors.usuario_no_encontrado);
    }

    const rows =
      es_facilitador && !es_propio
        ? await get_inscripciones_por_usuario_y_facilitador(usuario_id, req.usuarios.id)
        : await get_inscripciones_por_usuario(usuario_id);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_get_inscripciones_por_menor = async (req, res, next) => {
  try {
    const menor_id = req.params.menor_id || req.params.id;
    if (!menor_id) {
      throwError(errors.campos_faltantes);
    }

    const menor = await get_menor_id(menor_id);
    if (!menor) {
      throwError(errors.menor_no_encontrado);
    }

    const es_admin =
      req.usuarios?.rol === "superadmin" ||
      req.usuarios?.rol === "administrador";
    const es_facilitador = req.usuarios?.rol === "facilitador";
    const es_representante = menor.representante_id === req.usuarios?.id;

    let es_facilitador_asignado = false;
    if (es_facilitador && !es_representante) {
      es_facilitador_asignado = Boolean(
        await get_facilitador_tiene_menor(menor_id, req.usuarios.id)
      );
    }

    if (!es_admin && !es_representante && !es_facilitador_asignado) {
      throwError(errors.acceso_denegado);
    }

    const rows =
      es_facilitador && !es_representante
        ? await get_inscripciones_por_menor_y_facilitador(menor_id, req.usuarios.id)
        : await get_inscripciones_por_menor(menor_id);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_get_inscripcion_id = async (req, res, next) => {
  try {
    const id = req.params.id;
    const row = await get_inscripcion_id(id);
    if (!row) {
      throwError(errors.inscripcion_no_encontrada);
    }
    res.json(row);
  } catch (error) {
    next(error);
  }
};

//-------------------------------Post-----------------------------------------
export const c_post_inscripcion = async (req, res, next) => {
  try {
    const datos = validar_esquema(inscripcion_schemas, req.body);

    const es_admin =
      req.usuarios?.rol === "superadmin" ||
      req.usuarios?.rol === "administrador";

    // Solo un admin puede definir el estado inicial; el resto siempre queda confirmado
    if (!es_admin) {
      datos.estado = "confirmado";
    }

    //-------------------------------------------------------------
    if (datos.usuario_id) {
      const usuario = await get_usuario_id(datos.usuario_id);
      if (!usuario) {
        throwError(errors.usuario_no_encontrado);
      }

      if (usuario.estado !== "activo") {
        throwError(errors.cuenta_inactiva);
      }

      if (!es_admin && datos.usuario_id !== req.usuarios.id) {
        throwError(errors.acceso_denegado);
      }

      const ya_inscrito = await verificar_inscripcion_adulto(
        datos.curso_taller_id,
        datos.usuario_id
      );
      if (ya_inscrito) {
        throwError(errors.inscripcion_duplicada);
      }
    } else if (datos.menor_id) {
      const menor = await get_menor_id(datos.menor_id);
      if (!menor) {
        throwError(errors.menor_no_encontrado);
      }

      if (menor.estado !== "activo") {
        throwError(errors.menor_inactivo);
      }

      if (!es_admin && menor.representante_id !== req.usuarios.id) {
        throwError(errors.acceso_denegado);
      }

      const ya_inscrito = await verificar_inscripcion_menor(
        datos.curso_taller_id,
        datos.menor_id
      );
      if (ya_inscrito) {
        throwError(errors.inscripcion_duplicada);
      }
    }

    //-------------------------------------------------------------
    const datos_para_guardar = {
      ...datos,
      inscrito_por: req.usuarios.id,
    };

    const row = await post_inscripcion(datos_para_guardar);

    return send_success(res, success_messages.inscripcion_creada, row);
  } catch (error) {
    next(error);
  }
};

//-------------------------------Cambiar estado-----------------------------------------
export const c_cambiar_estado_inscripcion = async (req, res, next) => {
  try {
    const id = req.params.id;
    const { estado } = validar_esquema(inscripcion_estado_schema, req.body);

    const es_admin =
      req.usuarios?.rol === "superadmin" ||
      req.usuarios?.rol === "administrador";

    const inscripcion_actual = await get_inscripcion_id(id);
    if (!inscripcion_actual) {
      if (!es_admin) {
        throwError(errors.acceso_denegado);
      }
      throwError(errors.inscripcion_no_encontrada);
    }

    const es_propio =
      inscripcion_actual.usuario_id === req.usuarios?.id ||
      inscripcion_actual.inscrito_por === req.usuarios?.id ||
      inscripcion_actual.representante_id === req.usuarios?.id;

    if (!es_admin && !es_propio) {
      throwError(errors.acceso_denegado);
    }

    if (!es_admin && estado !== "cancelado") {
      throwError(errors.no_autorizado);
    }

    const row = await cambiar_estado_inscripcion(id, estado);

    return send_success(res, success_messages.inscripcion_estado_actualizado, row);
  } catch (error) {
    next(error);
  }
};
