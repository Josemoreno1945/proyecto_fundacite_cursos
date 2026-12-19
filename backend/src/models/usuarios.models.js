import { pool } from "../db.js";

//---------------------------------Get---------------------------------------
export const get_u_activo = async () => {
  const query = `
    SELECT
        u.id,
        u.primer_nombre,
        u.primer_apellido,
        u.cedula,
        u.sexo,
        u.nivel_instruccion,
        u.profesion_id,
        p.nombre AS profesion,
        u.institucion_id,
        i.nombre AS institucion,
        u.correo,
        u.telefono,
        u.rol_id,
        r.nombre AS rol,
        u.estado,
        u.usuario_protegido,
        u.creado_en,
        u.actualizado_en
    FROM usuarios u
    JOIN roles r ON r.id = u.rol_id
    LEFT JOIN profesiones p ON p.id = u.profesion_id
    LEFT JOIN instituciones i ON i.id = u.institucion_id
    WHERE u.estado = 'activo'
    ORDER BY u.creado_en DESC
`;
  const result = await pool.query(query);
  return result.rows;
};

export const get_u_inactivo = async () => {
  const query = `
    SELECT
        u.id,
        u.primer_nombre,
        u.primer_apellido,
        u.cedula,
        u.sexo,
        u.nivel_instruccion,
        u.profesion_id,
        p.nombre AS profesion,
        u.institucion_id,
        i.nombre AS institucion,
        u.correo,
        u.telefono,
        u.rol_id,
        r.nombre AS rol,
        u.estado,
        u.usuario_protegido,
        u.creado_en,
        u.actualizado_en
    FROM usuarios u
    JOIN roles r ON r.id = u.rol_id
    LEFT JOIN profesiones p ON p.id = u.profesion_id
    LEFT JOIN instituciones i ON i.id = u.institucion_id
    WHERE u.estado = 'inactivo'
    ORDER BY u.creado_en DESC
  `;
  const result = await pool.query(query);
  return result.rows;
};

//---------------------------------GetUser---------------------------------------
export const get_usuario = async () => {
  const query = `
    SELECT
        u.id,
        u.primer_nombre,
        u.primer_apellido,
        u.cedula,
        u.sexo,
        u.nivel_instruccion,
        u.profesion_id,
        p.nombre AS profesion,
        u.institucion_id,
        i.nombre AS institucion,
        u.correo,
        u.telefono,
        u.rol_id,
        r.nombre AS rol,
        u.estado,
        u.usuario_protegido,
        u.creado_en,
        u.actualizado_en
    FROM usuarios u
    JOIN roles r ON r.id = u.rol_id
    LEFT JOIN profesiones p ON p.id = u.profesion_id
    LEFT JOIN instituciones i ON i.id = u.institucion_id
    ORDER BY u.creado_en DESC
`;
  const result = await pool.query(query);
  return result.rows;
};

export const get_usuario_id = async (id) => {
  const query = `
    SELECT
        u.id,
        u.primer_nombre,
        u.primer_apellido,
        u.cedula,
        u.sexo,
        u.nivel_instruccion,
        u.profesion_id,
        p.nombre AS profesion,
        u.institucion_id,
        i.nombre AS institucion,
        u.correo,
        u.telefono,
        u.rol_id,
        r.nombre AS rol,
        u.estado,
        u.usuario_protegido,
        u.creado_en,
        u.actualizado_en
    FROM usuarios u
    JOIN roles r ON r.id = u.rol_id
    LEFT JOIN profesiones p ON p.id = u.profesion_id
    LEFT JOIN instituciones i ON i.id = u.institucion_id
    WHERE u.id = $1
  `;
  const result = await pool.query(query, [id]);
  return result.rows[0];
};

//---------------------------------Get correo---------------------------------------
// Datos minimos de la sesion (cedula, estado y rol) para validar el token
export const get_sesion_usuario_id = async (id) => {
  const query = `
    SELECT
        u.id,
        u.cedula,
        u.estado,
        r.nombre::text AS rol
    FROM usuarios u
    JOIN roles r ON r.id = u.rol_id
    WHERE u.id = $1
  `;
  const result = await pool.query(query, [id]);
  return result.rows[0];
};

export const get_usuario_por_correo = async (correo, id = null) => {
  const query = `
    SELECT
        u.id,
        u.primer_nombre,
        u.primer_apellido,
        u.cedula,
        u.sexo,
        u.nivel_instruccion,
        u.profesion_id,
        p.nombre AS profesion,
        u.institucion_id,
        i.nombre AS institucion,
        u.correo,
        u.telefono,
        u.rol_id,
        r.nombre AS rol,
        u.estado,
        u.usuario_protegido,
        u.creado_en,
        u.actualizado_en
    FROM usuarios u
    JOIN roles r ON r.id = u.rol_id
    LEFT JOIN profesiones p ON p.id = u.profesion_id
    LEFT JOIN instituciones i ON i.id = u.institucion_id
    WHERE LOWER(u.correo) = LOWER($1) AND ($2::uuid IS NULL OR u.id != $2)
  `;
  const result = await pool.query(query, [correo, id]);
  return result.rows[0];
};

//---------------------------------Get cedula (login + duplicados)---------------------------------------
export const get_usuario_por_cedula = async (cedula, id = null) => {
  const query = `
    SELECT
        u.id,
        u.rol_id,
        u.contrasena,
        u.primer_nombre,
        u.primer_apellido,
        u.cedula,
        u.sexo,
        u.nivel_instruccion,
        u.profesion_id,
        p.nombre AS profesion,
        u.institucion_id,
        i.nombre AS institucion,
        u.correo,
        u.telefono,
        r.nombre AS rol,
        u.estado,
        u.usuario_protegido,
        u.creado_en,
        u.actualizado_en
    FROM usuarios u
    JOIN roles r ON r.id = u.rol_id
    LEFT JOIN profesiones p ON p.id = u.profesion_id
    LEFT JOIN instituciones i ON i.id = u.institucion_id
    WHERE u.cedula = $1 AND ($2::uuid IS NULL OR u.id != $2)
  `;
  const result = await pool.query(query, [cedula, id]);
  return result.rows[0];
};

//---------------------------------Get telefono---------------------------------------
export const get_usuario_por_telefono = async (telefono, id = null) => {
  const query = `
    SELECT 
        u.id,
        u.telefono
    FROM usuarios u
    WHERE u.telefono = $1 AND ($2::uuid IS NULL OR u.id != $2)
  `;
  const result = await pool.query(query, [telefono, id]);
  return result.rows[0];
};

//-------------------------------Post-----------------------------------------
export const post_usuario = async (data) => {
  const query = `
    INSERT INTO usuarios(
    rol_id, 
    profesion_id,
    institucion_id,
    cedula, 
    primer_nombre, 
    primer_apellido, 
    sexo,
    nivel_instruccion,
    correo, 
    telefono,
    contrasena,
    estado)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
    RETURNING * 
    `;

  const values = [
    data.rol_id,
    data.profesion_id ?? null,
    data.institucion_id ?? null,
    data.cedula,
    data.primer_nombre,
    data.primer_apellido,
    data.sexo,
    data.nivel_instruccion,
    data.correo ?? null,
    data.telefono ?? null,
    data.contrasena,
    data.estado,
  ];
  const result = await pool.query(query, values);
  return result.rows[0];
};

//--------------------------------Put----------------------------------------
export const put_usuario = async (id, data) => {
  const columnas_permitidas = [
    "correo",
    "telefono",
    "institucion_id",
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
    UPDATE usuarios
      SET ${fields.join(", ")}
    WHERE id = $${index}
    RETURNING *
  `;

  const result = await pool.query(query, values);
  return result.rows[0];
};

//-------------------------------FILTROS----------------------------------------
export const filtro_nombre = async (nombre, estado = null) => {
  const query = `
    SELECT
        u.id,
        u.primer_nombre,
        u.primer_apellido,
        u.cedula,
        u.sexo,
        u.nivel_instruccion,
        u.profesion_id,
        p.nombre AS profesion,
        u.institucion_id,
        i.nombre AS institucion,
        u.correo,
        u.telefono,
        u.rol_id,
        r.nombre AS rol,
        u.estado,
        u.usuario_protegido,
        u.creado_en,
        u.actualizado_en
    FROM usuarios u
    JOIN roles r ON r.id = u.rol_id
    LEFT JOIN profesiones p ON p.id = u.profesion_id
    LEFT JOIN instituciones i ON i.id = u.institucion_id
    WHERE unaccent(LOWER(u.primer_nombre || ' ' || u.primer_apellido)) LIKE unaccent(LOWER('%' || $1 || '%'))
      AND ($2::text IS NULL OR u.estado::text = $2::text)
    ORDER BY u.creado_en DESC
  `;
  const result = await pool.query(query, [nombre, estado]);
  return result.rows;
};

export const filtro_cedula = async (cedula, estado = null) => {
  const query = `
    SELECT
        u.id,
        u.primer_nombre,
        u.primer_apellido,
        u.cedula,
        u.sexo,
        u.nivel_instruccion,
        u.profesion_id,
        p.nombre AS profesion,
        u.institucion_id,
        i.nombre AS institucion,
        u.correo,
        u.telefono,
        u.rol_id,
        r.nombre AS rol,
        u.estado,
        u.usuario_protegido,
        u.creado_en,
        u.actualizado_en
    FROM usuarios u
    JOIN roles r ON r.id = u.rol_id
    LEFT JOIN profesiones p ON p.id = u.profesion_id
    LEFT JOIN instituciones i ON i.id = u.institucion_id
    WHERE u.cedula LIKE '%' || $1 || '%'
      AND ($2::text IS NULL OR u.estado::text = $2::text)
    ORDER BY u.creado_en DESC
  `;
  const result = await pool.query(query, [cedula, estado]);
  return result.rows;
};

export const filtro_correo = async (correo, estado = null) => {
  const query = `
    SELECT
        u.id,
        u.primer_nombre,
        u.primer_apellido,
        u.cedula,
        u.sexo,
        u.nivel_instruccion,
        u.profesion_id,
        p.nombre AS profesion,
        u.institucion_id,
        i.nombre AS institucion,
        u.correo,
        u.telefono,
        u.rol_id,
        r.nombre AS rol,
        u.estado,
        u.usuario_protegido,
        u.creado_en,
        u.actualizado_en
    FROM usuarios u
    JOIN roles r ON r.id = u.rol_id
    LEFT JOIN profesiones p ON p.id = u.profesion_id
    LEFT JOIN instituciones i ON i.id = u.institucion_id
    WHERE unaccent(LOWER(u.correo)) LIKE unaccent(LOWER('%' || $1 || '%'))
      AND ($2::text IS NULL OR u.estado::text = $2::text)
    ORDER BY u.creado_en DESC
  `;
  const result = await pool.query(query, [correo, estado]);
  return result.rows;
};

export const filtro_rol = async (nombre, estado = null) => {
  const query = `
    SELECT
        u.id,
        u.primer_nombre,
        u.primer_apellido,
        u.cedula,
        u.sexo,
        u.nivel_instruccion,
        u.profesion_id,
        p.nombre AS profesion,
        u.institucion_id,
        i.nombre AS institucion,
        u.correo,
        u.telefono,
        u.rol_id,
        r.nombre AS rol,
        u.estado,
        u.usuario_protegido,
        u.creado_en,
        u.actualizado_en
    FROM usuarios u
    JOIN roles r ON r.id = u.rol_id
    LEFT JOIN profesiones p ON p.id = u.profesion_id
    LEFT JOIN instituciones i ON i.id = u.institucion_id
    WHERE unaccent(LOWER(r.nombre::text)) LIKE unaccent(LOWER('%' || $1 || '%'))
      AND ($2::text IS NULL OR u.estado::text = $2::text)
    ORDER BY u.creado_en DESC
  `;
  const result = await pool.query(query, [nombre, estado]);
  return result.rows;
};

//-------------------------------CAMBIAR ESTADO-----------------------------------------
export const cambiar_estado_usuario = async (id, estado) => {
  const query = `
  UPDATE usuarios
  SET estado = $1, actualizado_en = NOW()
  WHERE id = $2
  RETURNING *;
  `;
  const result = await pool.query(query, [estado, id]);
  return result.rows[0];
};

//-------------------------------Actualizar contrasena-----------------------------------------
export const put_contrasena = async (hashed, id) => {
  const query = `
        UPDATE usuarios 
        SET contrasena = $1, actualizado_en = NOW() 
        WHERE id = $2 
        RETURNING *
        `;
  const values = [hashed, id];
  const result = await pool.query(query, values);
  return result.rows[0];
};

//-------------------------------roles disponibles-----------------------------------------
export const get_roles_disponibles = async () => {
  const query = `
    SELECT 
      id, 
      nombre,
      descripcion
    FROM roles 
    WHERE nombre::text IN ('participante', 'facilitador', 'representante')
      AND estado = 'activo'
    ORDER BY nombre ASC;
  `;
  const result = await pool.query(query);
  return result.rows;
};
