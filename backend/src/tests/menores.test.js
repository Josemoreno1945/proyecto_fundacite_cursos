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

const tokenRepresentante = jwt.sign(
  {
    id: 'd2ed4522-4fc4-4a88-a74c-04f86daeeb3e',
    username: 'representante_test',
    rol: 'representante'
  },
  process.env.JWT_SECRET || 'secret',
  { expiresIn: '2h' }
);

const tokenParticipante = jwt.sign(
  {
    id: 'f3ed4522-4fc4-4a88-a74c-04f86daeeb3e',
    username: 'participante_test',
    rol: 'participante'
  },
  process.env.JWT_SECRET || 'secret',
  { expiresIn: '2h' }
);

// IDs reales de la base de datos para pruebas
const MENOR_ID = 'mn1b2c3d-0001-0001-0001-000000000001';
const MENOR_EDITABLE_ID = 'mn1b2c3d-0002-0002-0002-000000000002';
const REPRESENTANTE_ID = 'd2ed4522-4fc4-4a88-a74c-04f86daeeb3e';
const UUID_INEXISTENTE = '00000000-0000-0000-0000-000000000000';

// =========================================================================
// MÓDULO MENORES (SUITE COMPLETA)
// =========================================================================
describe('Módulo Menores', () => {

  // --- 1. SEGURIDAD Y PERMISOS ---
  it('GET /api/menores - el usuario intenta acceder sin token -> acceso denegado', async () => {
    const res = await request(app).get('/api/menores');
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('No tienes el token');
  });

  it('GET /api/menores - el participante intenta listar todos los menores -> acceso denegado por rol insuficiente', async () => {
    const res = await request(app)
      .get('/api/menores')
      .set('Authorization', `Bearer ${tokenParticipante}`);
    expect(res.status).toBe(403);
    expect(res.body).toHaveProperty('error');
  });

  it('GET /api/f_nombre_menor - el participante intenta usar filtros administrativos -> acceso denegado', async () => {
    const res = await request(app)
      .get('/api/f_nombre_menor?nombre=juan')
      .set('Authorization', `Bearer ${tokenParticipante}`);
    expect(res.status).toBe(403);
    expect(res.body).toHaveProperty('error');
  });

  // --- 2. LECTURA (GET) ---
  it('GET /api/menores - el administrador lista todos los menores registrados', async () => {
    const res = await request(app)
      .get('/api/menores')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/menores_activos - el administrador lista únicamente los menores activos', async () => {
    const res = await request(app)
      .get('/api/menores_activos')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/menores_inactivos - el administrador lista únicamente los menores inactivos', async () => {
    const res = await request(app)
      .get('/api/menores_inactivos')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/menores_propios - el representante obtiene los menores registrados bajo su cuenta', async () => {
    const res = await request(app)
      .get('/api/menores_propios')
      .set('Authorization', `Bearer ${tokenRepresentante}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/menor_id/:id - notificar menor no encontrado si el ID no existe', async () => {
    const res = await request(app)
      .get(`/api/menor_id/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Menor no encontrado');
  });

  it('GET /api/menores_por_representante/:representante_id - notificar usuario no encontrado si el ID no existe', async () => {
    const res = await request(app)
      .get(`/api/menores_por_representante/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Usuario no encontrado');
  });

  // --- 3. FILTROS ---
  it('GET /api/f_nombre_menor - el administrador filtra menores por coincidencia de nombre', async () => {
    const res = await request(app)
      .get('/api/f_nombre_menor?nombre=juan')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/f_nombre_menor - notificar error si no se envía el parámetro de búsqueda', async () => {
    const res = await request(app)
      .get('/api/f_nombre_menor')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  // --- 4. CREACIÓN (POST) ---
  it('POST /api/post_menor - rechazar registro con datos vacíos', async () => {
    const res = await request(app)
      .post('/api/post_menor')
      .set('Authorization', `Bearer ${tokenRepresentante}`)
      .send({});
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('POST /api/post_menor - rechazar registro si el representante_id no existe', async () => {
    const res = await request(app)
      .post('/api/post_menor')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({
        primer_nombre: 'NinoTest',
        primer_apellido: 'PruebaTest',
        fecha_nacimiento: '2015-05-10',
        sexo: 'masculino',
        grado_escolar: '3er_Grado',
        representante_id: UUID_INEXISTENTE
      });
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Usuario no encontrado');
  });

  // --- 5. EDICIÓN (PUT) ---
  it('PUT /api/editar_menor/:id - rechazar edición si se envían campos vacíos', async () => {
    const res = await request(app)
      .put(`/api/editar_menor/${MENOR_EDITABLE_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({});
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('PUT /api/editar_menor/:id - notificar menor no encontrado al editar un ID inexistente', async () => {
    const res = await request(app)
      .put(`/api/editar_menor/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ primer_nombre: 'NombreFantasma' });
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Menor no encontrado');
  });

  // --- 6. CAMBIO DE ESTADO (PUT) ---
  it('PUT /api/cambiar_estado_menor/:id - rechazar estado inválido al cambiar estado del menor', async () => {
    const res = await request(app)
      .put(`/api/cambiar_estado_menor/${MENOR_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ estado: 'suspendido' });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('PUT /api/cambiar_estado_menor/:id - notificar menor no encontrado al cambiar estado con ID inexistente', async () => {
    const res = await request(app)
      .put(`/api/cambiar_estado_menor/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ estado: 'activo' });
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Menor no encontrado');
  });

});
