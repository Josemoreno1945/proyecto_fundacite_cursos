-- ============================================================
-- SEED DE DATOS PARA PRUEBAS Y ARRANQUE BASE
-- Ejecutar: psql -U postgres -d fundacite_cursos -f seed_test.sql
--
-- Credenciales de acceso (contraseñas hasheadas con bcrypt):
--   Superadmin:    cedula = 31242343 | contrasena = Admin1234
--   Participante:  cedula = 20000002 | contrasena = Usuario1234
--   Facilitador:   cedula = 20000003 | contrasena = Usuario1234
--   Representante: cedula = 20000004 | contrasena = Usuario1234
-- ============================================================

-- ============================================================
-- 1. ROLES (6 valores del ENUM nombre_rol en BDD.sql)
-- ============================================================
INSERT INTO roles (id, nombre, descripcion, estado)
VALUES
  ('19a0c8be-eec3-42e5-a344-08a17c46df9a'::uuid, 'superadmin',                  'Superadministrador del sistema', 'activo'),
  (gen_random_uuid(),                            'administrador',               'Administrador general',          'activo'),
  (gen_random_uuid(),                            'facilitador',                 'Facilitador de cursos/talleres',        'activo'),
  ('d2ed4522-4fc4-4a88-a74c-04f86daeeb3e'::uuid, 'participante',                'Participante de cursos/talleres',       'activo'),
  (gen_random_uuid(),                            'representante',               'Representante de menores',       'activo'),
  (gen_random_uuid(),                            'representante_institucional', 'Coordinador escolar',            'activo')
ON CONFLICT (nombre) DO NOTHING;

-- ============================================================
-- 2. PERMISOS (con UUID fijo para pruebas GET por ID)
-- ============================================================
INSERT INTO permisos (id, nombre, descripcion)
VALUES
  ('fe1b2c3d-0001-4001-8001-000000000001'::uuid, 'ver_certificados',  'Permite consultar y verificar certificados'),
  (gen_random_uuid(),                            'ver_usuarios',      'Permite listar y consultar usuarios'),
  (gen_random_uuid(),                            'crear_usuarios',    'Permite crear nuevos usuarios'),
  (gen_random_uuid(),                            'editar_usuarios',   'Permite editar usuarios existentes'),
  (gen_random_uuid(),                            'ver_cursos_talleres',      'Permite listar y consultar cursos/talleres'),
  (gen_random_uuid(),                            'crear_cursos_talleres',    'Permite crear nuevos cursos/talleres'),
  (gen_random_uuid(),                            'ver_inscripciones', 'Permite listar inscripciones'),
  (gen_random_uuid(),                            'gestionar_roles',   'Permite administrar roles del sistema')
ON CONFLICT (nombre) DO NOTHING;

-- ============================================================
-- 3. PROFESIONES (UUIDs fijos alineados con profesiones.test.js)
-- ============================================================
INSERT INTO profesiones (id, nombre)
VALUES
  ('3c355b7c-dddf-4b59-ac55-58599bb39763'::uuid, 'Bachiller'),
  ('34f664a5-c153-4216-b8f9-f35cd2e47e13'::uuid, 'Editable Test')
ON CONFLICT (id) DO UPDATE SET
  nombre = EXCLUDED.nombre,
  actualizado_en = NOW();

INSERT INTO profesiones (nombre)
VALUES ('Ingeniería de Software')
ON CONFLICT (nombre) DO NOTHING;

-- ============================================================
-- 4. GEOGRAFÍA: ESTADOS, MUNICIPIOS Y PARROQUIAS
-- ============================================================
INSERT INTO estados (id, nombre)
SELECT 'e1a2b3c4-0001-4001-8001-000000000001'::uuid, 'Lara'
WHERE NOT EXISTS (SELECT 1 FROM estados WHERE unaccent(LOWER(nombre)) = 'lara');

INSERT INTO estados (id, nombre)
VALUES ('e1a2b3c4-0002-4002-8002-000000000002'::uuid, 'Estado Editable Seed')
ON CONFLICT (id) DO UPDATE SET
  nombre = EXCLUDED.nombre,
  actualizado_en = NOW();

INSERT INTO estados (nombre)
SELECT v.nombre
FROM (VALUES
  ('Zulia'), ('Miranda'), ('Carabobo'), ('Aragua'), ('Bolívar'),
  ('Anzoátegui'), ('Mérida'), ('Táchira'), ('Sucre'), ('Monagas'),
  ('Falcón'), ('Portuguesa'), ('Barinas'), ('Apure'), ('Guárico'),
  ('Trujillo'), ('Yaracuy'), ('Cojedes'), ('Delta Amacuro'),
  ('Amazonas'), ('Nueva Esparta'), ('Vargas'), ('Distrito Capital')
) AS v(nombre)
WHERE NOT EXISTS (
  SELECT 1 FROM estados e WHERE unaccent(LOWER(e.nombre)) = unaccent(LOWER(v.nombre))
);

INSERT INTO municipios (id, estado_id, nombre)
SELECT 'a1a2b3c4-0001-4001-8001-000000000001'::uuid, e.id, 'Iribarren'
FROM estados e
WHERE unaccent(LOWER(e.nombre)) = 'lara'
  AND NOT EXISTS (
    SELECT 1 FROM municipios m
    WHERE m.estado_id = e.id AND unaccent(LOWER(m.nombre)) = 'iribarren'
  );

INSERT INTO municipios (id, estado_id, nombre)
SELECT 'a1a2b3c4-0002-4002-8002-000000000002'::uuid, e.id, 'Municipio Editable Seed'
FROM estados e
WHERE unaccent(LOWER(e.nombre)) = 'lara'
ON CONFLICT (id) DO UPDATE SET
  nombre = EXCLUDED.nombre,
  actualizado_en = NOW();

INSERT INTO parroquias (id, municipio_id, nombre)
SELECT 'b1a2b3c4-0001-4001-8001-000000000001'::uuid, m.id, 'Catedral'
FROM municipios m
WHERE unaccent(LOWER(m.nombre)) = 'iribarren'
  AND NOT EXISTS (
    SELECT 1 FROM parroquias p
    WHERE p.municipio_id = m.id AND unaccent(LOWER(p.nombre)) = 'catedral'
  );

INSERT INTO parroquias (id, municipio_id, nombre)
SELECT 'b1a2b3c4-0002-4002-8002-000000000002'::uuid, m.id, 'Parroquia Editable Seed'
FROM municipios m
WHERE unaccent(LOWER(m.nombre)) = 'iribarren'
ON CONFLICT (id) DO UPDATE SET
  nombre = EXCLUDED.nombre,
  actualizado_en = NOW();

-- ============================================================
-- 5. INSTITUCIONES (necesaria antes de usuarios facilitadores)
-- ============================================================
INSERT INTO instituciones (id, nombre, direccion, parroquia_id, tipo, estado)
SELECT
  '11a2b3c4-0001-4001-8001-000000000001'::uuid,
  'Fundacite Lara',
  'Barquisimeto, Estado Lara',
  p.id,
  'sede_propia',
  'activo'
FROM parroquias p
WHERE unaccent(LOWER(p.nombre)) = 'catedral'
LIMIT 1
ON CONFLICT (id) DO UPDATE SET
  nombre = EXCLUDED.nombre,
  estado = 'activo',
  actualizado_en = NOW();

INSERT INTO instituciones (id, nombre, direccion, parroquia_id, tipo, estado)
SELECT
  '11a2b3c4-0002-4002-8002-000000000002'::uuid,
  'Escuela Piloto Seed',
  'Carrera 19, Barquisimeto',
  p.id,
  'escuela',
  'activo'
FROM parroquias p
WHERE unaccent(LOWER(p.nombre)) = 'catedral'
LIMIT 1
ON CONFLICT (id) DO UPDATE SET
  nombre = EXCLUDED.nombre,
  estado = 'activo',
  actualizado_en = NOW();

-- ============================================================
-- 6. USUARIOS (cédulas numéricas válidas + hashes bcrypt reales)
--    Superadmin: cedula = 31242343 | contrasena = Admin1234
--    Resto:      contrasena = Usuario1234
-- ============================================================

-- 6.1 Superadmin (protegido)
INSERT INTO usuarios (
  id, rol_id, profesion_id, institucion_id, cedula,
  primer_nombre, primer_apellido, sexo, nivel_instruccion,
  correo, telefono, contrasena, estado, usuario_protegido
)
SELECT
  'c476dd23-7a6a-462d-a21d-2336e3d3be70'::uuid,
  r.id,
  '3c355b7c-dddf-4b59-ac55-58599bb39763'::uuid,
  NULL,
  '31242343',
  'Super',
  'Admin',
  'masculino',
  'universitario',
  'superadmin@fundacite.gob.ve',
  '584120000001',
  '$2b$10$P5PVqBzODUEWStBZSSICmuY5CIAi24WgTqet2NOYo7ibtBM13PTZ6',
  'activo',
  true
FROM roles r WHERE r.nombre = 'superadmin'
ON CONFLICT (id) DO UPDATE SET
  cedula = EXCLUDED.cedula,
  primer_nombre = EXCLUDED.primer_nombre,
  primer_apellido = EXCLUDED.primer_apellido,
  correo = EXCLUDED.correo,
  telefono = EXCLUDED.telefono,
  contrasena = EXCLUDED.contrasena,
  estado = 'activo',
  usuario_protegido = true,
  actualizado_en = NOW();

-- 6.2 Participante de prueba
INSERT INTO usuarios (
  id, rol_id, profesion_id, institucion_id, cedula,
  primer_nombre, primer_apellido, sexo, nivel_instruccion,
  correo, telefono, contrasena, estado, usuario_protegido
)
SELECT
  'd2ed4522-4fc4-4a88-a74c-04f86daeeb3e'::uuid,
  r.id,
  '3c355b7c-dddf-4b59-ac55-58599bb39763'::uuid,
  NULL,
  '20000002',
  'Participante',
  'Test',
  'femenino',
  'bachiller',
  'participante_test@test.com',
  '584120000002',
  '$2b$10$oF/a1F1cWZOzON4EWldTJujF3XNAmfmFtRRvfQy3GpGSyl../sCgK',
  'activo',
  false
FROM roles r WHERE r.nombre = 'participante'
ON CONFLICT (id) DO UPDATE SET
  cedula = EXCLUDED.cedula,
  correo = EXCLUDED.correo,
  telefono = EXCLUDED.telefono,
  contrasena = EXCLUDED.contrasena,
  estado = 'activo',
  actualizado_en = NOW();

-- 6.3 Facilitador de prueba (con sede asignada válida para su rol)
INSERT INTO usuarios (
  id, rol_id, profesion_id, institucion_id, cedula,
  primer_nombre, primer_apellido, sexo, nivel_instruccion,
  correo, telefono, contrasena, estado, usuario_protegido
)
SELECT
  'f4c11000-0001-4001-8001-000000000001'::uuid,
  r.id,
  '3c355b7c-dddf-4b59-ac55-58599bb39763'::uuid,
  '11a2b3c4-0001-4001-8001-000000000001'::uuid,
  '20000003',
  'Facilitador',
  'Test',
  'masculino',
  'universitario',
  'facilitador_test@test.com',
  '584120000003',
  '$2b$10$oF/a1F1cWZOzON4EWldTJujF3XNAmfmFtRRvfQy3GpGSyl../sCgK',
  'activo',
  false
FROM roles r WHERE r.nombre = 'facilitador'
ON CONFLICT (id) DO UPDATE SET
  cedula = EXCLUDED.cedula,
  institucion_id = EXCLUDED.institucion_id,
  correo = EXCLUDED.correo,
  telefono = EXCLUDED.telefono,
  contrasena = EXCLUDED.contrasena,
  estado = 'activo',
  actualizado_en = NOW();

-- 6.4 Representante de prueba (para gestión de menores)
INSERT INTO usuarios (
  id, rol_id, profesion_id, institucion_id, cedula,
  primer_nombre, primer_apellido, sexo, nivel_instruccion,
  correo, telefono, contrasena, estado, usuario_protegido
)
SELECT
  'a4e11000-0001-4001-8001-000000000001'::uuid,
  r.id,
  '3c355b7c-dddf-4b59-ac55-58599bb39763'::uuid,
  NULL,
  '20000004',
  'Representante',
  'Test',
  'femenino',
  'tsu',
  'representante_test@test.com',
  '584120000004',
  '$2b$10$oF/a1F1cWZOzON4EWldTJujF3XNAmfmFtRRvfQy3GpGSyl../sCgK',
  'activo',
  false
FROM roles r WHERE r.nombre = 'representante'
ON CONFLICT (id) DO UPDATE SET
  cedula = EXCLUDED.cedula,
  correo = EXCLUDED.correo,
  telefono = EXCLUDED.telefono,
  contrasena = EXCLUDED.contrasena,
  estado = 'activo',
  actualizado_en = NOW();

-- 6.5 Usuario con cédula '10200300' (usado en test de cédula duplicada y de inscripción de tercero)
INSERT INTO usuarios (
  id, rol_id, cedula, primer_nombre, primer_apellido,
  sexo, nivel_instruccion, correo, telefono, contrasena, estado, usuario_protegido
)
SELECT
  '791efb09-8172-4186-9285-211379d00e9b'::uuid,
  r.id,
  '10200300',
  'Carlos',
  'SeedDuplicado',
  'masculino',
  'bachiller',
  'duplicado_seed@test.com',
  '584120000005',
  '$2b$10$oF/a1F1cWZOzON4EWldTJujF3XNAmfmFtRRvfQy3GpGSyl../sCgK',
  'activo',
  false
FROM roles r WHERE r.nombre = 'participante'
ON CONFLICT (cedula) DO UPDATE SET
  correo = EXCLUDED.correo,
  telefono = EXCLUDED.telefono,
  contrasena = EXCLUDED.contrasena,
  estado = 'activo',
  actualizado_en = NOW();

-- ============================================================
-- 7. MENORES (asociados al representante de prueba)
-- ============================================================
INSERT INTO menores (
  id, representante_id, institucion_id, cedula,
  primer_nombre, primer_apellido, fecha_nacimiento, sexo, grado_escolar, estado
)
VALUES
  (
    'da1b2c3d-0001-4001-8001-000000000001'::uuid,
    'a4e11000-0001-4001-8001-000000000001'::uuid,
    '11a2b3c4-0002-4002-8002-000000000002'::uuid,
    '35000001',
    'Juan',
    'Pérez',
    '2015-05-10',
    'masculino',
    '4to_Grado',
    'activo'
  ),
  (
    'da1b2c3d-0002-4002-8002-000000000002'::uuid,
    'a4e11000-0001-4001-8001-000000000001'::uuid,
    '11a2b3c4-0002-4002-8002-000000000002'::uuid,
    '35000002',
    'María',
    'Gómez',
    '2016-08-20',
    'femenino',
    '3er_Grado',
    'activo'
  )
ON CONFLICT (id) DO UPDATE SET
  estado = 'activo',
  actualizado_en = NOW();

-- ============================================================
-- 8. CURSOS/TALLERES
-- ============================================================
-- 8.1 Curso/taller base para test de nombre duplicado
INSERT INTO cursos_talleres (
  nombre, descripcion, area, dirigido_a,
  total_horas, cupos_totales, cupos_disponibles, estado, creado_por
)
SELECT
  'Introducción a la Programación',
  'Curso/taller básico de programación para adultos',
  'programacion',
  'adultos',
  20,
  30,
  30,
  'aprobado',
  'c476dd23-7a6a-462d-a21d-2336e3d3be70'::uuid
WHERE NOT EXISTS (
  SELECT 1 FROM cursos_talleres
  WHERE unaccent(LOWER(nombre)) = unaccent(LOWER('Introducción a la Programación'))
);

-- 8.2 Curso/taller principal en_curso (conectado a clases, inscripción, asistencia y certificado)
INSERT INTO cursos_talleres (
  id, nombre, descripcion, area, dirigido_a,
  total_horas, cupos_totales, cupos_disponibles, estado, creado_por
)
VALUES (
  'a1b2c3d4-0001-4001-8001-000000000001'::uuid,
  'Robótica Educativa Base',
  'Curso/taller de robótica para pruebas integradas de flujo',
  'robotica',
  'adultos',
  16,
  20,
  19,
  'en_curso',
  'c476dd23-7a6a-462d-a21d-2336e3d3be70'::uuid
)
ON CONFLICT (id) DO UPDATE SET
  estado = 'en_curso',
  cupos_totales = 20,
  cupos_disponibles = 19,
  actualizado_en = NOW();

-- 8.3 Curso/taller en pendiente (editable y aprobable en cursos_talleres.test.js)
INSERT INTO cursos_talleres (
  id, nombre, descripcion, area, dirigido_a,
  total_horas, cupos_totales, cupos_disponibles, estado, creado_por
)
VALUES (
  'a1b2c3d4-0002-4002-8002-000000000002'::uuid,
  'Curso/taller Editable Seed',
  'Curso/taller en pendiente para pruebas de edición y aprobación',
  'electronica',
  'adultos',
  12,
  15,
  15,
  'pendiente',
  'c476dd23-7a6a-462d-a21d-2336e3d3be70'::uuid
)
ON CONFLICT (id) DO UPDATE SET
  estado = 'pendiente',
  cupos_totales = 15,
  cupos_disponibles = 15,
  actualizado_en = NOW();

-- ============================================================
-- 9. CLASES Y FACILITADORES POR CLASE
-- ============================================================
INSERT INTO clases (
  id, curso_taller_id, numero_clase, titulo, descripcion,
  fecha, hora_inicio, hora_fin, modalidad, institucion_id, enlace_acceso, estado
)
VALUES
  (
    'c11b2c3d-0001-4001-8001-000000000001'::uuid,
    'a1b2c3d4-0001-4001-8001-000000000001'::uuid,
    1,
    'Introducción a la Robótica',
    'Primera clase presencial del curso/taller',
    '2026-06-01',
    '09:00',
    '11:00',
    'presencial',
    '11a2b3c4-0001-4001-8001-000000000001'::uuid,
    NULL,
    'culminada'
  ),
  (
    'c11b2c3d-0002-4002-8002-000000000002'::uuid,
    'a1b2c3d4-0001-4001-8001-000000000001'::uuid,
    2,
    'Sensores y Actuadores',
    'Segunda clase virtual pendiente',
    '2026-06-08',
    '14:00',
    '16:00',
    'virtual',
    NULL,
    'https://meet.fundacite.gob.ve/robotica-clase-2',
    'pendiente'
  )
ON CONFLICT (id) DO UPDATE SET
  estado = EXCLUDED.estado,
  actualizado_en = NOW();

INSERT INTO clase_facilitadores (clase_id, facilitador_id)
VALUES
  ('c11b2c3d-0001-4001-8001-000000000001'::uuid, 'f4c11000-0001-4001-8001-000000000001'::uuid),
  ('c11b2c3d-0002-4002-8002-000000000002'::uuid, 'f4c11000-0001-4001-8001-000000000001'::uuid)
ON CONFLICT (clase_id, facilitador_id) DO NOTHING;

-- ============================================================
-- 10. INSCRIPCIONES (adulto tercero confirmado en curso/taller de adultos)
-- ============================================================
INSERT INTO inscripciones (
  id, curso_taller_id, usuario_id, menor_id, inscrito_por, estado
)
SELECT
  '1a1b2c3d-0001-4001-8001-000000000001'::uuid,
  'a1b2c3d4-0001-4001-8001-000000000001'::uuid,
  u.id,
  NULL,
  'c476dd23-7a6a-462d-a21d-2336e3d3be70'::uuid,
  'confirmado'
FROM usuarios u
WHERE u.cedula = '10200300'
ON CONFLICT (id) DO UPDATE SET
  estado = 'confirmado',
  actualizado_en = NOW();

-- ============================================================
-- 11. ASISTENCIAS (1 de 2 clases válidas = 50.00%)
-- ============================================================
INSERT INTO asistencias (
  id, inscripcion_id, clase_id, asistio, registrado_por
)
VALUES (
  'a51b2c3d-0001-4001-8001-000000000001'::uuid,
  '1a1b2c3d-0001-4001-8001-000000000001'::uuid,
  'c11b2c3d-0001-4001-8001-000000000001'::uuid,
  'asistio',
  'f4c11000-0001-4001-8001-000000000001'::uuid
)
ON CONFLICT (id) DO UPDATE SET
  asistio = 'asistio';

-- ============================================================
-- 12. CERTIFICADOS (porcentaje real = 50.00%)
-- ============================================================
INSERT INTO certificados (
  id, inscripcion_id, codigo_verificacion, emitido_por,
  porcentaje_asistencia, archivo_url, estado
)
VALUES (
  'ce1b2c3d-0001-4001-8001-000000000001'::uuid,
  '1a1b2c3d-0001-4001-8001-000000000001'::uuid,
  'CERT-TEST-0001',
  'c476dd23-7a6a-462d-a21d-2336e3d3be70'::uuid,
  50.00,
  'https://fundacite.gob.ve/certificados/CERT-TEST-0001.pdf',
  'emitido'
)
ON CONFLICT (id) DO UPDATE SET
  porcentaje_asistencia = 50.00,
  estado = 'emitido';

-- ============================================================
-- 13. NOTIFICACIONES
-- ============================================================
INSERT INTO notificaciones (
  id, usuario_id, curso_taller_id, tipo, mensaje, canal, destino, estado
)
VALUES (
  'f01b2c3d-0001-4001-8001-000000000001'::uuid,
  'd2ed4522-4fc4-4a88-a74c-04f86daeeb3e'::uuid,
  'a1b2c3d4-0001-4001-8001-000000000001'::uuid,
  'inscripcion_confirmada',
  'Tu inscripción al curso/taller Robótica Educativa Base fue confirmada',
  'correo',
  'participante_test@test.com',
  'pendiente'
)
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- 14. AUDITORÍA
-- ============================================================
INSERT INTO auditoria (
  id, usuario_id, accion, modulo, tabla_afectada, registro_id, ip, agente_usuario
)
VALUES (
  'a01b2c3d-0001-4001-8001-000000000001'::uuid,
  'c476dd23-7a6a-462d-a21d-2336e3d3be70'::uuid,
  'crear',
  'usuarios',
  'usuarios',
  'd2ed4522-4fc4-4a88-a74c-04f86daeeb3e'::uuid,
  '127.0.0.1',
  'seed_test'
)
ON CONFLICT (id) DO NOTHING;
