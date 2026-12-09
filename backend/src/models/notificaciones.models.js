import { pool } from "../db.js";

//---------------------------------Get---------------------------------------
export const get_notificaciones = async () => {
  const query = `
    SELECT
        n.id,
        CONCAT(u.primer_nombre, ' ', u.primer_apellido) AS usuario,
        t.nombre AS curso_taller,
        n.tipo,
        n.mensaje,
        n.canal,
        n.destino,
        n.estado,
        n.enviado_en
    FROM notificaciones n
    JOIN usuarios u ON u.id = n.usuario_id
    JOIN cursos_talleres t ON t.id = n.curso_taller_id
    ORDER BY n.enviado_en DESC NULLS FIRST
  `;
  const result = await pool.query(query);
  return result.rows;
};

//---------------------------------Get por usuario---------------------------------------
export const get_notificaciones_por_usuario = async (usuario_id) => {
  const query = `
    SELECT
        n.id,
        t.nombre AS curso_taller,
        n.tipo,
        n.mensaje,
        n.canal,
        n.destino,
        n.estado,
        n.enviado_en
    FROM notificaciones n
    JOIN cursos_talleres t ON t.id = n.curso_taller_id
    WHERE n.usuario_id = $1
    ORDER BY n.enviado_en DESC NULLS FIRST
  `;
  const result = await pool.query(query, [usuario_id]);
  return result.rows;
};

//---------------------------------Get pendientes (para cron / jobs de envio)---------------------------------------
export const get_notificaciones_pendientes = async () => {
  const query = `
    SELECT
        n.id,
        CONCAT(u.primer_nombre, ' ', u.primer_apellido) AS usuario,
        t.nombre AS curso_taller,
        n.tipo,
        n.mensaje,
        n.canal,
        n.destino,
        n.estado
    FROM notificaciones n
    JOIN usuarios u ON u.id = n.usuario_id
    JOIN cursos_talleres t ON t.id = n.curso_taller_id
    WHERE n.estado = 'pendiente'
    ORDER BY n.enviado_en ASC NULLS FIRST
  `;
  const result = await pool.query(query);
  return result.rows;
};

//---------------------------------Get por ID---------------------------------------
export const get_notificacion_id = async (id) => {
  const query = `
    SELECT
        n.id,
        n.usuario_id,
        CONCAT(u.primer_nombre, ' ', u.primer_apellido) AS usuario,
        t.nombre AS curso_taller,
        n.tipo,
        n.mensaje,
        n.canal,
        n.destino,
        n.estado,
        n.enviado_en
    FROM notificaciones n
    JOIN usuarios u ON u.id = n.usuario_id
    JOIN cursos_talleres t ON t.id = n.curso_taller_id
    WHERE n.id = $1
  `;
  const result = await pool.query(query, [id]);
  return result.rows[0];
};

//-------------------------------Post-----------------------------------------
export const post_notificacion = async (data) => {
  const estado_inicial = data.estado ?? "pendiente";
  const query = `
    INSERT INTO notificaciones(
        usuario_id,
        curso_taller_id,
        tipo,
        mensaje,
        canal,
        destino,
        estado,
        enviado_en)
    VALUES ($1, $2, $3, $4, $5, $6, $7, CASE WHEN $7::estado_notificacion = 'enviado' THEN NOW() ELSE NULL END)
    RETURNING *
  `;
  const values = [
    data.usuario_id,
    data.curso_taller_id,
    data.tipo,
    data.mensaje,
    data.canal,
    data.destino,
    estado_inicial,
  ];
  const result = await pool.query(query, values);
  return result.rows[0];
};

//-------------------------------Actualizar estado-----------------------------------------
export const marcar_notificacion_enviada = async (id) => {
  const query = `
    UPDATE notificaciones
    SET estado = 'enviado', enviado_en = NOW()
    WHERE id = $1
    RETURNING *;
  `;
  const result = await pool.query(query, [id]);
  return result.rows[0];
};

export const marcar_notificacion_fallida = async (id) => {
  const query = `
    UPDATE notificaciones
    SET estado = 'fallido'
    WHERE id = $1
    RETURNING *;
  `;
  const result = await pool.query(query, [id]);
  return result.rows[0];
};

//-------------------------------Filtros-----------------------------------------
export const filtro_notificaciones_por_canal = async (canal) => {
  const query = `
    SELECT
        n.id,
        CONCAT(u.primer_nombre, ' ', u.primer_apellido) AS usuario,
        t.nombre AS curso_taller,
        n.tipo,
        n.mensaje,
        n.canal,
        n.destino,
        n.estado,
        n.enviado_en
    FROM notificaciones n
    JOIN usuarios u ON u.id = n.usuario_id
    JOIN cursos_talleres t ON t.id = n.curso_taller_id
    WHERE n.canal::text = $1
    ORDER BY n.enviado_en DESC NULLS FIRST
  `;
  const result = await pool.query(query, [canal]);
  return result.rows;
};
