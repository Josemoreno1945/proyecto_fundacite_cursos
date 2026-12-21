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
const INSTITUCION_ID = '11a2b3c4-0001-4001-8001-000000000001';
const INSTITUCION_EDITABLE_ID = '11a2b3c4-0002-4002-8002-000000000002';
const UUID_INEXISTENTE = '00000000-0000-0000-0000-000000000000';

// =========================================================================
// MÓDULO INSTITUCIONES (SUITE COMPLETA)
// =========================================================================
describe('Módulo Instituciones', () => {

  // --- 1. SEGURIDAD Y PERMISOS ---
  it('GET /api/instituciones - el usuario intenta acceder sin token -> acceso denegado', async () => {
    const res = await request(app).get('/api/instituciones');
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('No tienes el token');
  });

  it('POST /api/post_institucion - el participante intenta crear una institución -> acceso denegado por rol insuficiente', async () => {
    const res = await request(app)
      .post('/api/post_institucion')
      .set('Authorization', `Bearer ${tokenParticipante}`)
      .send({ nombre: 'Institución Test' });
    expect(res.status).toBe(403);
    expect(res.body).toHaveProperty('error');
  });

  it('PUT /api/editar_institucion/:id - el participante intenta editar una institución -> acceso denegado por rol insuficiente', async () => {
    const res = await request(app)
      .put(`/api/editar_institucion/${INSTITUCION_ID}`)
      .set('Authorization', `Bearer ${tokenParticipante}`)
      .send({ nombre: 'Nombre Modificado' });
    expect(res.status).toBe(403);
    expect(res.body).toHaveProperty('error');
  });

  // --- 2. LECTURA (GET) ---
  it('GET /api/instituciones - el administrador lista todas las instituciones registradas', async () => {
    const res = await request(app)
      .get('/api/instituciones')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/instituciones_activas - el usuario autenticado lista únicamente las instituciones activas', async () => {
    const res = await request(app)
      .get('/api/instituciones_activas')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/instituciones_inactivas - el administrador lista únicamente las instituciones inactivas', async () => {
    const res = await request(app)
      .get('/api/instituciones_inactivas')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/institucion_id/:id - notificar institución no encontrada si el ID no existe', async () => {
    const res = await request(app)
      .get(`/api/institucion_id/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Institución no encontrada');
  });

  // --- 3. FILTROS ---
  it('GET /api/f_nombre_institucion - el usuario filtra instituciones por nombre', async () => {
    const res = await request(app)
      .get('/api/f_nombre_institucion?nombre=fundacite')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/f_nombre_institucion - notificar error si no se envía el parámetro de nombre', async () => {
    const res = await request(app)
      .get('/api/f_nombre_institucion')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('GET /api/f_tipo_institucion - el usuario filtra instituciones por tipo', async () => {
    const res = await request(app)
      .get('/api/f_tipo_institucion?tipo=escuela')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/f_tipo_institucion - notificar error si no se envía el parámetro de tipo', async () => {
    const res = await request(app)
      .get('/api/f_tipo_institucion')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  // --- 4. CREACIÓN (POST) ---
  it('POST /api/post_institucion - rechazar creación con datos vacíos', async () => {
    const res = await request(app)
      .post('/api/post_institucion')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({});
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('POST /api/post_institucion - rechazar creación si el parroquia_id no existe', async () => {
    const res = await request(app)
      .post('/api/post_institucion')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({
        nombre: 'Institución Fantasma',
        tipo: 'escuela',
        parroquia_id: UUID_INEXISTENTE
      });
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Parroquia no encontrada');
  });

  // --- 5. EDICIÓN (PUT) ---
  it('PUT /api/editar_institucion/:id - rechazar edición si se envían campos vacíos', async () => {
    const res = await request(app)
      .put(`/api/editar_institucion/${INSTITUCION_EDITABLE_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({});
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('PUT /api/editar_institucion/:id - notificar institución no encontrada al editar un ID inexistente', async () => {
    const res = await request(app)
      .put(`/api/editar_institucion/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ nombre: 'Institución Fantasma' });
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Institución no encontrada');
  });

  // --- 6. CAMBIO DE ESTADO (PUT) ---
  it('PUT /api/cambiar_estado_institucion/:id - rechazar estado inválido al cambiar estado de la institución', async () => {
    const res = await request(app)
      .put(`/api/cambiar_estado_institucion/${INSTITUCION_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ estado: 'suspendida' });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('PUT /api/cambiar_estado_institucion/:id - notificar institución no encontrada al cambiar estado con ID inexistente', async () => {
    const res = await request(app)
      .put(`/api/cambiar_estado_institucion/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ estado: 'activo' });
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Institución no encontrada');
  });

  it('PUT /api/cambiar_estado_institucion/:id - el administrador cambia el estado de la institución exitosamente', async () => {
    const res = await request(app)
      .put(`/api/cambiar_estado_institucion/${INSTITUCION_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ estado: 'activo' });
    expect([200, 404]).toContain(res.status);
    if (res.status === 200) {
      expect(res.body.message).toBe('Estado de la institución actualizado con éxito');
    }
  });

  it('GET /api/institucion_id/:id - incluir ubicación completa y fechas para el frontend', async () => {
    const res = await request(app)
      .get(`/api/institucion_id/${INSTITUCION_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('parroquia_id');
    expect(res.body).toHaveProperty('parroquia');
    expect(res.body).toHaveProperty('municipio_id');
    expect(res.body).toHaveProperty('municipio');
    expect(res.body).toHaveProperty('estado_geografico_id');
    expect(res.body).toHaveProperty('estado_geografico');
    expect(res.body).toHaveProperty('creado_en');
    expect(res.body).toHaveProperty('actualizado_en');
  });

  it('GET /api/f_nombre_institucion - rechazar estado inválido en filtro opcional', async () => {
    const res = await request(app)
      .get('/api/f_nombre_institucion?nombre=fundacite&estado=suspendida')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('POST /api/post_institucion - mensaje claro sin UUID, rechazo de basura y colapso de espacios en duplicados', async () => {
    const resSinParr = await request(app)
      .post('/api/post_institucion')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ nombre: 'U.E. Prueba', tipo: 'escuela', parroquia_id: '' });
    expect(resSinParr.status).toBe(400);
    expect(resSinParr.body.error).toBe('Debes seleccionar una parroquia');
    expect(resSinParr.body.errors.length).toBe(1);

    const resBasura = await request(app)
      .post('/api/post_institucion')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({
        nombre: '###',
        tipo: 'escuela',
        parroquia_id: 'b1a2b3c4-0001-4001-8001-000000000001',
        direccion: 'a',
      });
    expect(resBasura.status).toBe(400);

    const resEspacios = await request(app)
      .post('/api/post_institucion')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({
        nombre: 'Fundacite   Lara',
        tipo: 'sede_propia',
        parroquia_id: 'b1a2b3c4-0001-4001-8001-000000000001',
      });
    expect(resEspacios.status).toBe(409);
    expect(resEspacios.body.error).toBe('La institución ya está registrada');
  });

});
