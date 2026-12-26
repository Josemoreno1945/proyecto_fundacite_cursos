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
const CURSO_TALLER_ID = 'a1b2c3d4-0001-4001-8001-000000000001';
const CURSO_TALLER_EDITABLE_ID = 'a1b2c3d4-0002-4002-8002-000000000002';
const UUID_INEXISTENTE = '00000000-0000-0000-0000-000000000000';

// =========================================================================
// MÓDULO CURSOS/TALLERES (SUITE COMPLETA)
// =========================================================================
describe('Módulo Cursos/talleres', () => {

  // --- 1. SEGURIDAD Y PERMISOS ---
  it('GET /api/cursos_talleres - el usuario intenta acceder sin token -> acceso denegado', async () => {
    const res = await request(app).get('/api/cursos_talleres');
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('No tienes el token');
  });

  it('POST /api/post_curso_taller - el participante intenta crear un curso/taller -> acceso denegado por rol insuficiente', async () => {
    const res = await request(app)
      .post('/api/post_curso_taller')
      .set('Authorization', `Bearer ${tokenParticipante}`)
      .send({ nombre: 'Curso/taller Fantasma' });
    expect(res.status).toBe(403);
    expect(res.body).toHaveProperty('error');
  });

  it('PUT /api/editar_curso_taller/:id - el participante intenta editar un curso/taller -> acceso denegado por rol insuficiente', async () => {
    const res = await request(app)
      .put(`/api/editar_curso_taller/${CURSO_TALLER_ID}`)
      .set('Authorization', `Bearer ${tokenParticipante}`)
      .send({ nombre: 'Nombre Modificado' });
    expect(res.status).toBe(403);
    expect(res.body).toHaveProperty('error');
  });

  // --- 2. LECTURA (GET) ---
  it('GET /api/cursos_talleres - el usuario autenticado lista todos los cursos/talleres disponibles', async () => {
    const res = await request(app)
      .get('/api/cursos_talleres')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/cursos_talleres_por_estado/:estado - el usuario filtra cursos/talleres por estado válido', async () => {
    const res = await request(app)
      .get('/api/cursos_talleres_por_estado/aprobado')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/curso_taller_id/:id - notificar curso/taller no encontrado si el ID no existe', async () => {
    const res = await request(app)
      .get(`/api/curso_taller_id/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Curso/taller no encontrado');
  });

  // --- 3. FILTROS ---
  it('GET /api/f_nombre_curso_taller - el usuario filtra cursos/talleres por nombre correctamente', async () => {
    const res = await request(app)
      .get('/api/f_nombre_curso_taller?nombre=programacion')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/f_nombre_curso_taller - notificar error si no se envía el parámetro de búsqueda', async () => {
    const res = await request(app)
      .get('/api/f_nombre_curso_taller')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('GET /api/f_area_curso_taller - el usuario filtra cursos/talleres por área temática', async () => {
    const res = await request(app)
      .get('/api/f_area_curso_taller?area=programacion')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/f_area_curso_taller - notificar error si no se envía el parámetro de área', async () => {
    const res = await request(app)
      .get('/api/f_area_curso_taller')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('GET /api/f_dirigido_a - el usuario filtra cursos/talleres por audiencia objetivo', async () => {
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
  it('POST /api/post_curso_taller - rechazar creación con datos vacíos o incompletos', async () => {
    const res = await request(app)
      .post('/api/post_curso_taller')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({});
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('POST /api/post_curso_taller - rechazar creación de curso/taller con nombre ya existente', async () => {
    const res = await request(app)
      .post('/api/post_curso_taller')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({
        nombre: 'Introducción a la Programación',
        descripcion: 'Curso/taller duplicado de prueba',
        area: 'programacion',
        dirigido_a: 'adultos',
        total_horas: 20,
        cupos_totales: 30
      });
    expect(res.status).toBe(409);
    expect(res.body.error).toBe('Ya existe un curso/taller con ese nombre');
  });

  // --- 5. EDICIÓN (PUT) ---
  it('PUT /api/editar_curso_taller/:id - notificar curso/taller no encontrado al editar un ID inexistente', async () => {
    const res = await request(app)
      .put(`/api/editar_curso_taller/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ nombre: 'Curso/taller Fantasma Editado' });
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Curso/taller no encontrado');
  });

  // --- 6. CAMBIO DE ESTADO (PUT) ---
  it('PUT /api/cambiar_estado_curso_taller/:id - rechazar estado inválido al cambiar estado del curso/taller', async () => {
    const res = await request(app)
      .put(`/api/cambiar_estado_curso_taller/${CURSO_TALLER_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ estado: 'publicado' });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('PUT /api/cambiar_estado_curso_taller/:id - notificar curso/taller no encontrado al cambiar estado con ID inexistente', async () => {
    const res = await request(app)
      .put(`/api/cambiar_estado_curso_taller/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ estado: 'aprobado' });
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Curso/taller no encontrado');
  });

  it('PUT /api/cambiar_estado_curso_taller/:id - el administrador intenta aprobar curso/taller editable (200 si tiene clases o 409 si no tiene clases)', async () => {
    const res = await request(app)
      .put(`/api/cambiar_estado_curso_taller/${CURSO_TALLER_EDITABLE_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ estado: 'aprobado' });
    expect([200, 404, 409]).toContain(res.status);
    if (res.status === 200) {
      expect(res.body.message).toBe('Estado del curso/taller actualizado con éxito');
    } else if (res.status === 409) {
      expect(res.body.error).toBe(
        'El curso/taller debe tener al menos una clase y horario activo registrado para poder aprobarlo'
      );
    }
  });

});
