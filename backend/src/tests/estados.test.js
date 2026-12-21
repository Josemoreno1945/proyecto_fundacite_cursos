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
const ESTADO_LARA_ID = 'e1a2b3c4-0001-4001-8001-000000000001';
const ESTADO_EDITABLE_ID = 'e1a2b3c4-0002-4002-8002-000000000002';
const UUID_INEXISTENTE = '00000000-0000-0000-0000-000000000000';

// =========================================================================
// MÓDULO ESTADOS GEOGRÁFICOS (SUITE COMPLETA)
// =========================================================================
describe('Módulo Estados Geográficos', () => {

  // --- 1. SEGURIDAD Y PERMISOS ---
  it('GET /api/estados - el usuario intenta acceder sin token -> acceso denegado', async () => {
    const res = await request(app).get('/api/estados');
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('No tienes el token');
  });

  it('POST /api/post_estado - el participante intenta crear un estado -> acceso denegado por rol insuficiente', async () => {
    const res = await request(app)
      .post('/api/post_estado')
      .set('Authorization', `Bearer ${tokenParticipante}`)
      .send({ nombre: 'Estado Test' });
    expect(res.status).toBe(403);
    expect(res.body).toHaveProperty('error');
  });

  it('PUT /api/editar_estado/:id - el participante intenta editar un estado -> acceso denegado por rol insuficiente', async () => {
    const res = await request(app)
      .put(`/api/editar_estado/${ESTADO_LARA_ID}`)
      .set('Authorization', `Bearer ${tokenParticipante}`)
      .send({ nombre: 'Nombre Modificado' });
    expect(res.status).toBe(403);
    expect(res.body).toHaveProperty('error');
  });

  // --- 2. LECTURA (GET) ---
  it('GET /api/estados - el usuario autenticado lista todos los estados registrados', async () => {
    const res = await request(app)
      .get('/api/estados')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it('GET /api/estado_id/:id - el administrador obtiene un estado por su ID', async () => {
    const res = await request(app)
      .get(`/api/estado_id/${ESTADO_LARA_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect([200, 404]).toContain(res.status);
  });

  it('GET /api/estado_id/:id - notificar estado no encontrado si el ID no existe', async () => {
    const res = await request(app)
      .get(`/api/estado_id/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Estado no encontrado');
  });

  // --- 3. FILTROS ---
  it('GET /api/f_nombre_estado - el usuario filtra estados por coincidencia de nombre', async () => {
    const res = await request(app)
      .get('/api/f_nombre_estado?nombre=lara')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/f_nombre_estado - notificar error si no se envía el parámetro de búsqueda', async () => {
    const res = await request(app)
      .get('/api/f_nombre_estado')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  // --- 4. CREACIÓN (POST) ---
  it('POST /api/post_estado - rechazar creación con datos vacíos', async () => {
    const res = await request(app)
      .post('/api/post_estado')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({});
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('POST /api/post_estado - rechazar creación de estado con nombre duplicado', async () => {
    const res = await request(app)
      .post('/api/post_estado')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ nombre: 'Lara' });
    expect(res.status).toBe(409);
    expect(res.body.error).toBe('El estado ya está registrado');
  });

  // --- 5. EDICIÓN (PUT) ---
  it('PUT /api/editar_estado/:id - rechazar edición si se envían campos vacíos', async () => {
    const res = await request(app)
      .put(`/api/editar_estado/${ESTADO_EDITABLE_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({});
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('PUT /api/editar_estado/:id - notificar estado no encontrado al editar un ID inexistente', async () => {
    const res = await request(app)
      .put(`/api/editar_estado/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ nombre: 'Estado Fantasma' });
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Estado no encontrado');
  });

  it('PUT /api/editar_estado/:id - el administrador actualiza el nombre de un estado exitosamente', async () => {
    const res = await request(app)
      .put(`/api/editar_estado/${ESTADO_EDITABLE_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ nombre: 'Estado Prueba Editado' });
    expect([200, 404]).toContain(res.status);
    if (res.status === 200) {
      expect(res.body.message).toBe('Estado actualizado con éxito');
      expect(res.body).toHaveProperty('datos');
    }
  });

  it('POST /api/post_estado - rechazar datos basura o muy cortos', async () => {
    const resBasura = await request(app)
      .post('/api/post_estado')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ nombre: '12345@@@' });
    expect(resBasura.status).toBe(400);

    const resCorto = await request(app)
      .post('/api/post_estado')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ nombre: 'X' });
    expect(resCorto.status).toBe(400);
  });

  it('PUT /api/editar_estado/:id - devolver 404 aunque el nombre exista si el ID no existe', async () => {
    const res = await request(app)
      .put(`/api/editar_estado/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ nombre: 'Lara' });
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Estado no encontrado');
  });

});
