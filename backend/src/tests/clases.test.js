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
const CLASE_ID = 'cl1b2c3d-0001-0001-0001-000000000001';
const CLASE_EDITABLE_ID = 'cl1b2c3d-0002-0002-0002-000000000002';
const TALLER_ID = 'a1b2c3d4-0001-0001-0001-000000000001';
const FACILITADOR_ID = 'c476dd23-7a6a-462d-a21d-2336e3d3be70';
const UUID_INEXISTENTE = '00000000-0000-0000-0000-000000000000';

// =========================================================================
// MÓDULO CLASES (SUITE COMPLETA)
// =========================================================================
describe('Módulo Clases', () => {

  // --- 1. SEGURIDAD Y PERMISOS ---
  it('GET /api/clases - el usuario intenta acceder sin token -> acceso denegado', async () => {
    const res = await request(app).get('/api/clases');
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('No tienes el token');
  });

  it('POST /api/post_clases - el participante intenta crear una clase -> acceso denegado por rol insuficiente', async () => {
    const res = await request(app)
      .post('/api/post_clases')
      .set('Authorization', `Bearer ${tokenParticipante}`)
      .send({ titulo: 'Clase Test' });
    expect(res.status).toBe(403);
    expect(res.body).toHaveProperty('error');
  });

  it('POST /api/asignar_facilitador/:clase_id/:facilitador_id - el participante intenta asignar facilitador -> acceso denegado', async () => {
    const res = await request(app)
      .post(`/api/asignar_facilitador/${CLASE_ID}/${FACILITADOR_ID}`)
      .set('Authorization', `Bearer ${tokenParticipante}`);
    expect(res.status).toBe(403);
    expect(res.body).toHaveProperty('error');
  });

  // --- 2. LECTURA (GET) ---
  it('GET /api/clases - el usuario autenticado lista todas las clases', async () => {
    const res = await request(app)
      .get('/api/clases')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/clases_id/:id - notificar clase no encontrada si el ID no existe', async () => {
    const res = await request(app)
      .get(`/api/clases_id/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Clase no encontrada');
  });

  it('GET /api/clases_por_taller/:taller_id - notificar taller no encontrado si el ID del taller no existe', async () => {
    const res = await request(app)
      .get(`/api/clases_por_taller/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Taller no encontrado');
  });

  it('GET /api/clases_por_estado/:estado - el usuario lista clases filtradas por estado', async () => {
    const res = await request(app)
      .get('/api/clases_por_estado/pendiente')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/facilitadores_de_clase/:clase_id - notificar clase no encontrada si el ID no existe', async () => {
    const res = await request(app)
      .get(`/api/facilitadores_de_clase/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Clase no encontrada');
  });

  // --- 3. FILTROS ---
  it('GET /api/f_titulo_clase - el usuario filtra clases por coincidencia de título', async () => {
    const res = await request(app)
      .get('/api/f_titulo_clase?titulo=introduccion')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/f_titulo_clase - notificar error si no se envía el parámetro de búsqueda', async () => {
    const res = await request(app)
      .get('/api/f_titulo_clase')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  // --- 4. CREACIÓN (POST) ---
  it('POST /api/post_clases - rechazar creación con datos vacíos', async () => {
    const res = await request(app)
      .post('/api/post_clases')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({});
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('POST /api/post_clases - rechazar creación si el taller_id no existe', async () => {
    const res = await request(app)
      .post('/api/post_clases')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({
        taller_id: UUID_INEXISTENTE,
        numero_clase: 1,
        titulo: 'Clase de Prueba',
        fecha: '2025-06-01',
        hora_inicio: '09:00',
        hora_fin: '11:00',
        modalidad: 'presencial'
      });
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Taller no encontrado');
  });

  // --- 5. EDICIÓN (PUT) ---
  it('PUT /api/editar_clase/:id - rechazar edición si se envían campos vacíos', async () => {
    const res = await request(app)
      .put(`/api/editar_clase/${CLASE_EDITABLE_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({});
    expect([400, 403, 404]).toContain(res.status);
    expect(res.body).toHaveProperty('error');
  });

  it('PUT /api/editar_clase/:id - notificar clase no encontrada al editar un ID inexistente', async () => {
    const res = await request(app)
      .put(`/api/editar_clase/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ titulo: 'Clase Fantasma' });
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Clase no encontrada');
  });

  // --- 6. CAMBIO DE ESTADO (PUT) ---
  it('PUT /api/cambiar_estado_clase/:id - rechazar estado inválido al cambiar estado de la clase', async () => {
    const res = await request(app)
      .put(`/api/cambiar_estado_clase/${CLASE_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ estado: 'suspendida' });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('PUT /api/cambiar_estado_clase/:id - notificar clase no encontrada al cambiar estado con ID inexistente', async () => {
    const res = await request(app)
      .put(`/api/cambiar_estado_clase/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ estado: 'en_curso' });
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Clase no encontrada');
  });

});
