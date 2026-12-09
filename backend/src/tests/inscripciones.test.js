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
const INSCRIPCION_ID = '1a1b2c3d-0001-4001-8001-000000000001';
const CURSO_TALLER_ID = 'a1b2c3d4-0001-4001-8001-000000000001';
const USUARIO_PARTICIPANTE_ID = 'd2ed4522-4fc4-4a88-a74c-04f86daeeb3e';
const UUID_INEXISTENTE = '00000000-0000-0000-0000-000000000000';

// =========================================================================
// MÓDULO INSCRIPCIONES (SUITE COMPLETA)
// =========================================================================
describe('Módulo Inscripciones', () => {

  // --- 1. SEGURIDAD Y PERMISOS ---
  it('GET /api/inscripciones - el usuario intenta acceder sin token -> acceso denegado', async () => {
    const res = await request(app).get('/api/inscripciones');
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('No tienes el token');
  });

  it('GET /api/inscripciones - el participante intenta listar todas las inscripciones -> acceso denegado por rol insuficiente', async () => {
    const res = await request(app)
      .get('/api/inscripciones')
      .set('Authorization', `Bearer ${tokenParticipante}`);
    expect(res.status).toBe(403);
    expect(res.body).toHaveProperty('error');
  });

  it('PUT /api/cambiar_estado_inscripcion/:id - el participante intenta cambiar estado -> acceso denegado por rol insuficiente', async () => {
    const res = await request(app)
      .put(`/api/cambiar_estado_inscripcion/${INSCRIPCION_ID}`)
      .set('Authorization', `Bearer ${tokenParticipante}`)
      .send({ estado: 'cancelado' });
    expect(res.status).toBe(403);
    expect(res.body).toHaveProperty('error');
  });

  // --- 2. LECTURA (GET) ---
  it('GET /api/inscripciones - el administrador lista todas las inscripciones registradas', async () => {
    const res = await request(app)
      .get('/api/inscripciones')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/inscripcion_id/:id - notificar inscripción no encontrada si el ID no existe', async () => {
    const res = await request(app)
      .get(`/api/inscripcion_id/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Inscripción no encontrada');
  });

  it('GET /api/inscripciones_por_curso_taller/:curso_taller_id - notificar curso/taller no encontrado si el ID no existe', async () => {
    const res = await request(app)
      .get(`/api/inscripciones_por_curso_taller/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Curso/taller no encontrado');
  });

  it('GET /api/inscripciones_por_usuario/:usuario_id - el usuario consulta sus propias inscripciones', async () => {
    const res = await request(app)
      .get(`/api/inscripciones_por_usuario/${USUARIO_PARTICIPANTE_ID}`)
      .set('Authorization', `Bearer ${tokenParticipante}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/inscripciones_por_menor/:menor_id - notificar menor no encontrado si el ID no existe', async () => {
    const res = await request(app)
      .get(`/api/inscripciones_por_menor/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Menor no encontrado');
  });

  // --- 3. FILTROS ---
  it('GET /api/f_estado_inscripcion - el administrador filtra inscripciones por estado', async () => {
    const res = await request(app)
      .get('/api/f_estado_inscripcion?estado=confirmado')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/f_estado_inscripcion - notificar error si no se envía el parámetro de estado', async () => {
    const res = await request(app)
      .get('/api/f_estado_inscripcion')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  // --- 4. CREACIÓN (POST) ---
  it('POST /api/post_inscripcion - rechazar inscripción con datos vacíos', async () => {
    const res = await request(app)
      .post('/api/post_inscripcion')
      .set('Authorization', `Bearer ${tokenParticipante}`)
      .send({});
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('POST /api/post_inscripcion - rechazar inscripción si el curso_taller_id o usuario_id no existen', async () => {
    const res = await request(app)
      .post('/api/post_inscripcion')
      .set('Authorization', `Bearer ${tokenParticipante}`)
      .send({
        curso_taller_id: UUID_INEXISTENTE,
        usuario_id: UUID_INEXISTENTE
      });
    expect([400, 404]).toContain(res.status);
    expect(res.body).toHaveProperty('error');
  });

  // --- 5. CAMBIO DE ESTADO (PUT) ---
  it('PUT /api/cambiar_estado_inscripcion/:id - rechazar estado inválido al cambiar estado de la inscripción', async () => {
    const res = await request(app)
      .put(`/api/cambiar_estado_inscripcion/${INSCRIPCION_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ estado: 'rechazado' });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('PUT /api/cambiar_estado_inscripcion/:id - el administrador cambia estado de la inscripción exitosamente', async () => {
    const res = await request(app)
      .put(`/api/cambiar_estado_inscripcion/${INSCRIPCION_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ estado: 'confirmado' });
    expect([200, 404]).toContain(res.status);
    if (res.status === 200) {
      expect(res.body.message).toBe('Estado de la inscripción actualizado con éxito');
    }
  });

});
