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
    username: 'superadmin',
    rol: 'superadmin'
  },
  process.env.JWT_SECRET || 'secret',
  { expiresIn: '2h' }
);

const tokenParticipante = jwt.sign(
  {
    id: 'd2ed4522-4fc4-4a88-a74c-04f86daeeb3e',
    username: 'participante_test',
    rol: 'participante'
  },
  process.env.JWT_SECRET || 'secret',
  { expiresIn: '2h' }
);

// IDs reales de la base de datos para pruebas
const ASISTENCIA_ID = 'as1b2c3d-0001-0001-0001-000000000001';
const CLASE_ID = 'cl1b2c3d-0001-0001-0001-000000000001';
const INSCRIPCION_ID = 'in1b2c3d-0001-0001-0001-000000000001';
const UUID_INEXISTENTE = '00000000-0000-0000-0000-000000000000';

// =========================================================================
// MÓDULO ASISTENCIAS (SUITE COMPLETA)
// =========================================================================
describe('Módulo Asistencias', () => {

  // --- 1. SEGURIDAD Y PERMISOS ---
  it('GET /api/asistencia_id/:id - el usuario intenta acceder sin token -> acceso denegado', async () => {
    const res = await request(app).get(`/api/asistencia_id/${ASISTENCIA_ID}`);
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('No tienes el token');
  });

  it('GET /api/asistencias_por_clase/:clase_id - el participante intenta listar asistencias por clase -> acceso denegado por rol insuficiente', async () => {
    const res = await request(app)
      .get(`/api/asistencias_por_clase/${CLASE_ID}`)
      .set('Authorization', `Bearer ${tokenParticipante}`);
    expect(res.status).toBe(403);
    expect(res.body).toHaveProperty('error');
  });

  it('POST /api/post_asistencia - el participante intenta registrar una asistencia -> acceso denegado por rol insuficiente', async () => {
    const res = await request(app)
      .post('/api/post_asistencia')
      .set('Authorization', `Bearer ${tokenParticipante}`)
      .send({ clase_id: CLASE_ID, inscripcion_id: INSCRIPCION_ID, asistio: 'asistio' });
    expect(res.status).toBe(403);
    expect(res.body).toHaveProperty('error');
  });

  it('PUT /api/editar_asistencia/:id - el participante intenta editar una asistencia -> acceso denegado por rol insuficiente', async () => {
    const res = await request(app)
      .put(`/api/editar_asistencia/${ASISTENCIA_ID}`)
      .set('Authorization', `Bearer ${tokenParticipante}`)
      .send({ asistio: 'no_asistio' });
    expect(res.status).toBe(403);
    expect(res.body).toHaveProperty('error');
  });

  // --- 2. LECTURA (GET) ---
  it('GET /api/asistencia_id/:id - notificar asistencia no encontrada si el ID no existe', async () => {
    const res = await request(app)
      .get(`/api/asistencia_id/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Registro de asistencia no encontrado');
  });

  it('GET /api/asistencias_por_clase/:clase_id - notificar clase no encontrada si el ID no existe', async () => {
    const res = await request(app)
      .get(`/api/asistencias_por_clase/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Clase no encontrada');
  });

  it('GET /api/asistencias_por_inscripcion/:inscripcion_id - notificar inscripción no encontrada si el ID no existe', async () => {
    const res = await request(app)
      .get(`/api/asistencias_por_inscripcion/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Inscripción no encontrada');
  });

  it('GET /api/asistencia_clase_inscripcion/:clase_id/:inscripcion_id - notificar asistencia no encontrada con IDs inexistentes', async () => {
    const res = await request(app)
      .get(`/api/asistencia_clase_inscripcion/${UUID_INEXISTENTE}/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect([404]).toContain(res.status);
    expect(res.body).toHaveProperty('error');
  });

  // --- 3. FILTROS ---
  it('GET /api/f_asistencia_estado - notificar error si no se envían los parámetros requeridos', async () => {
    const res = await request(app)
      .get('/api/f_asistencia_estado')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('GET /api/f_asistencia_estado - el administrador filtra asistencias por clase y estado', async () => {
    const res = await request(app)
      .get(`/api/f_asistencia_estado?clase_id=${CLASE_ID}&asistio=asistio`)
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect([200, 404]).toContain(res.status);
    if (res.status === 200) {
      expect(Array.isArray(res.body)).toBe(true);
    }
  });

  // --- 4. CREACIÓN (POST) ---
  it('POST /api/post_asistencia - rechazar registro con datos vacíos', async () => {
    const res = await request(app)
      .post('/api/post_asistencia')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({});
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('POST /api/post_asistencia - rechazar registro si la clase_id no existe', async () => {
    const res = await request(app)
      .post('/api/post_asistencia')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({
        clase_id: UUID_INEXISTENTE,
        inscripcion_id: INSCRIPCION_ID,
        asistio: 'asistio'
      });
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Clase no encontrada');
  });

  it('POST /api/post_asistencia - rechazar registro si la inscripcion_id no existe', async () => {
    const res = await request(app)
      .post('/api/post_asistencia')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({
        clase_id: CLASE_ID,
        inscripcion_id: UUID_INEXISTENTE,
        asistio: 'asistio'
      });
    expect([404]).toContain(res.status);
    expect(res.body).toHaveProperty('error');
  });

  // --- 5. EDICIÓN (PUT) ---
  it('PUT /api/editar_asistencia/:id - rechazar edición si se envían datos vacíos', async () => {
    const res = await request(app)
      .put(`/api/editar_asistencia/${ASISTENCIA_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({});
    expect([400, 404]).toContain(res.status);
    expect(res.body).toHaveProperty('error');
  });

  it('PUT /api/editar_asistencia/:id - notificar asistencia no encontrada al editar un ID inexistente', async () => {
    const res = await request(app)
      .put(`/api/editar_asistencia/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ asistio: 'asistio' });
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Registro de asistencia no encontrado');
  });

});
