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
const PROFESION_BACHILLER_ID = '3c355b7c-dddf-4b59-ac55-58599bb39763';
const PROFESION_EDITABLE_ID = '34f664a5-c153-4216-b8f9-f35cd2e47e13';
const UUID_INEXISTENTE = '00000000-0000-0000-0000-000000000000';

// =========================================================================
// MÓDULO PROFESIONES (SUITE COMPLETA)
// =========================================================================
describe('Módulo Profesiones', () => {

  // --- 1. SEGURIDAD Y PERMISOS ---
  it('GET /api/profesiones_id/:id - Rechazar acceso si no se envía token', async () => {
    const res = await request(app).get(`/api/profesiones_id/${PROFESION_BACHILLER_ID}`);
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('No tienes el token');
  });

  it('POST /api/post_profesiones - Rechazar creación si el usuario no tiene rol de administrador', async () => {
    const res = await request(app)
      .post('/api/post_profesiones')
      .set('Authorization', `Bearer ${tokenParticipante}`)
      .send({ nombre: 'Carpintero' });

    expect(res.status).toBe(403);
    expect(res.body.error).toBe('Acceso denegado: solo administradores');
  });

  it('PUT /api/editar_profesion/:id - Rechazar edición si el usuario no tiene rol de administrador', async () => {
    const res = await request(app)
      .put(`/api/editar_profesion/${PROFESION_EDITABLE_ID}`)
      .set('Authorization', `Bearer ${tokenParticipante}`)
      .send({ nombre: 'Otro Nombre' });

    expect(res.status).toBe(403);
    expect(res.body.error).toBe('Acceso denegado: solo administradores');
  });

  // --- 2. LECTURA (GET) ---
  it('GET /api/profesiones - Listar todas las profesiones de forma pública sin requerir token', async () => {
    const res = await request(app).get('/api/profesiones');

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it('GET /api/profesiones_id/:id - Obtener información de la profesión por su ID', async () => {
    const res = await request(app)
      .get(`/api/profesiones_id/${PROFESION_BACHILLER_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);

    expect(res.status).toBe(200);
    expect(res.body.nombre).toBe('Bachiller');
  });

  it('GET /api/profesiones_id/:id - Notificar profesión no encontrada si el ID no existe', async () => {
    const res = await request(app)
      .get(`/api/profesiones_id/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);

    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Profesión no encontrada');
  });

  // --- 3. FILTROS ---
  it('GET /api/f_nombre_profesion - Filtrar profesiones por coincidencia de nombre', async () => {
    const res = await request(app)
      .get('/api/f_nombre_profesion?nombre=software')
      .set('Authorization', `Bearer ${tokenAdmin}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.some(p => p.nombre.toLowerCase().includes('software'))).toBe(true);
  });

  it('GET /api/f_nombre_profesion - Notificar error si no se envía el parámetro de búsqueda', async () => {
    const res = await request(app)
      .get('/api/f_nombre_profesion')
      .set('Authorization', `Bearer ${tokenAdmin}`);

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  // --- 4. CREACIÓN (POST) ---
  it('POST /api/post_profesiones - Rechazar registro con nombre vacío', async () => {
    const res = await request(app)
      .post('/api/post_profesiones')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ nombre: '' });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('POST /api/post_profesiones - Rechazar registro de profesión duplicada', async () => {
    const res = await request(app)
      .post('/api/post_profesiones')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ nombre: 'Bachiller' });

    expect(res.status).toBe(409);
    expect(res.body.error).toBe('La profesión ya está registrada');
  });

  // --- 5. EDICIÓN (PUT) ---
  it('PUT /api/editar_profesion/:id - Rechazar edición si el nuevo nombre ya está en uso por otra profesión', async () => {
    const res = await request(app)
      .put(`/api/editar_profesion/${PROFESION_EDITABLE_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ nombre: 'Bachiller' });

    expect(res.status).toBe(409);
    expect(res.body.error).toBe('La profesión ya está registrada');
  });

  it('PUT /api/editar_profesion/:id - Notificar profesión no encontrada al editar un ID inexistente', async () => {
    const res = await request(app)
      .put(`/api/editar_profesion/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ nombre: 'Profesión Fantasma' });

    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Profesión no encontrada');
  });

  it('PUT /api/editar_profesion/:id - Actualizar la profesión exitosamente', async () => {
    const res = await request(app)
      .put(`/api/editar_profesion/${PROFESION_EDITABLE_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ nombre: 'Prueba edicion' });

    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Profesión actualizada con éxito');
    expect(res.body).toHaveProperty('datos');
  });

});
