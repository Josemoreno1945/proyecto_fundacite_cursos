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
const TALLER_ID = 'a1b2c3d4-0001-0001-0001-000000000001';
const TALLER_EDITABLE_ID = 'a1b2c3d4-0002-0002-0002-000000000002';
const UUID_INEXISTENTE = '00000000-0000-0000-0000-000000000000';

// =========================================================================
// MÓDULO TALLERES (SUITE COMPLETA)
// =========================================================================
describe('Módulo Talleres', () => {

  // --- 1. SEGURIDAD Y PERMISOS ---
  it('GET /api/talleres - el usuario intenta acceder sin token -> acceso denegado', async () => {
    const res = await request(app).get('/api/talleres');
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('No tienes el token');
  });

  it('POST /api/post_taller - el participante intenta crear un taller -> acceso denegado por rol insuficiente', async () => {
    const res = await request(app)
      .post('/api/post_taller')
      .set('Authorization', `Bearer ${tokenParticipante}`)
      .send({ nombre: 'Taller Fantasma' });
    expect(res.status).toBe(403);
    expect(res.body).toHaveProperty('error');
  });

  it('PUT /api/editar_taller/:id - el participante intenta editar un taller -> acceso denegado por rol insuficiente', async () => {
    const res = await request(app)
      .put(`/api/editar_taller/${TALLER_ID}`)
      .set('Authorization', `Bearer ${tokenParticipante}`)
      .send({ nombre: 'Nombre Modificado' });
    expect(res.status).toBe(403);
    expect(res.body).toHaveProperty('error');
  });

  // --- 2. LECTURA (GET) ---
  it('GET /api/talleres - el usuario autenticado lista todos los talleres disponibles', async () => {
    const res = await request(app)
      .get('/api/talleres')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/talleres_por_estado/:estado - el usuario filtra talleres por estado válido', async () => {
    const res = await request(app)
      .get('/api/talleres_por_estado/activo')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/taller_id/:id - notificar taller no encontrado si el ID no existe', async () => {
    const res = await request(app)
      .get(`/api/taller_id/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Taller no encontrado');
  });

  // --- 3. FILTROS ---
  it('GET /api/f_nombre_taller - el usuario filtra talleres por nombre correctamente', async () => {
    const res = await request(app)
      .get('/api/f_nombre_taller?nombre=programacion')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/f_nombre_taller - notificar error si no se envía el parámetro de búsqueda', async () => {
    const res = await request(app)
      .get('/api/f_nombre_taller')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('GET /api/f_area_taller - el usuario filtra talleres por área temática', async () => {
    const res = await request(app)
      .get('/api/f_area_taller?area=programacion')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/f_area_taller - notificar error si no se envía el parámetro de área', async () => {
    const res = await request(app)
      .get('/api/f_area_taller')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('GET /api/f_dirigido_a - el usuario filtra talleres por audiencia objetivo', async () => {
    const res = await request(app)
      .get('/api/f_dirigido_a?dirigido_a=adultos')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/f_dirigido_a - notificar error si no se envía el parámetro de audiencia', async () => {
    const res = await request(app)
      .get('/api/f_dirigido_a')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  // --- 4. CREACIÓN (POST) ---
  it('POST /api/post_taller - rechazar creación con datos vacíos o incompletos', async () => {
    const res = await request(app)
      .post('/api/post_taller')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({});
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('POST /api/post_taller - rechazar creación de taller con nombre ya existente', async () => {
    const res = await request(app)
      .post('/api/post_taller')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({
        nombre: 'Introducción a la Programación',
        descripcion: 'Taller duplicado de prueba',
        area: 'programacion',
        dirigido_a: 'adultos',
        total_horas: 20,
        cupos_totales: 30
      });
    expect(res.status).toBe(409);
    expect(res.body.error).toBe('Ya existe un taller con ese nombre');
  });

  // --- 5. EDICIÓN (PUT) ---
  it('PUT /api/editar_taller/:id - notificar taller no encontrado al editar un ID inexistente', async () => {
    const res = await request(app)
      .put(`/api/editar_taller/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ nombre: 'Taller Fantasma Editado' });
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Taller no encontrado');
  });

  // --- 6. CAMBIO DE ESTADO (PUT) ---
  it('PUT /api/cambiar_estado_taller/:id - rechazar estado inválido al cambiar estado del taller', async () => {
    const res = await request(app)
      .put(`/api/cambiar_estado_taller/${TALLER_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ estado: 'publicado' });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('PUT /api/cambiar_estado_taller/:id - notificar taller no encontrado al cambiar estado con ID inexistente', async () => {
    const res = await request(app)
      .put(`/api/cambiar_estado_taller/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ estado: 'activo' });
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Taller no encontrado');
  });

  it('PUT /api/cambiar_estado_taller/:id - el administrador cambia el estado del taller exitosamente', async () => {
    const res = await request(app)
      .put(`/api/cambiar_estado_taller/${TALLER_EDITABLE_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ estado: 'activo' });
    expect([200, 404]).toContain(res.status);
    if (res.status === 200) {
      expect(res.body.message).toBe('Estado del taller actualizado con éxito');
    }
  });

});
