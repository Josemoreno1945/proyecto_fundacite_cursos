import crypto from "crypto";
import {
  get_certificados,
  get_certificado_id,
  get_certificado_por_codigo,
  get_certificado_por_inscripcion,
  calcular_porcentaje_asistencia,
  post_certificado,
  cambiar_estado_certificado,
  filtro_codigo_certificado,
} from "../models/certificados.models.js";

import { get_inscripcion_id } from "../models/inscripciones.models.js";
import { get_curso_taller_id } from "../models/cursos_talleres.models.js";

import certificado_schemas, {
  certificado_estado_schema,
} from "../schemas/certificados.schemas.js";
import { errors, throwError, validar_esquema } from "../utils/errors.js";
import { send_success, success_messages } from "../utils/success.js";

//---------------------------------Filtros------------------------------------
export const c_filtrar_codigo_certificado = async (req, res, next) => {
  try {
    const codigo = typeof req.query.codigo === "string" ? req.query.codigo.trim() : "";
    if (!codigo) {
      throwError(errors.campos_faltantes);
    }
    const rows = await filtro_codigo_certificado(codigo);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

//---------------------------------Get---------------------------------------
export const c_get_certificados = async (req, res, next) => {
  try {
    const rows = await get_certificados();
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_get_certificado_id = async (req, res, next) => {
  try {
    const id = req.params.id;
    const es_admin =
      req.usuarios?.rol === "superadmin" ||
      req.usuarios?.rol === "administrador";

    const row = await get_certificado_id(id);
    if (!row) {
      throwError(errors.certificado_no_encontrado);
    }

    const es_propio =
      row.usuario_id === req.usuarios?.id ||
      row.inscrito_por === req.usuarios?.id ||
      row.representante_id === req.usuarios?.id;

    if (!es_admin && !es_propio) {
      throwError(errors.acceso_denegado);
    }

    delete row.usuario_id;
    delete row.inscrito_por;
    delete row.representante_id;
    res.json(row);
  } catch (error) {
    next(error);
  }
};

export const c_get_certificado_por_codigo = async (req, res, next) => {
  try {
    const codigo = req.params.codigo_verificacion || req.params.codigo;
    if (!codigo) {
      throwError(errors.campos_faltantes);
    }
    const row = await get_certificado_por_codigo(codigo);
    if (!row) {
      throwError(errors.certificado_no_encontrado);
    }
    if (row.estado === "anulado") {
      throwError(errors.certificado_anulado);
    }
    res.json(row);
  } catch (error) {
    next(error);
  }
};

export const c_get_certificado_por_inscripcion = async (req, res, next) => {
  try {
    const inscripcion_id = req.params.inscripcion_id || req.params.id;
    if (!inscripcion_id) {
      throwError(errors.campos_faltantes);
    }

    const inscripcion = await get_inscripcion_id(inscripcion_id);
    if (!inscripcion) {
      throwError(errors.inscripcion_no_encontrada);
    }

    const es_admin =
      req.usuarios?.rol === "superadmin" ||
      req.usuarios?.rol === "administrador";
    const es_propio =
      inscripcion.usuario_id === req.usuarios?.id ||
      inscripcion.inscrito_por === req.usuarios?.id ||
      inscripcion.representante_id === req.usuarios?.id;

    if (!es_admin && !es_propio) {
      throwError(errors.acceso_denegado);
    }

    const row = await get_certificado_por_inscripcion(inscripcion_id);
    if (!row) {
      throwError(errors.certificado_no_encontrado);
    }
    res.json(row);
  } catch (error) {
    next(error);
  }
};

//-------------------------------Post-----------------------------------------
export const c_post_certificado = async (req, res, next) => {
  try {
    const datos = validar_esquema(certificado_schemas, req.body);

    //-------------------------------------------------------------
    const inscripcion = await get_inscripcion_id(datos.inscripcion_id);
    if (!inscripcion) {
      throwError(errors.inscripcion_no_encontrada);
    }

    if (inscripcion.estado !== "confirmado") {
      throwError(errors.inscripcion_no_confirmada);
    }

    const curso_taller = await get_curso_taller_id(inscripcion.curso_taller_id);
    if (!curso_taller) {
      throwError(errors.curso_taller_no_encontrado);
    }

    if (!["en_curso", "culminado"].includes(curso_taller.estado)) {
      throwError(errors.curso_taller_no_certificable);
    }

    const certificado_existe = await get_certificado_por_inscripcion(datos.inscripcion_id);
    if (certificado_existe) {
      throwError(errors.certificado_duplicado);
    }

    let codigo_final = datos.codigo_verificacion;
    if (codigo_final) {
      const codigo_existe = await get_certificado_por_codigo(codigo_final);
      if (codigo_existe) {
        throwError(errors.certificado_codigo_duplicado);
      }
    } else {
      for (let intento = 0; intento < 5; intento++) {
        const candidato = `CERT-${crypto.randomBytes(6).toString("hex").toUpperCase()}`;
        const codigo_existe = await get_certificado_por_codigo(candidato);
        if (!codigo_existe) {
          codigo_final = candidato;
          break;
        }
      }
      if (!codigo_final) {
        throwError(errors.certificado_codigo_duplicado);
      }
    }

    const porcentaje_asistencia = await calcular_porcentaje_asistencia(
      inscripcion.id,
      inscripcion.curso_taller_id
    );
    if (porcentaje_asistencia === null) {
      throwError(errors.curso_taller_sin_clases);
    }
    if (porcentaje_asistencia <= 0) {
      throwError(errors.asistencia_insuficiente_certificado);
    }
    //--------------------------------------------------------------

    const datos_para_guardar = {
      ...datos,
      porcentaje_asistencia,
      codigo_verificacion: codigo_final,
      emitido_por: req.usuarios.id,
    };

    const row = await post_certificado(datos_para_guardar);
    return send_success(res, success_messages.certificado_emitido, row);
  } catch (error) {
    next(error);
  }
};

//-------------------------------Cambiar estado-----------------------------------------
export const c_cambiar_estado_certificado = async (req, res, next) => {
  try {
    const id = req.params.id;
    const { estado } = validar_esquema(certificado_estado_schema, req.body);

    const certificado_actual = await get_certificado_id(id);
    if (!certificado_actual) {
      throwError(errors.certificado_no_encontrado);
    }

    const row = await cambiar_estado_certificado(id, estado);
    return send_success(res, success_messages.certificado_estado_actualizado, row);
  } catch (error) {
    next(error);
  }
};
