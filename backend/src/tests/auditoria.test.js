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
const AUDITORIA_ID = 'au1b2c3d-0001-0001-0001-000000000001';
const USUARIO_ADMIN_ID = 'c476dd23-7a6a-462d-a21d-2336e3d3be70';
const UUID_INEXISTENTE = '00000000-0000-0000-0000-000000000000';

// =========================================================================
// MÓDULO AUDITORÍA (SUITE COMPLETA)
// =========================================================================
describe('Módulo Auditoría', () => {

  // --- 1. SEGURIDAD Y PERMISOS ---
  it('GET /api/auditoria - el usuario intenta acceder sin token -> acceso denegado', async () => {
    const res = await request(app).get('/api/auditoria');
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('No tienes el token');
  });

  it('GET /api/auditoria - el participante intenta consultar la auditoría -> acceso denegado por rol insuficiente', async () => {
    const res = await request(app)
      .get('/api/auditoria')
      .set('Authorization', `Bearer ${tokenParticipante}`);
    expect(res.status).toBe(403);
    expect(res.body).toHaveProperty('error');
  });

  it('POST /api/post_auditoria - el participante intenta crear un registro de auditoría -> acceso denegado', async () => {
    const res = await request(app)
      .post('/api/post_auditoria')
      .set('Authorization', `Bearer ${tokenParticipante}`)
      .send({ accion: 'crear', modulo: 'prueba', tabla_afectada: 'prueba' });
    expect(res.status).toBe(403);
    expect(res.body).toHaveProperty('error');
  });

  // --- 2. LECTURA (GET) ---
  it('GET /api/auditoria - el administrador lista todos los registros de auditoría', async () => {
    const res = await request(app)
      .get('/api/auditoria')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/auditoria_id/:id - notificar registro de auditoría no encontrado si el ID no existe', async () => {
    const res = await request(app)
      .get(`/api/auditoria_id/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Registro de auditoría no encontrado');
  });

  it('GET /api/auditoria_por_usuario/:usuario_id - notificar usuario no encontrado si el ID no existe', async () => {
    const res = await request(app)
      .get(`/api/auditoria_por_usuario/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Usuario no encontrado');
  });

  it('GET /api/auditoria_por_usuario/:usuario_id - el administrador consulta auditoría de un usuario específico', async () => {
    const res = await request(app)
      .get(`/api/auditoria_por_usuario/${USUARIO_ADMIN_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  // --- 3. FILTROS ---
  it('GET /api/f_auditoria_modulo - el administrador filtra auditoría por módulo', async () => {
    const res = await request(app)
      .get('/api/f_auditoria_modulo?modulo=usuarios')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/f_auditoria_modulo - notificar error si no se envía el parámetro de módulo', async () => {
    const res = await request(app)
      .get('/api/f_auditoria_modulo')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('GET /api/f_auditoria_tabla - el administrador filtra auditoría por tabla afectada', async () => {
    const res = await request(app)
      .get('/api/f_auditoria_tabla?tabla=usuarios')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/f_auditoria_tabla - notificar error si no se envía el parámetro de tabla', async () => {
    const res = await request(app)
      .get('/api/f_auditoria_tabla')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  // --- 4. CREACIÓN (POST) ---
  it('POST /api/post_auditoria - rechazar creación con datos vacíos', async () => {
    const res = await request(app)
      .post('/api/post_auditoria')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({});
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('POST /api/post_auditoria - rechazar creación si el usuario_id no existe', async () => {
    const res = await request(app)
      .post('/api/post_auditoria')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({
        accion: 'crear',
        modulo: 'prueba',
        tabla_afectada: 'prueba',
        usuario_id: UUID_INEXISTENTE
      });
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Usuario no encontrado');
  });

  it('POST /api/post_auditoria - el administrador crea un registro de auditoría exitosamente', async () => {
    const res = await request(app)
      .post('/api/post_auditoria')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({
        accion: 'crear',
        modulo: 'prueba_test',
        tabla_afectada: 'prueba_tabla'
      });
    expect(res.status).toBe(201);
    expect(res.body.message).toBe('Registro de auditoría creado con éxito');
    expect(res.body).toHaveProperty('datos');
  });

});
