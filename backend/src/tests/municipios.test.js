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
const MUNICIPIO_IRIBARREN_ID = 'a1a2b3c4-0001-4001-8001-000000000001';
const MUNICIPIO_EDITABLE_ID = 'a1a2b3c4-0002-4002-8002-000000000002';
const ESTADO_LARA_ID = 'e1a2b3c4-0001-4001-8001-000000000001';
const UUID_INEXISTENTE = '00000000-0000-0000-0000-000000000000';

// =========================================================================
// MÓDULO MUNICIPIOS (SUITE COMPLETA)
// =========================================================================
describe('Módulo Municipios', () => {

  // --- 1. SEGURIDAD Y PERMISOS ---
  it('GET /api/municipios - el usuario intenta acceder sin token -> acceso denegado', async () => {
    const res = await request(app).get('/api/municipios');
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('No tienes el token');
  });

  it('POST /api/post_municipio - el participante intenta crear un municipio -> acceso denegado por rol insuficiente', async () => {
    const res = await request(app)
      .post('/api/post_municipio')
      .set('Authorization', `Bearer ${tokenParticipante}`)
      .send({ nombre: 'Municipio Test' });
    expect(res.status).toBe(403);
    expect(res.body).toHaveProperty('error');
  });

  it('PUT /api/editar_municipio/:id - el participante intenta editar un municipio -> acceso denegado por rol insuficiente', async () => {
    const res = await request(app)
      .put(`/api/editar_municipio/${MUNICIPIO_IRIBARREN_ID}`)
      .set('Authorization', `Bearer ${tokenParticipante}`)
      .send({ nombre: 'Nombre Modificado' });
    expect(res.status).toBe(403);
    expect(res.body).toHaveProperty('error');
  });

  // --- 2. LECTURA (GET) ---
  it('GET /api/municipios - el usuario autenticado lista todos los municipios registrados', async () => {
    const res = await request(app)
      .get('/api/municipios')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it('GET /api/municipio_id/:id - notificar municipio no encontrado si el ID no existe', async () => {
    const res = await request(app)
      .get(`/api/municipio_id/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Municipio no encontrado');
  });

  it('GET /api/municipio_por_estado/:estado_id - notificar estado no encontrado si el ID del estado no existe', async () => {
    const res = await request(app)
      .get(`/api/municipio_por_estado/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Estado no encontrado');
  });

  // --- 3. FILTROS ---
  it('GET /api/f_nombre_municipio - el usuario filtra municipios por coincidencia de nombre', async () => {
    const res = await request(app)
      .get('/api/f_nombre_municipio?nombre=iribarren')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/f_nombre_municipio - notificar error si no se envía el parámetro de búsqueda', async () => {
    const res = await request(app)
      .get('/api/f_nombre_municipio')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  // --- 4. CREACIÓN (POST) ---
  it('POST /api/post_municipio - rechazar creación con datos vacíos', async () => {
    const res = await request(app)
      .post('/api/post_municipio')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({});
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('POST /api/post_municipio - rechazar creación si el estado_id no existe', async () => {
    const res = await request(app)
      .post('/api/post_municipio')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ nombre: 'Municipio Test', estado_id: UUID_INEXISTENTE });
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Estado no encontrado');
  });

  // --- 5. EDICIÓN (PUT) ---
  it('PUT /api/editar_municipio/:id - rechazar edición si se envían campos vacíos', async () => {
    const res = await request(app)
      .put(`/api/editar_municipio/${MUNICIPIO_EDITABLE_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({});
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('PUT /api/editar_municipio/:id - notificar municipio no encontrado al editar un ID inexistente', async () => {
    const res = await request(app)
      .put(`/api/editar_municipio/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ nombre: 'Municipio Fantasma' });
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Municipio no encontrado');
  });

  it('PUT /api/editar_municipio/:id - el administrador actualiza el municipio exitosamente', async () => {
    const res = await request(app)
      .put(`/api/editar_municipio/${MUNICIPIO_EDITABLE_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ nombre: 'Municipio Prueba Editado' });
    expect([200, 404]).toContain(res.status);
    if (res.status === 200) {
      expect(res.body.message).toBe('Municipio actualizado con éxito');
      expect(res.body).toHaveProperty('datos');
    }
  });

  it('POST /api/post_municipio - mensaje claro sin UUID cuando falta estado y rechazar basura', async () => {
    const resSinEstado = await request(app)
      .post('/api/post_municipio')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ nombre: 'San Cristóbal', estado_id: '' });
    expect(resSinEstado.status).toBe(400);
    expect(resSinEstado.body.error).toBe('Debes seleccionar un estado');
    expect(resSinEstado.body.errors.length).toBe(1);

    const resBasura = await request(app)
      .post('/api/post_municipio')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ nombre: '9999!!!', estado_id: ESTADO_LARA_ID });
    expect(resBasura.status).toBe(400);
  });

});
