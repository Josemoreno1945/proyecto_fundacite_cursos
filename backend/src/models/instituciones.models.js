import { pool } from "../db.js";

//---------------------------------Get---------------------------------------
export const get_instituciones = async () => {
  const query = `
    SELECT
        i.id,
        i.nombre,
        i.direccion,
        i.parroquia_id,
        p.nombre AS parroquia,
        m.id AS municipio_id,
        m.nombre AS municipio,
        e.id AS estado_geografico_id,
        e.nombre AS estado_geografico,
        i.tipo,
        i.estado,
        i.creado_en,
        i.actualizado_en
    FROM instituciones i
    JOIN parroquias p ON p.id = i.parroquia_id
    JOIN municipios m ON m.id = p.municipio_id
    JOIN estados e ON e.id = m.estado_id
    ORDER BY i.nombre ASC
  `;
  const result = await pool.query(query);
  return result.rows;
};

export const get_instituciones_activas = async () => {
  const query = `
    SELECT
        i.id,
        i.nombre,
        i.direccion,
        i.parroquia_id,
        p.nombre AS parroquia,
        m.id AS municipio_id,
        m.nombre AS municipio,
        e.id AS estado_geografico_id,
        e.nombre AS estado_geografico,
        i.tipo,
        i.estado,
        i.creado_en,
        i.actualizado_en
    FROM instituciones i
    JOIN parroquias p ON p.id = i.parroquia_id
    JOIN municipios m ON m.id = p.municipio_id
    JOIN estados e ON e.id = m.estado_id
    WHERE i.estado = 'activo'
    ORDER BY i.nombre ASC
  `;
  const result = await pool.query(query);
  return result.rows;
};

export const get_instituciones_inactivas = async () => {
  const query = `
    SELECT
        i.id,
        i.nombre,
        i.direccion,
        i.parroquia_id,
        p.nombre AS parroquia,
        m.id AS municipio_id,
        m.nombre AS municipio,
        e.id AS estado_geografico_id,
        e.nombre AS estado_geografico,
        i.tipo,
        i.estado,
        i.creado_en,
        i.actualizado_en
    FROM instituciones i
    JOIN parroquias p ON p.id = i.parroquia_id
    JOIN municipios m ON m.id = p.municipio_id
    JOIN estados e ON e.id = m.estado_id
    WHERE i.estado = 'inactivo'
    ORDER BY i.nombre ASC
  `;
  const result = await pool.query(query);
  return result.rows;
};

//---------------------------------Get por ID---------------------------------------
export const get_institucion_id = async (id) => {
  const query = `
    SELECT
        i.id,
        i.nombre,
        i.direccion,
        i.parroquia_id,
        p.nombre AS parroquia,
        m.id AS municipio_id,
        m.nombre AS municipio,
        e.id AS estado_geografico_id,
        e.nombre AS estado_geografico,
        i.tipo,
        i.estado,
        i.creado_en,
        i.actualizado_en
    FROM instituciones i
    JOIN parroquias p ON p.id = i.parroquia_id
    JOIN municipios m ON m.id = p.municipio_id
    JOIN estados e ON e.id = m.estado_id
    WHERE i.id = $1
  `;
  const result = await pool.query(query, [id]);
  return result.rows[0];
};

//---------------------------------Get por nombre---------------------------------------
export const get_institucion_por_nombre = async (nombre, id = null) => {
  const query = `
    SELECT
        i.nombre
    FROM instituciones i
    WHERE unaccent(LOWER(i.nombre)) = unaccent(LOWER($1)) AND ($2::uuid IS NULL OR i.id != $2)
  `;
  const result = await pool.query(query, [nombre, id]);
  return result.rows[0];
};

//-------------------------------Post-----------------------------------------
export const post_institucion = async (data) => {
  const query = `
    INSERT INTO instituciones(
        nombre,
        direccion,
        parroquia_id,
        tipo,
        estado)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING *
  `;
  const values = [
  data.nombre,
  data.direccion ?? null,
  data.parroquia_id,
  data.tipo,
  data.estado,
];
  const result = await pool.query(query, values);
  return result.rows[0];
};

//--------------------------------Put----------------------------------------
export const put_institucion = async (id, data) => {
  const columnas_permitidas = [
    "nombre",
    "direccion",
    "parroquia_id",
    "tipo",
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
    UPDATE instituciones
      SET ${fields.join(", ")}
    WHERE id = $${index}
    RETURNING *
  `;

  const result = await pool.query(query, values);
  return result.rows[0];
};

//-------------------------------CAMBIAR ESTADO-----------------------------------------
export const cambiar_estado_institucion = async (id, estado) => {
  const query = `
  UPDATE instituciones
  SET estado = $1, actualizado_en = NOW()
  WHERE id = $2
  RETURNING *;
  `;
  const result = await pool.query(query, [estado, id]);
  return result.rows[0];
};

//-------------------------------Filtros-----------------------------------------
export const filtro_nombre_institucion = async (nombre, estado = null) => {
  const query = `
    SELECT
        i.id,
        i.nombre,
        i.direccion,
        i.parroquia_id,
        p.nombre AS parroquia,
        m.id AS municipio_id,
        m.nombre AS municipio,
        e.id AS estado_geografico_id,
        e.nombre AS estado_geografico,
        i.tipo,
        i.estado,
        i.creado_en,
        i.actualizado_en
    FROM instituciones i
    JOIN parroquias p ON p.id = i.parroquia_id
    JOIN municipios m ON m.id = p.municipio_id
    JOIN estados e ON e.id = m.estado_id
    WHERE unaccent(LOWER(i.nombre)) LIKE unaccent(LOWER('%' || $1 || '%'))
      AND ($2::text IS NULL OR i.estado::text = $2::text)
    ORDER BY i.nombre ASC
  `;
  const result = await pool.query(query, [nombre, estado]);
  return result.rows;
};

export const filtro_tipo_institucion = async (tipo, estado = null) => {
  const query = `
    SELECT
        i.id,
        i.nombre,
        i.direccion,
        i.parroquia_id,
        p.nombre AS parroquia,
        m.id AS municipio_id,
        m.nombre AS municipio,
        e.id AS estado_geografico_id,
        e.nombre AS estado_geografico,
        i.tipo,
        i.estado,
        i.creado_en,
        i.actualizado_en
    FROM instituciones i
    JOIN parroquias p ON p.id = i.parroquia_id
    JOIN municipios m ON m.id = p.municipio_id
    JOIN estados e ON e.id = m.estado_id
    WHERE i.tipo::text = $1
      AND ($2::text IS NULL OR i.estado::text = $2::text)
    ORDER BY i.nombre ASC
  `;
  const result = await pool.query(query, [tipo, estado]);
  return result.rows;
};
