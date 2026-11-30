-- ============================================================
-- SEED DE DATOS PARA PRUEBAS AUTOMATIZADAS
-- Ejecutar: psql -U postgres -d fundacite_cursos -f seed_test.sql
-- ============================================================

-- ============================================================
-- 1. ROLES (necesarios para los usuarios)
-- ============================================================
INSERT INTO roles (nombre, descripcion, estado)
VALUES
  ('superadmin',    'Superadministrador del sistema', 'activo'),
  ('administrador', 'Administrador general',          'activo'),
  ('facilitador',   'Facilitador de talleres',        'activo'),
  ('participante',  'Participante de talleres',       'activo'),
  ('representante', 'Representante de menores',       'activo'),
  ('representante_institucional', 'Coordinador escolar', 'activo')
ON CONFLICT (nombre) DO NOTHING;

-- ============================================================
-- 2. PERMISOS (necesario: 'ver_usuarios' para test de duplicado)
-- ============================================================
INSERT INTO permisos (nombre, descripcion)
VALUES
  ('ver_usuarios',     'Permite listar y consultar usuarios'),
  ('crear_usuarios',   'Permite crear nuevos usuarios'),
  ('editar_usuarios',  'Permite editar usuarios existentes'),
  ('ver_talleres',     'Permite listar y consultar talleres'),
  ('crear_talleres',   'Permite crear nuevos talleres'),
  ('ver_inscripciones','Permite listar inscripciones'),
  ('gestionar_roles',  'Permite administrar roles del sistema')
ON CONFLICT (nombre) DO NOTHING;

-- ============================================================
-- 3. USUARIOS DE PRUEBA (con IDs fijos para los tests)
-- ============================================================

-- Superadmin (ID usado en todos los tokens de admin)
INSERT INTO usuarios (
  id,
  rol_id,
  nombre_usuario,
  cedula,
  primer_nombre,
  primer_apellido,
  sexo,
  nivel_instruccion,
  correo,
  contrasena,
  estado,
  usuario_protegido
)
SELECT
  'c476dd23-7a6a-462d-a21d-2336e3d3be70'::uuid,
  r.id,
  'superadmin',
  'V-00000001',
  'Super',
  'Admin',
  'masculino',
  'universitario',
  'superadmin@fundacite.gob.ve',
  '$2b$10$placeholder_hash_superadmin_fundacite_test',
  'activo',
  true
FROM roles r WHERE r.nombre = 'superadmin'
ON CONFLICT (id) DO NOTHING;

-- Participante de prueba (ID usado en tests de usuarios)
INSERT INTO usuarios (
  id,
  rol_id,
  nombre_usuario,
  cedula,
  primer_nombre,
  primer_apellido,
  sexo,
  nivel_instruccion,
  correo,
  contrasena,
  estado,
  usuario_protegido
)
SELECT
  'd2ed4522-4fc4-4a88-a74c-04f86daeeb3e'::uuid,
  r.id,
  'participante_test',
  'V-00000002',
  'Participante',
  'Test',
  'femenino',
  'bachiller',
  'participante_test@test.com',
  '$2b$10$placeholder_hash_participante_test_fundacite',
  'activo',
  false
FROM roles r WHERE r.nombre = 'participante'
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- 4. ESTADOS GEOGRÁFICOS (necesario: 'Lara' para test de duplicado)
-- ============================================================
INSERT INTO estados (nombre)
VALUES
  ('Lara'),
  ('Zulia'),
  ('Miranda'),
  ('Carabobo'),
  ('Aragua'),
  ('Bolívar'),
  ('Anzoátegui'),
  ('Mérida'),
  ('Táchira'),
  ('Sucre'),
  ('Monagas'),
  ('Falcón'),
  ('Portuguesa'),
  ('Barinas'),
  ('Apure'),
  ('Guárico'),
  ('Trujillo'),
  ('Yaracuy'),
  ('Cojedes'),
  ('Delta Amacuro'),
  ('Amazonas'),
  ('Nueva Esparta'),
  ('Vargas'),
  ('Distrito Capital')
ON CONFLICT DO NOTHING;

-- ============================================================
-- 5. TALLERES (necesario: 'Introducción a la Programación')
-- ============================================================
INSERT INTO talleres (
  nombre,
  descripcion,
  area,
  dirigido_a,
  total_horas,
  cupos_totales,
  cupos_disponibles,
  estado,
  creado_por
)
SELECT
  'Introducción a la Programación',
  'Taller básico de programación para adultos',
  'programacion',
  'adultos',
  20,
  30,
  30,
  'activo',
  'c476dd23-7a6a-462d-a21d-2336e3d3be70'::uuid
WHERE NOT EXISTS (
  SELECT 1 FROM talleres WHERE unaccent(LOWER(nombre)) = unaccent(LOWER('Introducción a la Programación'))
);
