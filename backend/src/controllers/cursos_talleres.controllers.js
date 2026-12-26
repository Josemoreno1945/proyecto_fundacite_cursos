import {
  get_cursos_talleres,
  get_cursos_talleres_por_estado,
  get_curso_taller_id,
  get_curso_taller_por_nombre,
  post_curso_taller,
  put_curso_taller,
  cambiar_estado_curso_taller,
  filtro_nombre_curso_taller,
  filtro_area_curso_taller,
  filtro_dirigido_a_curso_taller,
} from "../models/cursos_talleres.models.js";
import { get_clases_por_curso_taller } from "../models/clases.models.js";

import curso_taller_schemas, {
  curso_taller_editar_schemas,
  curso_taller_estado_schema,
} from "../schemas/cursos_talleres.schemas.js";
import { errors, throwError, validar_esquema } from "../utils/errors.js";
import { send_success, success_messages } from "../utils/success.js";

const AREAS_VALIDAS = [
  "matematicas", "fisica", "inteligencia_artificial", "robotica",
  "programacion", "electronica", "alfabetizacion_tecnologica",
  "telecomunicaciones", "agroecologia", "ciencias_naturales",
  "diseno_multimedia", "otro",
];
const AUDIENCIAS_VALIDAS = ["adultos", "ninos"];
const ESTADOS_CURSO_TALLER_VALIDOS = [
  "pendiente",
  "aprobado",
  "rechazado",
  "inactivo",
  "en_curso",
  "culminado",
  "cancelado",
];

const TRANSICIONES_CURSO_TALLER = {
  pendiente: ["aprobado", "rechazado"],
  aprobado: ["inactivo", "en_curso", "cancelado"],
  inactivo: ["pendiente", "aprobado", "cancelado"],
  en_curso: ["culminado", "cancelado"],
  culminado: [],
  rechazado: [],
  cancelado: [],
};

//---------------------------------Filtros------------------------------------
export const c_filtrar_nombre_curso_taller = async (req, res, next) => {
  try {
    const nombre = typeof req.query.nombre === "string" ? req.query.nombre.trim() : "";
    if (!nombre) {
      throwError(errors.campos_faltantes);
    }
    const rows = await filtro_nombre_curso_taller(nombre);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_filtrar_area_curso_taller = async (req, res, next) => {
  try {
    const area = typeof req.query.area === "string" ? req.query.area.trim() : "";
    if (!area) {
      throwError(errors.campos_faltantes);
    }
    if (!AREAS_VALIDAS.includes(area)) {
      throwError(errors.datos_invalidos);
    }
    const rows = await filtro_area_curso_taller(area);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_filtrar_dirigido_a = async (req, res, next) => {
  try {
    const dirigido_a = typeof req.query.dirigido_a === "string" ? req.query.dirigido_a.trim() : "";
    if (!dirigido_a) {
      throwError(errors.campos_faltantes);
    }
    if (!AUDIENCIAS_VALIDAS.includes(dirigido_a)) {
      throwError(errors.datos_invalidos);
    }
    const rows = await filtro_dirigido_a_curso_taller(dirigido_a);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

//---------------------------------Get---------------------------------------
export const c_get_cursos_talleres = async (req, res, next) => {
  try {
    const rows = await get_cursos_talleres();
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_get_cursos_talleres_por_estado = async (req, res, next) => {
  try {
    const estado = (req.params.estado || req.query.estado || "").trim();
    if (!estado) {
      throwError(errors.campos_faltantes);
    }
    if (!ESTADOS_CURSO_TALLER_VALIDOS.includes(estado)) {
      throwError(errors.datos_invalidos);
    }
    const rows = await get_cursos_talleres_por_estado(estado);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_get_curso_taller_id = async (req, res, next) => {
  try {
    const id = req.params.id;
    const rows = await get_curso_taller_id(id);
    if (!rows) {
      throwError(errors.curso_taller_no_encontrado);
    }
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

//-------------------------------Post-----------------------------------------
export const c_post_curso_taller = async (req, res, next) => {
  try {
    const datos = validar_esquema(curso_taller_schemas, req.body);

    //-------------------------------------------------------------
    const curso_taller_existe = await get_curso_taller_por_nombre(datos.nombre);
    if (curso_taller_existe) {
      throwError(errors.curso_taller_duplicado);
    }
    //--------------------------------------------------------------

    const datos_para_guardar = {
      ...datos,
      estado: "pendiente",
      creado_por: req.usuarios.id,
    };

    const row = await post_curso_taller(datos_para_guardar);
    return send_success(res, success_messages.curso_taller_creado, row);
  } catch (error) {
    next(error);
  }
};

//--------------------------------put----------------------------------------
export const c_editar_curso_taller = async (req, res, next) => {
  try {
    const id = req.params.id;
    const datos = validar_esquema(curso_taller_editar_schemas, req.body);

    //--------------------------------------------------------------
    if (Object.keys(datos).length === 0) {
      throwError(errors.campos_faltantes);
    }

    //--------------------------------------------------------------
    const curso_taller_actual = await get_curso_taller_id(id);
    if (!curso_taller_actual) {
      throwError(errors.curso_taller_no_encontrado);
    }

    //--------------------------------------------------------------
    if (!["pendiente", "inactivo"].includes(curso_taller_actual.estado)) {
      throwError(errors.curso_taller_no_editable);
    }

    //--------------------------------------------------------------
    if (datos.nombre) {
      const curso_taller_existe = await get_curso_taller_por_nombre(datos.nombre, id);
      if (curso_taller_existe) {
        throwError(errors.curso_taller_duplicado);
      }
    }

    //--------------------------------------------------------------
    const rows = await put_curso_taller(id, datos);
    if (!rows) {
      throwError(errors.curso_taller_no_encontrado);
    }
    return send_success(res, success_messages.curso_taller_actualizado, rows);
  } catch (error) {
    next(error);
  }
};

//-------------------------------Cambiar estado-----------------------------------------
export const c_cambiar_estado_curso_taller = async (req, res, next) => {
  try {
    const id = req.params.id;
    const { estado } = validar_esquema(curso_taller_estado_schema, req.body);

    const curso_taller = await get_curso_taller_id(id);
    if (!curso_taller) {
      throwError(errors.curso_taller_no_encontrado);
    }

    if (
      curso_taller.estado !== estado &&
      !TRANSICIONES_CURSO_TALLER[curso_taller.estado]?.includes(estado)
    ) {
      throwError(errors.transicion_estado_invalida);
    }

    if (estado === "aprobado" && curso_taller.estado !== "aprobado") {
      const clases = await get_clases_por_curso_taller(id);
      const tiene_clases_activas = clases.some((clase) => clase.estado !== "cancelada");
      if (!tiene_clases_activas) {
        throwError(errors.curso_taller_sin_clases_para_aprobar);
      }
    }

    const row = await cambiar_estado_curso_taller(id, estado);
    return send_success(res, success_messages.curso_taller_estado_actualizado, row);
  } catch (error) {
    next(error);
  }
};
