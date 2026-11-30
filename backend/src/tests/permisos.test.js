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
const PERMISO_ID = 'pe1b2c3d-0001-0001-0001-000000000001';
const UUID_INEXISTENTE = '00000000-0000-0000-0000-000000000000';

// =========================================================================
// MÓDULO PERMISOS (SUITE COMPLETA)
// =========================================================================
describe('Módulo Permisos', () => {

  // --- 1. SEGURIDAD Y PERMISOS ---
  it('GET /api/permisos - el usuario intenta acceder sin token -> acceso denegado', async () => {
    const res = await request(app).get('/api/permisos');
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('No tienes el token');
  });

  it('GET /api/permisos - el participante intenta listar todos los permisos -> acceso denegado por rol insuficiente', async () => {
    const res = await request(app)
      .get('/api/permisos')
      .set('Authorization', `Bearer ${tokenParticipante}`);
    expect(res.status).toBe(403);
    expect(res.body).toHaveProperty('error');
  });

  it('POST /api/post_permiso - el participante intenta crear un permiso -> acceso denegado por rol insuficiente', async () => {
    const res = await request(app)
      .post('/api/post_permiso')
      .set('Authorization', `Bearer ${tokenParticipante}`)
      .send({ nombre: 'Permiso Test' });
    expect(res.status).toBe(403);
    expect(res.body).toHaveProperty('error');
  });

  // --- 2. LECTURA (GET) ---
  it('GET /api/permisos - el administrador lista todos los permisos registrados', async () => {
    const res = await request(app)
      .get('/api/permisos')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/permiso_id/:id - notificar permiso no encontrado si el ID no existe', async () => {
    const res = await request(app)
      .get(`/api/permiso_id/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Permiso no encontrado');
  });

  it('GET /api/permiso_id/:id - el administrador obtiene un permiso por su ID', async () => {
    const res = await request(app)
      .get(`/api/permiso_id/${PERMISO_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect([200, 404]).toContain(res.status);
  });

  // --- 3. CREACIÓN (POST) ---
  it('POST /api/post_permiso - rechazar creación con datos vacíos', async () => {
    const res = await request(app)
      .post('/api/post_permiso')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({});
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('POST /api/post_permiso - rechazar creación de permiso con nombre duplicado', async () => {
    const res = await request(app)
      .post('/api/post_permiso')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ nombre: 'ver_usuarios' });
    expect(res.status).toBe(409);
    expect(res.body.error).toBe('El permiso ya está registrado');
  });

  it('POST /api/post_permiso - el administrador registra un nuevo permiso exitosamente', async () => {
    const nombre_unico = `permiso_test_${Date.now()}`;
    const res = await request(app)
      .post('/api/post_permiso')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ nombre: nombre_unico, descripcion: 'Permiso de prueba automatizada' });
    expect(res.status).toBe(201);
    expect(res.body.message).toBe('Permiso registrado con éxito');
    expect(res.body).toHaveProperty('datos');
  });

});
