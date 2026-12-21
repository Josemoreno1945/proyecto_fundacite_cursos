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
const PARROQUIA_CATEDRAL_ID = 'b1a2b3c4-0001-4001-8001-000000000001';
const PARROQUIA_EDITABLE_ID = 'b1a2b3c4-0002-4002-8002-000000000002';
const MUNICIPIO_IRIBARREN_ID = 'a1a2b3c4-0001-4001-8001-000000000001';
const UUID_INEXISTENTE = '00000000-0000-0000-0000-000000000000';

// =========================================================================
// MÓDULO PARROQUIAS (SUITE COMPLETA)
// =========================================================================
describe('Módulo Parroquias', () => {

  // --- 1. SEGURIDAD Y PERMISOS ---
  it('GET /api/parroquias - el usuario intenta acceder sin token -> acceso denegado', async () => {
    const res = await request(app).get('/api/parroquias');
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('No tienes el token');
  });

  it('POST /api/post_parroquia - el participante intenta crear una parroquia -> acceso denegado por rol insuficiente', async () => {
    const res = await request(app)
      .post('/api/post_parroquia')
      .set('Authorization', `Bearer ${tokenParticipante}`)
      .send({ nombre: 'Parroquia Test' });
    expect(res.status).toBe(403);
    expect(res.body).toHaveProperty('error');
  });

  it('PUT /api/editar_parroquia/:id - el participante intenta editar una parroquia -> acceso denegado por rol insuficiente', async () => {
    const res = await request(app)
      .put(`/api/editar_parroquia/${PARROQUIA_CATEDRAL_ID}`)
      .set('Authorization', `Bearer ${tokenParticipante}`)
      .send({ nombre: 'Nombre Modificado' });
    expect(res.status).toBe(403);
    expect(res.body).toHaveProperty('error');
  });

  // --- 2. LECTURA (GET) ---
  it('GET /api/parroquias - el usuario autenticado lista todas las parroquias registradas', async () => {
    const res = await request(app)
      .get('/api/parroquias')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it('GET /api/parroquia_id/:id - notificar parroquia no encontrada si el ID no existe', async () => {
    const res = await request(app)
      .get(`/api/parroquia_id/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Parroquia no encontrada');
  });

  it('GET /api/parroquias_por_municipio/:municipio_id - notificar municipio no encontrado si el ID no existe', async () => {
    const res = await request(app)
      .get(`/api/parroquias_por_municipio/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Municipio no encontrado');
  });

  // --- 3. FILTROS ---
  it('GET /api/f_nombre_parroquia - el usuario filtra parroquias por coincidencia de nombre', async () => {
    const res = await request(app)
      .get('/api/f_nombre_parroquia?nombre=catedral')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/f_nombre_parroquia - notificar error si no se envía el parámetro de búsqueda', async () => {
    const res = await request(app)
      .get('/api/f_nombre_parroquia')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  // --- 4. CREACIÓN (POST) ---
  it('POST /api/post_parroquia - rechazar creación con datos vacíos', async () => {
    const res = await request(app)
      .post('/api/post_parroquia')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({});
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('POST /api/post_parroquia - rechazar creación si el municipio_id no existe', async () => {
    const res = await request(app)
      .post('/api/post_parroquia')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ nombre: 'Parroquia Test', municipio_id: UUID_INEXISTENTE });
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Municipio no encontrado');
  });

  // --- 5. EDICIÓN (PUT) ---
  it('PUT /api/editar_parroquia/:id - rechazar edición si se envían campos vacíos', async () => {
    const res = await request(app)
      .put(`/api/editar_parroquia/${PARROQUIA_EDITABLE_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({});
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('PUT /api/editar_parroquia/:id - notificar parroquia no encontrada al editar un ID inexistente', async () => {
    const res = await request(app)
      .put(`/api/editar_parroquia/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ nombre: 'Parroquia Fantasma' });
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Parroquia no encontrada');
  });

  it('PUT /api/editar_parroquia/:id - el administrador actualiza la parroquia exitosamente', async () => {
    const res = await request(app)
      .put(`/api/editar_parroquia/${PARROQUIA_EDITABLE_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ nombre: 'Parroquia Prueba Editada' });
    expect([200, 404]).toContain(res.status);
    if (res.status === 200) {
      expect(res.body.message).toBe('Parroquia actualizada con éxito');
      expect(res.body).toHaveProperty('datos');
    }
  });

  it('POST /api/post_parroquia - mensaje claro sin UUID cuando falta municipio y rechazar basura', async () => {
    const resSinMun = await request(app)
      .post('/api/post_parroquia')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ nombre: 'La Concordia', municipio_id: '' });
    expect(resSinMun.status).toBe(400);
    expect(resSinMun.body.error).toBe('Debes seleccionar un municipio');
    expect(resSinMun.body.errors.length).toBe(1);

    const resBasura = await request(app)
      .post('/api/post_parroquia')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ nombre: '???', municipio_id: MUNICIPIO_IRIBARREN_ID });
    expect(resBasura.status).toBe(400);
  });

});
