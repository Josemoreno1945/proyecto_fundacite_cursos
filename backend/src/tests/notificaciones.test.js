import { describe, it, expect } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../app.js';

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
const NOTIFICACION_ID = 'f01b2c3d-0001-4001-8001-000000000001';
const USUARIO_ADMIN_ID = 'c476dd23-7a6a-462d-a21d-2336e3d3be70';
const CURSO_TALLER_ID = 'a1b2c3d4-0001-4001-8001-000000000001';
const UUID_INEXISTENTE = '00000000-0000-0000-0000-000000000000';

// =========================================================================
// MÓDULO NOTIFICACIONES (SUITE COMPLETA)
// =========================================================================
describe('Módulo Notificaciones', () => {

  // --- 1. SEGURIDAD Y PERMISOS ---
  it('GET /api/notificaciones - el usuario intenta acceder sin token -> acceso denegado', async () => {
    const res = await request(app).get('/api/notificaciones');
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('No tienes el token');
  });

  it('GET /api/notificaciones - el participante intenta listar todas las notificaciones -> acceso denegado por rol insuficiente', async () => {
    const res = await request(app)
      .get('/api/notificaciones')
      .set('Authorization', `Bearer ${tokenParticipante}`);
    expect(res.status).toBe(403);
    expect(res.body).toHaveProperty('error');
  });

  it('POST /api/post_notificacion - el participante intenta crear una notificación -> acceso denegado por rol insuficiente', async () => {
    const res = await request(app)
      .post('/api/post_notificacion')
      .set('Authorization', `Bearer ${tokenParticipante}`)
      .send({ usuario_id: USUARIO_ADMIN_ID });
    expect(res.status).toBe(403);
    expect(res.body).toHaveProperty('error');
  });

  // --- 2. LECTURA (GET) ---
  it('GET /api/notificaciones - el administrador lista todas las notificaciones', async () => {
    const res = await request(app)
      .get('/api/notificaciones')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/notificaciones_pendientes - el administrador lista notificaciones pendientes de envío', async () => {
    const res = await request(app)
      .get('/api/notificaciones_pendientes')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/notificaciones_propias - el usuario autenticado consulta sus propias notificaciones', async () => {
    const res = await request(app)
      .get('/api/notificaciones_propias')
      .set('Authorization', `Bearer ${tokenParticipante}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/notificacion_id/:id - notificar notificación no encontrada si el ID no existe', async () => {
    const res = await request(app)
      .get(`/api/notificacion_id/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Notificación no encontrada');
  });

  it('GET /api/notificaciones_por_usuario/:usuario_id - notificar usuario no encontrado si el ID no existe', async () => {
    const res = await request(app)
      .get(`/api/notificaciones_por_usuario/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Usuario no encontrado');
  });

  // --- 3. FILTROS ---
  it('GET /api/f_notificaciones_canal - el administrador filtra notificaciones por canal', async () => {
    const res = await request(app)
      .get('/api/f_notificaciones_canal?canal=correo')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/f_notificaciones_canal - notificar error si no se envía el parámetro de canal', async () => {
    const res = await request(app)
      .get('/api/f_notificaciones_canal')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  // --- 4. CREACIÓN (POST) ---
  it('POST /api/post_notificacion - rechazar creación con datos vacíos', async () => {
    const res = await request(app)
      .post('/api/post_notificacion')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({});
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('POST /api/post_notificacion - rechazar creación si el usuario_id no existe', async () => {
    const res = await request(app)
      .post('/api/post_notificacion')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({
        usuario_id: UUID_INEXISTENTE,
        curso_taller_id: CURSO_TALLER_ID,
        tipo: 'inscripcion_confirmada',
        mensaje: 'Mensaje de prueba',
        canal: 'correo',
        destino: 'test@test.com'
      });
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Usuario no encontrado');
  });

  it('POST /api/post_notificacion - rechazar creación si el curso_taller_id no existe', async () => {
    const res = await request(app)
      .post('/api/post_notificacion')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({
        usuario_id: USUARIO_ADMIN_ID,
        curso_taller_id: UUID_INEXISTENTE,
        tipo: 'inscripcion_confirmada',
        mensaje: 'Mensaje de prueba',
        canal: 'correo',
        destino: 'test@test.com'
      });
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Curso/taller no encontrado');
  });

  // --- 5. ACTUALIZAR ESTADO (PUT) ---
  it('PUT /api/notificacion_enviada/:id - notificar notificación no encontrada al marcar como enviada con ID inexistente', async () => {
    const res = await request(app)
      .put(`/api/notificacion_enviada/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Notificación no encontrada');
  });

  it('PUT /api/notificacion_fallida/:id - notificar notificación no encontrada al marcar como fallida con ID inexistente', async () => {
    const res = await request(app)
      .put(`/api/notificacion_fallida/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Notificación no encontrada');
  });

});
