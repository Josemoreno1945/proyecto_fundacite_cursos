import { describe, it, expect } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../app.js';
import { pool } from '../db.js';

// =========================================================================
// TOKENS DE AUTENTICACIÓN
// =========================================================================
const tokenAdmin = jwt.sign(
  {
    id: 'c476dd23-7a6a-462d-a21d-2336e3d3be70',
    cedula: '31242343',
    rol: 'superadmin'
  },
  process.env.JWT_SECRET || 'secret',
  { expiresIn: '2h' }
);

const tokenParticipante = jwt.sign(
  {
    id: 'd2ed4522-4fc4-4a88-a74c-04f86daeeb3e',
    cedula: '20000002',
    rol: 'participante'
  },
  process.env.JWT_SECRET || 'secret',
  { expiresIn: '2h' }
);

// IDs reales de la base de datos para pruebas
const USUARIO_SUPERADMIN_ID = 'c476dd23-7a6a-462d-a21d-2336e3d3be70';
const USUARIO_PARTICIPANTE_ID = 'd2ed4522-4fc4-4a88-a74c-04f86daeeb3e';
const UUID_INEXISTENTE = '00000000-0000-0000-0000-000000000000';

// =========================================================================
// MÓDULO USUARIOS (SUITE COMPLETA)
// =========================================================================
describe('Módulo Usuarios', () => {

  // --- 1. SEGURIDAD Y PERMISOS ---
  it('GET /api/usuarios - el usuario intenta acceder sin token -> acceso denegado', async () => {
    const res = await request(app).get('/api/usuarios');
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('No tienes el token');
  });

  it('GET /api/usuarios - solo el administrador puede listar usuarios -> acceso denegado a no administrador', async () => {
    const res = await request(app)
      .get('/api/usuarios')
      .set('Authorization', `Bearer ${tokenParticipante}`);
    expect(res.status).toBe(403);
    expect(res.body).toHaveProperty('error');
  });

  it('POST /api/post_usuario - el participante intenta crear un usuario -> acceso denegado por rol insuficiente', async () => {
    const res = await request(app)
      .post('/api/post_usuario')
      .set('Authorization', `Bearer ${tokenParticipante}`)
      .send({ cedula: '12345678' });
    expect(res.status).toBe(403);
    expect(res.body).toHaveProperty('error');
  });

  // --- 2. LECTURA (GET) ---
  it('GET /api/usuarios - el administrador lista todos los usuarios registrados', async () => {
    const res = await request(app)
      .get('/api/usuarios')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it('GET /api/usuarios_activos - el administrador lista únicamente los usuarios activos', async () => {
    const res = await request(app)
      .get('/api/usuarios_activos')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/usuarios_inactivos - el administrador lista únicamente los usuarios inactivos', async () => {
    const res = await request(app)
      .get('/api/usuarios_inactivos')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/usuarios_en_sesion - el usuario autenticado obtiene sus propios datos de sesión', async () => {
    const res = await request(app)
      .get('/api/usuarios_en_sesion')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('id');
  });

  it('GET /api/usuarios_id/:id - el administrador obtiene los datos de un usuario por su ID', async () => {
    const res = await request(app)
      .get(`/api/usuarios_id/${USUARIO_SUPERADMIN_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('id');
  });

  it('GET /api/usuarios_id/:id - notificar usuario no encontrado si el ID no existe', async () => {
    const res = await request(app)
      .get(`/api/usuarios_id/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Usuario no encontrado');
  });

  // --- 3. FILTROS ---
  it('GET /api/f_nombre - el administrador filtra usuarios por coincidencia de nombre o apellido', async () => {
    const res = await request(app)
      .get('/api/f_nombre?nombre=a')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/f_nombre - notificar error si no se envía el parámetro de nombre', async () => {
    const res = await request(app)
      .get('/api/f_nombre')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('GET /api/f_nombre - rechazar estado inválido en el filtro opcional', async () => {
    const res = await request(app)
      .get('/api/f_nombre?nombre=a&estado=suspendido')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('GET /api/f_cedula - el administrador filtra usuarios por coincidencia de cédula', async () => {
    const res = await request(app)
      .get('/api/f_cedula?cedula=1020')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/f_cedula - notificar error si no se envía el parámetro de búsqueda', async () => {
    const res = await request(app)
      .get('/api/f_cedula')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('GET /api/usuario_por_cedula/:cedula - el administrador obtiene un usuario por cédula exacta', async () => {
    const res = await request(app)
      .get('/api/usuario_por_cedula/10200300')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect([200, 404]).toContain(res.status);
  });

  it('GET /api/f_correo - el administrador filtra usuarios por correo electrónico', async () => {
    const res = await request(app)
      .get('/api/f_correo?correo=admin')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/f_correo - notificar error si no se envía el parámetro de correo', async () => {
    const res = await request(app)
      .get('/api/f_correo')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('GET /api/f_rol - el administrador filtra usuarios por rol', async () => {
    const res = await request(app)
      .get('/api/f_rol?nombre=participante')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  // --- 4. CREACIÓN (POST) ---
  it('POST /api/post_usuario - rechazar registro con datos vacíos', async () => {
    const res = await request(app)
      .post('/api/post_usuario')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({});
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('POST /api/post_usuario - rechazar registro de usuario con cédula duplicada', async () => {
    const res = await request(app)
      .post('/api/post_usuario')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({
        cedula: '10200300',
        primer_nombre: 'Test',
        primer_apellido: 'Duplicado',
        sexo: 'masculino',
        nivel_instruccion: 'bachiller',
        estado: 'activo',
        correo: 'cedula_duplicada@test.com',
        contrasena: 'Clave1234!',
        rol_id: '19a0c8be-eec3-42e5-a344-08a17c46df9a'
      });
    expect([409]).toContain(res.status);
    expect(res.body).toHaveProperty('error');
  });

  // --- 5. EDICIÓN (PUT) ---
  it('PUT /api/editar_usuario/:id - rechazar edición si se envían campos vacíos', async () => {
    const res = await request(app)
      .put(`/api/editar_usuario/${USUARIO_PARTICIPANTE_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({});
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('PUT /api/editar_usuario/:id - notificar usuario no encontrado al editar un ID inexistente', async () => {
    const res = await request(app)
      .put(`/api/editar_usuario/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ correo: 'fantasma@test.com' });
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Usuario no encontrado');
  });

  it('PUT /api/editar_usuario/:id - el administrador actualiza el correo de un usuario exitosamente', async () => {
    const res = await request(app)
      .put(`/api/editar_usuario/${USUARIO_PARTICIPANTE_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ correo: 'participante_test_actualizado@test.com' });
    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Usuario actualizado con éxito');
    expect(res.body).toHaveProperty('datos');
  });

  // --- 6. CAMBIO DE ESTADO (PUT) ---
  it('PUT /api/cambiar_estado_usuario/:id - rechazar estado inválido al cambiar estado del usuario', async () => {
    const res = await request(app)
      .put(`/api/cambiar_estado_usuario/${USUARIO_PARTICIPANTE_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ estado: 'suspendido' });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('PUT /api/cambiar_estado_usuario/:id - el administrador cambia el estado del usuario exitosamente', async () => {
    const res = await request(app)
      .put(`/api/cambiar_estado_usuario/${USUARIO_PARTICIPANTE_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ estado: 'activo' });
    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Estado del usuario actualizado con éxito');
  });

  // --- 7. REGISTRO PÚBLICO ---
  it('POST /api/validar_registro - rechazar teléfono con letras en paso 2', async () => {
    const res = await request(app)
      .post('/api/validar_registro')
      .send({ paso: 2, correo: 'prueba_tel@test.com', telefono: '41414124sss' });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('POST /api/validar_registro - rechazar rol superadmin en paso 3', async () => {
    const res = await request(app)
      .post('/api/validar_registro')
      .send({ paso: 3, rol_id: '19a0c8be-eec3-42e5-a344-08a17c46df9a' });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('PUT /api/editar_usuario/:id - rechazar teléfono inválido con letras', async () => {
    const res = await request(app)
      .put(`/api/editar_usuario/${USUARIO_PARTICIPANTE_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ telefono: '41414124sss' });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('POST /api/post_usuario - rechazar creación de usuario con rol superadmin', async () => {
    const res = await request(app)
      .post('/api/post_usuario')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({
        cedula: '98765432',
        primer_nombre: 'Nuevo',
        primer_apellido: 'Admin',
        sexo: 'masculino',
        nivel_instruccion: 'universitario',
        estado: 'activo',
        correo: 'nuevo_superadmin@test.com',
        contrasena: 'Clave1234!',
        rol_id: '19a0c8be-eec3-42e5-a344-08a17c46df9a',
      });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('POST /api/validar_registro - rechazar paso con propiedad de prototipo sin caer en 500', async () => {
    const res = await request(app)
      .post('/api/validar_registro')
      .send({ paso: 'toString' });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('POST /api/validar_registro - no omitir validación de BD cuando paso llega como string "1"', async () => {
    const res = await request(app)
      .post('/api/validar_registro')
      .send({
        paso: '1',
        primer_nombre: 'Carlos',
        primer_apellido: 'Prueba',
        cedula: '10200300',
        sexo: 'masculino',
        nivel_instruccion: 'bachiller',
      });
    expect(res.status).toBe(409);
    expect(res.body).toHaveProperty('error');
  });

  it('POST /api/validar_registro - rechazar rol superadmin cuando paso llega como string "3"', async () => {
    const res = await request(app)
      .post('/api/validar_registro')
      .send({ paso: '3', rol_id: '19a0c8be-eec3-42e5-a344-08a17c46df9a' });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('GET /api/usuarios_en_sesion - rechazar token válido de usuario inactivo en BD', async () => {
    const cedula_tmp = `${Date.now()}`.slice(-10);
    const { rows } = await pool.query(
      `INSERT INTO usuarios (rol_id, cedula, primer_nombre, primer_apellido, sexo, nivel_instruccion, correo, contrasena, estado)
       VALUES ('d2ed4522-4fc4-4a88-a74c-04f86daeeb3e', $1, 'Inactivo', 'Prueba', 'otro', 'bachiller', $2, 'hash_tmp', 'inactivo')
       RETURNING id`,
      [cedula_tmp, `inactivo_${cedula_tmp}@test.com`]
    );
    const id_tmp = rows[0].id;
    try {
      const token_inactivo = jwt.sign(
        { id: id_tmp, cedula: cedula_tmp, rol: 'participante' },
        process.env.JWT_SECRET || 'secret',
        { expiresIn: '1h' }
      );
      const res = await request(app)
        .get('/api/usuarios_en_sesion')
        .set('Authorization', `Bearer ${token_inactivo}`);
      expect(res.status).toBe(403);
      expect(res.body.error).toBe('Tu cuenta se encuentra inactiva. Contacta al administrador');
    } finally {
      await pool.query('DELETE FROM usuarios WHERE id = $1', [id_tmp]);
    }
  });

  it('PUT /api/cambiar_estado_usuario/:id - rechazar autocambio de estado del usuario en sesión', async () => {
    const res = await request(app)
      .put(`/api/cambiar_estado_usuario/${USUARIO_SUPERADMIN_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ estado: 'activo' });
    expect(res.status).toBe(403);
    expect(res.body).toHaveProperty('error');
  });

  it('db.js - pg.Pool registra listener para evento error', () => {
    expect(pool.listenerCount('error')).toBeGreaterThan(0);
  });

  it('POST /api/registro - rechazar registro público con datos incompletos', async () => {
    const res = await request(app)
      .post('/api/registro')
      .send({});
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

});
