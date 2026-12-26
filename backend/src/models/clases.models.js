import { pool } from "../db.js";
import { errors, throwError } from "../utils/errors.js";

//---------------------------------Get---------------------------------------
export const get_clases = async () => {
  const query = `
    SELECT
        c.id,
        t.nombre AS curso_taller,
        c.numero_clase,
        c.titulo,
        c.descripcion,
        c.fecha,
        c.hora_inicio,
        c.hora_fin,
        c.modalidad,
        i.nombre AS institucion,
        c.enlace_acceso,
        c.estado
    FROM clases c
    JOIN cursos_talleres t ON t.id = c.curso_taller_id
    LEFT JOIN instituciones i ON i.id = c.institucion_id
    ORDER BY c.fecha ASC, c.hora_inicio ASC
  `;
  const result = await pool.query(query);
  return result.rows;
};

//---------------------------------Get por curso/taller---------------------------------------
export const get_clases_por_curso_taller = async (curso_taller_id) => {
  const query = `
    SELECT
        c.id,
        t.nombre AS curso_taller,
        c.numero_clase,
        c.titulo,
        c.descripcion,
        c.fecha,
        c.hora_inicio,
        c.hora_fin,
        c.modalidad,
        i.nombre AS institucion,
        c.enlace_acceso,
        c.estado
    FROM clases c
    JOIN cursos_talleres t ON t.id = c.curso_taller_id
    LEFT JOIN instituciones i ON i.id = c.institucion_id
    WHERE c.curso_taller_id = $1
    ORDER BY c.numero_clase ASC
  `;
  const result = await pool.query(query, [curso_taller_id]);
  return result.rows;
};

//---------------------------------Get por ID---------------------------------------
export const get_clase_id = async (id) => {
  const query = `
    SELECT
        c.id,
        c.curso_taller_id,
        c.institucion_id,
        t.nombre AS curso_taller,
        c.numero_clase,
        c.titulo,
        c.descripcion,
        c.fecha,
        c.hora_inicio,
        c.hora_fin,
        c.modalidad,
        i.nombre AS institucion,
        c.enlace_acceso,
        c.estado
    FROM clases c
    JOIN cursos_talleres t ON t.id = c.curso_taller_id
    LEFT JOIN instituciones i ON i.id = c.institucion_id
    WHERE c.id = $1
  `;
  const result = await pool.query(query, [id]);
  return result.rows[0];
};

//---------------------------------Get por número dentro del curso/taller---------------------------------------
export const get_clase_por_numero = async (curso_taller_id, numero_clase, id = null) => {
  const query = `
    SELECT
        c.id,
        c.numero_clase,
        c.titulo
    FROM clases c
    WHERE c.curso_taller_id = $1
      AND c.numero_clase = $2
      AND ($3::uuid IS NULL OR c.id != $3)
  `;
  const result = await pool.query(query, [curso_taller_id, numero_clase, id]);
  return result.rows[0];
};

//---------------------------------Verificar solapamiento de horario---------------------------------------
export const get_clase_solapada = async (
  curso_taller_id,
  fecha,
  hora_inicio,
  hora_fin,
  id = null
) => {
  const query = `
    SELECT
        c.id,
        c.numero_clase,
        c.titulo,
        c.fecha,
        c.hora_inicio,
        c.hora_fin
    FROM clases c
    WHERE c.curso_taller_id = $1
      AND c.fecha = $2::date
      AND c.estado != 'cancelada'
      AND c.hora_inicio < $4::time
      AND c.hora_fin > $3::time
      AND ($5::uuid IS NULL OR c.id != $5)
    LIMIT 1
  `;
  const result = await pool.query(query, [
    curso_taller_id,
    fecha,
    hora_inicio,
    hora_fin,
    id,
  ]);
  return result.rows[0];
};

//-------------------------------Post-----------------------------------------
export const post_clase = async (data, facilitador_id = null) => {
  const query = `
    INSERT INTO clases(
        curso_taller_id,
        numero_clase,
        titulo,
        descripcion,
        fecha,
        hora_inicio,
        hora_fin,
        modalidad,
        institucion_id,
        enlace_acceso,
        estado)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
    RETURNING *
  `;
  const values = [
    data.curso_taller_id,
    data.numero_clase,
    data.titulo,
    data.descripcion ?? null,
    data.fecha,
    data.hora_inicio,
    data.hora_fin,
    data.modalidad,
    data.institucion_id ?? null,
    data.enlace_acceso ?? null,
    data.estado ?? "pendiente",
  ];

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    await client.query(
      "SELECT id FROM cursos_talleres WHERE id = $1 FOR UPDATE",
      [data.curso_taller_id]
    );

    const solapada_res = await client.query(
      `SELECT id
       FROM clases
       WHERE curso_taller_id = $1
         AND fecha = $2::date
         AND estado != 'cancelada'
         AND hora_inicio < $4::time
         AND hora_fin > $3::time
       LIMIT 1`,
      [data.curso_taller_id, data.fecha, data.hora_inicio, data.hora_fin]
    );
    if (solapada_res.rows[0]) {
      throwError(errors.clase_horario_solapado);
    }

    const result = await client.query(query, values);
    const clase = result.rows[0];

    if (facilitador_id) {
      await client.query(
        `INSERT INTO clase_facilitadores(clase_id, facilitador_id) VALUES ($1, $2)`,
        [clase.id, facilitador_id]
      );
    }

    await client.query("COMMIT");
    return clase;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

//--------------------------------Put----------------------------------------
export const put_clase = async (id, data, horario_objetivo = null) => {
  const columnas_permitidas = [
    "numero_clase",
    "titulo",
    "descripcion",
    "fecha",
    "hora_inicio",
    "hora_fin",
    "modalidad",
    "institucion_id",
    "enlace_acceso",
  ];

  const fields = [];
  const values = [];
  let index = 1;

  for (const [key, value] of Object.entries(data)) {
    if (columnas_permitidas.includes(key)) {
      fields.push(`${key} = $${index}`);
      values.push(value);
      index++;
    }
  }
  if (fields.length === 0) return null;

  fields.push(`actualizado_en = NOW()`);
  values.push(id);

  const query = `
    UPDATE clases
      SET ${fields.join(", ")}
    WHERE id = $${index}
    RETURNING *
  `;

  if (!horario_objetivo) {
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    await client.query(
      "SELECT id FROM cursos_talleres WHERE id = $1 FOR UPDATE",
      [horario_objetivo.curso_taller_id]
    );

    const solapada_res = await client.query(
      `SELECT id
       FROM clases
       WHERE curso_taller_id = $1
         AND fecha = $2::date
         AND estado != 'cancelada'
         AND hora_inicio < $4::time
         AND hora_fin > $3::time
         AND id != $5
       LIMIT 1`,
      [
        horario_objetivo.curso_taller_id,
        horario_objetivo.fecha,
        horario_objetivo.hora_inicio,
        horario_objetivo.hora_fin,
        id,
      ]
    );
    if (solapada_res.rows[0]) {
      throwError(errors.clase_horario_solapado);
    }

    const result = await client.query(query, values);
    await client.query("COMMIT");
    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

//-------------------------------Cambiar estado-----------------------------------------
export const cambiar_estado_clase = async (id, estado) => {
  const query = `
    UPDATE clases
    SET estado = $1, actualizado_en = NOW()
    WHERE id = $2
    RETURNING *;
  `;
  const result = await pool.query(query, [estado, id]);
  return result.rows[0];
};

//-------------------------------Filtros-----------------------------------------
export const filtro_titulo_clase = async (titulo) => {
  const query = `
    SELECT
        c.id,
        t.nombre AS curso_taller,
        c.numero_clase,
        c.titulo,
        c.descripcion,
        c.fecha,
        c.hora_inicio,
        c.hora_fin,
        c.modalidad,
        i.nombre AS institucion,
        c.enlace_acceso,
        c.estado
    FROM clases c
    JOIN cursos_talleres t ON t.id = c.curso_taller_id
    LEFT JOIN instituciones i ON i.id = c.institucion_id
    WHERE unaccent(LOWER(c.titulo)) LIKE unaccent(LOWER('%' || $1 || '%'))
    ORDER BY c.fecha ASC, c.hora_inicio ASC
  `;
  const result = await pool.query(query, [titulo]);
  return result.rows;
};

export const get_clases_por_estado = async (estado) => {
  const query = `
    SELECT
        c.id,
        t.nombre AS curso_taller,
        c.numero_clase,
        c.titulo,
        c.descripcion,
        c.fecha,
        c.hora_inicio,
        c.hora_fin,
        c.modalidad,
        i.nombre AS institucion,
        c.enlace_acceso,
        c.estado
    FROM clases c
    JOIN cursos_talleres t ON t.id = c.curso_taller_id
    LEFT JOIN instituciones i ON i.id = c.institucion_id
    WHERE c.estado::text = $1
    ORDER BY c.fecha ASC, c.hora_inicio ASC
  `;
  const result = await pool.query(query, [estado]);
  return result.rows;
};

//-------------------------------FACILITADORES DE LA CLASE-----------------------------------------
export const get_facilitadores_de_clase = async (clase_id) => {
  const query = `
    SELECT
        u.id AS facilitador_id,
        u.cedula,
        u.primer_nombre,
        u.primer_apellido,
        u.correo,
        u.telefono,
        cf.asignado_en
    FROM clase_facilitadores cf
    JOIN usuarios u ON u.id = cf.facilitador_id
    WHERE cf.clase_id = $1
    ORDER BY u.primer_apellido ASC, u.primer_nombre ASC
  `;
  const result = await pool.query(query, [clase_id]);
  return result.rows;
};

export const asignar_facilitador_a_clase = async (clase_id, facilitador_id) => {
  const query = `
    INSERT INTO clase_facilitadores(
        clase_id,
        facilitador_id)
    VALUES ($1, $2)
    RETURNING *
  `;
  const values = [clase_id, facilitador_id];
  const result = await pool.query(query, values);
  return result.rows[0];
};

export const quitar_facilitador_de_clase = async (clase_id, facilitador_id) => {
  const query = `
    DELETE FROM clase_facilitadores
    WHERE clase_id = $1 AND facilitador_id = $2
    RETURNING *
  `;
  const values = [clase_id, facilitador_id];
  const result = await pool.query(query, values);
  return result.rows[0];
};

export const get_facilitador_en_clase = async (clase_id, facilitador_id) => {
  const query = `
    SELECT id
    FROM clase_facilitadores
    WHERE clase_id = $1 AND facilitador_id = $2
  `;
  const result = await pool.query(query, [clase_id, facilitador_id]);
  return result.rows[0];
};

export const get_facilitador_en_curso_taller = async (curso_taller_id, facilitador_id) => {
  const query = `
    SELECT cf.id
    FROM clase_facilitadores cf
    JOIN clases c ON c.id = cf.clase_id
    WHERE c.curso_taller_id = $1 AND cf.facilitador_id = $2
    LIMIT 1
  `;
  const result = await pool.query(query, [curso_taller_id, facilitador_id]);
  return result.rows[0];
};

export const get_facilitador_tiene_menor = async (menor_id, facilitador_id) => {
  const query = `
    SELECT cf.id
    FROM clase_facilitadores cf
    JOIN clases c ON c.id = cf.clase_id
    JOIN inscripciones i ON i.curso_taller_id = c.curso_taller_id
    WHERE i.menor_id = $1 AND cf.facilitador_id = $2
    LIMIT 1
  `;
  const result = await pool.query(query, [menor_id, facilitador_id]);
  return result.rows[0];
};

export const get_facilitador_tiene_usuario = async (usuario_id, facilitador_id) => {
  const query = `
    SELECT cf.id
    FROM clase_facilitadores cf
    JOIN clases c ON c.id = cf.clase_id
    JOIN inscripciones i ON i.curso_taller_id = c.curso_taller_id
    WHERE i.usuario_id = $1 AND cf.facilitador_id = $2
    LIMIT 1
  `;
  const result = await pool.query(query, [usuario_id, facilitador_id]);
  return result.rows[0];
};
