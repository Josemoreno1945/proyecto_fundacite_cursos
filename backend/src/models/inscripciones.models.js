import { pool } from "../db.js";
import { errors, throwError } from "../utils/errors.js";

//---------------------------------Get---------------------------------------
export const get_inscripciones = async () => {
  const query = `
    SELECT
        i.id,
        t.nombre AS curso_taller,
        u.primer_nombre AS usuario_nombre,
        u.primer_apellido AS usuario_apellido,
        u.cedula AS usuario_cedula,
        m.primer_nombre AS menor_nombre,
        m.primer_apellido AS menor_apellido,
        m.cedula AS menor_cedula,
        resp.primer_nombre AS inscrito_por_nombre,
        resp.primer_apellido AS inscrito_por_apellido,
        i.estado,
        i.inscrito_en
    FROM inscripciones i
    JOIN cursos_talleres t ON t.id = i.curso_taller_id
    LEFT JOIN usuarios u ON u.id = i.usuario_id
    LEFT JOIN menores m ON m.id = i.menor_id
    JOIN usuarios resp ON resp.id = i.inscrito_por
    ORDER BY i.inscrito_en DESC
  `;
  const result = await pool.query(query);
  return result.rows;
};

//---------------------------------Get por curso/taller---------------------------------------
export const get_inscripciones_por_curso_taller = async (curso_taller_id) => {
  const query = `
    SELECT
        i.id,
        t.nombre AS curso_taller,
        u.primer_nombre AS usuario_nombre,
        u.primer_apellido AS usuario_apellido,
        u.cedula AS usuario_cedula,
        m.primer_nombre AS menor_nombre,
        m.primer_apellido AS menor_apellido,
        m.cedula AS menor_cedula,
        resp.primer_nombre AS inscrito_por_nombre,
        resp.primer_apellido AS inscrito_por_apellido,
        i.estado,
        i.inscrito_en
    FROM inscripciones i
    JOIN cursos_talleres t ON t.id = i.curso_taller_id
    LEFT JOIN usuarios u ON u.id = i.usuario_id
    LEFT JOIN menores m ON m.id = i.menor_id
    JOIN usuarios resp ON resp.id = i.inscrito_por
    WHERE i.curso_taller_id = $1
    ORDER BY i.inscrito_en ASC
  `;
  const result = await pool.query(query, [curso_taller_id]);
  return result.rows;
};

//---------------------------------Get por usuario adulto---------------------------------------
export const get_inscripciones_por_usuario = async (usuario_id) => {
  const query = `
    SELECT
        i.id,
        t.id AS curso_taller_id,
        t.nombre AS curso_taller,
        t.area,
        t.dirigido_a,
        t.estado AS estado_curso_taller,
        i.estado,
        i.inscrito_en
    FROM inscripciones i
    JOIN cursos_talleres t ON t.id = i.curso_taller_id
    WHERE i.usuario_id = $1
    ORDER BY i.inscrito_en DESC
  `;
  const result = await pool.query(query, [usuario_id]);
  return result.rows;
};

export const get_inscripciones_por_usuario_y_facilitador = async (usuario_id, facilitador_id) => {
  const query = `
    SELECT DISTINCT
        i.id,
        t.nombre AS curso_taller,
        t.area,
        t.dirigido_a,
        t.estado AS estado_curso_taller,
        i.estado,
        i.inscrito_en
    FROM inscripciones i
    JOIN cursos_talleres t ON t.id = i.curso_taller_id
    JOIN clases c ON c.curso_taller_id = i.curso_taller_id
    JOIN clase_facilitadores cf ON cf.clase_id = c.id
    WHERE i.usuario_id = $1 AND cf.facilitador_id = $2
    ORDER BY i.inscrito_en DESC
  `;
  const result = await pool.query(query, [usuario_id, facilitador_id]);
  return result.rows;
};

//---------------------------------Get por menor---------------------------------------
export const get_inscripciones_por_menor = async (menor_id) => {
  const query = `
    SELECT
        i.id,
        t.id AS curso_taller_id,
        t.nombre AS curso_taller,
        t.area,
        t.dirigido_a,
        t.estado AS estado_curso_taller,
        m.primer_nombre AS menor_nombre,
        m.primer_apellido AS menor_apellido,
        i.estado,
        i.inscrito_en
    FROM inscripciones i
    JOIN cursos_talleres t ON t.id = i.curso_taller_id
    JOIN menores m ON m.id = i.menor_id
    WHERE i.menor_id = $1
    ORDER BY i.inscrito_en DESC
  `;
  const result = await pool.query(query, [menor_id]);
  return result.rows;
};

export const get_inscripciones_por_menor_y_facilitador = async (menor_id, facilitador_id) => {
  const query = `
    SELECT DISTINCT
        i.id,
        t.nombre AS curso_taller,
        t.area,
        t.dirigido_a,
        t.estado AS estado_curso_taller,
        m.primer_nombre AS menor_nombre,
        m.primer_apellido AS menor_apellido,
        i.estado,
        i.inscrito_en
    FROM inscripciones i
    JOIN cursos_talleres t ON t.id = i.curso_taller_id
    JOIN menores m ON m.id = i.menor_id
    JOIN clases c ON c.curso_taller_id = i.curso_taller_id
    JOIN clase_facilitadores cf ON cf.clase_id = c.id
    WHERE i.menor_id = $1 AND cf.facilitador_id = $2
    ORDER BY i.inscrito_en DESC
  `;
  const result = await pool.query(query, [menor_id, facilitador_id]);
  return result.rows;
};

//---------------------------------Get por ID---------------------------------------
export const get_inscripcion_id = async (id) => {
  const query = `
    SELECT
        i.id,
        i.curso_taller_id,
        i.usuario_id,
        i.inscrito_por,
        m.representante_id,
        t.nombre AS curso_taller,
        u.primer_nombre AS usuario_nombre,
        u.primer_apellido AS usuario_apellido,
        u.cedula AS usuario_cedula,
        m.primer_nombre AS menor_nombre,
        m.primer_apellido AS menor_apellido,
        m.cedula AS menor_cedula,
        resp.primer_nombre AS inscrito_por_nombre,
        resp.primer_apellido AS inscrito_por_apellido,
        i.estado,
        i.inscrito_en
    FROM inscripciones i
    JOIN cursos_talleres t ON t.id = i.curso_taller_id
    LEFT JOIN usuarios u ON u.id = i.usuario_id
    LEFT JOIN menores m ON m.id = i.menor_id
    JOIN usuarios resp ON resp.id = i.inscrito_por
    WHERE i.id = $1
  `;
  const result = await pool.query(query, [id]);
  return result.rows[0];
};

//---------------------------------Verificar duplicados---------------------------------------
export const verificar_inscripcion_adulto = async (curso_taller_id, usuario_id, id = null) => {
  const query = `
    SELECT id, estado
    FROM inscripciones
    WHERE curso_taller_id = $1
      AND usuario_id = $2
      AND estado != 'cancelado'
      AND ($3::uuid IS NULL OR id != $3)
  `;
  const result = await pool.query(query, [curso_taller_id, usuario_id, id]);
  return result.rows[0];
};

export const verificar_inscripcion_menor = async (curso_taller_id, menor_id, id = null) => {
  const query = `
    SELECT id, estado
    FROM inscripciones
    WHERE curso_taller_id = $1
      AND menor_id = $2
      AND estado != 'cancelado'
      AND ($3::uuid IS NULL OR id != $3)
  `;
  const result = await pool.query(query, [curso_taller_id, menor_id, id]);
  return result.rows[0];
};

//-------------------------------Post-----------------------------------------
export const post_inscripcion = async (data) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // Bloquear la fila del curso/taller para evitar sobreventa concurrente
    const curso_taller_res = await client.query(
      "SELECT id, cupos_disponibles, estado, dirigido_a FROM cursos_talleres WHERE id = $1 FOR UPDATE",
      [data.curso_taller_id]
    );
    const curso_taller = curso_taller_res.rows[0];
    if (!curso_taller) {
      throwError(errors.curso_taller_no_encontrado);
    }

    if (curso_taller.estado !== "aprobado") {
      throwError(errors.curso_taller_inactivo);
    }

    const estado_inicial = data.estado ?? "confirmado";

    if (estado_inicial === "confirmado" && curso_taller.cupos_disponibles <= 0) {
      throwError(errors.curso_taller_sin_cupos);
    }

    if (curso_taller.dirigido_a === "adultos" && !data.usuario_id) {
      throwError(errors.curso_taller_solo_adultos);
    }
    if (curso_taller.dirigido_a === "ninos" && !data.menor_id) {
      throwError(errors.curso_taller_solo_ninos);
    }

    const query_inscripcion = `
      INSERT INTO inscripciones(
          curso_taller_id,
          usuario_id,
          menor_id,
          inscrito_por,
          estado)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;
    const values_inscripcion = [
      data.curso_taller_id,
      data.usuario_id ?? null,
      data.menor_id ?? null,
      data.inscrito_por,
      estado_inicial,
    ];
    const inscripcion_res = await client.query(query_inscripcion, values_inscripcion);

    if (estado_inicial === "confirmado") {
      await client.query(
        "UPDATE cursos_talleres SET cupos_disponibles = cupos_disponibles - 1, actualizado_en = NOW() WHERE id = $1",
        [data.curso_taller_id]
      );
    }

    await client.query("COMMIT");
    return inscripcion_res.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};


//pq cambiar estado no es solo un update mejor , osea veo q es un coñazo 
//-------------------------------Cambiar estado-----------------------------------------
export const cambiar_estado_inscripcion = async (id, nuevo_estado) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const inscripcion_res = await client.query(
      "SELECT id, curso_taller_id, usuario_id, menor_id, estado FROM inscripciones WHERE id = $1 FOR UPDATE",
      [id]
    );
    const inscripcion = inscripcion_res.rows[0];
    if (!inscripcion) {
      throwError(errors.inscripcion_no_encontrada);
    }

    const estado_anterior = inscripcion.estado;
    if (estado_anterior === nuevo_estado) {
      await client.query("COMMIT");
      return inscripcion;
    }

    const curso_taller_res = await client.query(
      "SELECT id, cupos_disponibles, cupos_totales, estado FROM cursos_talleres WHERE id = $1 FOR UPDATE",
      [inscripcion.curso_taller_id]
    );
    const curso_taller = curso_taller_res.rows[0];
    if (!curso_taller) {
      throwError(errors.curso_taller_no_encontrado);
    }

    if (["culminado", "cancelado", "rechazado"].includes(curso_taller.estado)) {
      throwError(errors.inscripcion_curso_taller_finalizado);
    }

    const cert_res = await client.query(
      "SELECT id FROM certificados WHERE inscripcion_id = $1 AND estado = 'emitido' LIMIT 1",
      [id]
    );
    if (cert_res.rows[0]) {
      throwError(errors.inscripcion_con_certificado);
    }

    if (nuevo_estado !== "cancelado" && curso_taller.estado !== "aprobado") {
      throwError(errors.curso_taller_inactivo);
    }

    if (estado_anterior === "cancelado" && nuevo_estado !== "cancelado") {
      const dup_query = inscripcion.usuario_id
        ? `SELECT id FROM inscripciones
           WHERE curso_taller_id = $1 AND usuario_id = $2 AND menor_id IS NULL
             AND estado != 'cancelado' AND id != $3`
        : `SELECT id FROM inscripciones
           WHERE curso_taller_id = $1 AND menor_id = $2
             AND estado != 'cancelado' AND id != $3`;
      const dup_param = inscripcion.usuario_id || inscripcion.menor_id;
      const dup_res = await client.query(dup_query, [inscripcion.curso_taller_id, dup_param, id]);
      if (dup_res.rows[0]) {
        throwError(errors.inscripcion_duplicada);
      }
    }

    const requiere_participante_activo =
      nuevo_estado === "confirmado" ||
      (estado_anterior === "cancelado" && nuevo_estado === "lista_espera");

    if (requiere_participante_activo) {
      if (inscripcion.usuario_id) {
        const usuario_res = await client.query(
          "SELECT estado FROM usuarios WHERE id = $1",
          [inscripcion.usuario_id]
        );
        if (!usuario_res.rows[0] || usuario_res.rows[0].estado !== "activo") {
          throwError(errors.cuenta_inactiva);
        }
      } else if (inscripcion.menor_id) {
        const menor_res = await client.query(
          "SELECT estado FROM menores WHERE id = $1",
          [inscripcion.menor_id]
        );
        if (!menor_res.rows[0] || menor_res.rows[0].estado !== "activo") {
          throwError(errors.menor_inactivo);
        }
      }
    }

    if (estado_anterior === "confirmado" && nuevo_estado !== "confirmado") {
      await client.query(
        "UPDATE cursos_talleres SET cupos_disponibles = cupos_disponibles + 1, actualizado_en = NOW() WHERE id = $1 AND cupos_disponibles < cupos_totales",
        [inscripcion.curso_taller_id]
      );
    } else if (estado_anterior !== "confirmado" && nuevo_estado === "confirmado") {
      if (curso_taller.cupos_disponibles <= 0) {
        throwError(errors.curso_taller_sin_cupos);
      }
      await client.query(
        "UPDATE cursos_talleres SET cupos_disponibles = cupos_disponibles - 1, actualizado_en = NOW() WHERE id = $1",
        [inscripcion.curso_taller_id]
      );
    }

    const update_res = await client.query(
      "UPDATE inscripciones SET estado = $1, actualizado_en = NOW() WHERE id = $2 RETURNING *",
      [nuevo_estado, id]
    );

    await client.query("COMMIT");
    return update_res.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

//-------------------------------Filtros-----------------------------------------
export const filtro_estado_inscripcion = async (estado) => {
  const query = `
    SELECT
        i.id,
        t.nombre AS curso_taller,
        u.primer_nombre AS usuario_nombre,
        u.primer_apellido AS usuario_apellido,
        u.cedula AS usuario_cedula,
        m.primer_nombre AS menor_nombre,
        m.primer_apellido AS menor_apellido,
        resp.primer_nombre AS inscrito_por_nombre,
        resp.primer_apellido AS inscrito_por_apellido,
        i.estado,
        i.inscrito_en
    FROM inscripciones i
    JOIN cursos_talleres t ON t.id = i.curso_taller_id
    LEFT JOIN usuarios u ON u.id = i.usuario_id
    LEFT JOIN menores m ON m.id = i.menor_id
    JOIN usuarios resp ON resp.id = i.inscrito_por
    WHERE i.estado::text = $1
    ORDER BY i.inscrito_en DESC
  `;
  const result = await pool.query(query, [estado]);
  return result.rows;
};
