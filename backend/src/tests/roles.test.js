import { describe, it, expect } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../app.js';

// =========================================================================
// TOKEN DE SUPERADMIN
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

// IDs reales de la base de datos para pruebas
const ROL_SUPERADMIN_ID = '19a0c8be-eec3-42e5-a344-08a17c46df9a';
const ROL_PARTICIPANTE_ID = 'd2ed4522-4fc4-4a88-a74c-04f86daeeb3e';
const UUID_INEXISTENTE = '00000000-0000-0000-0000-000000000000';

// =========================================================================
// MÓDULO ROLES
// =========================================================================
describe('Módulo Roles', () => {

  // --- 1. SEGURIDAD ---
  it('GET /api/roles - Rechazo no hay token', async () => {
    const res = await request(app).get('/api/roles');
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('No tienes el token');
  });

  // --- 2. LECTURA (GET) ---
  it('GET /api/roles - Listar todos los roles registrados', async () => {
    const res = await request(app)
      .get('/api/roles')
      .set('Authorization', `Bearer ${tokenAdmin}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it('GET /api/roles_activos - Listar únicamente roles activos', async () => {
    const res = await request(app)
      .get('/api/roles_activos')
      .set('Authorization', `Bearer ${tokenAdmin}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/roles_id/:id - Obtener información del rol por su ID', async () => {
    const res = await request(app)
      .get(`/api/roles_id/${ROL_SUPERADMIN_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);

    expect(res.status).toBe(200);
    expect(res.body.nombre).toBe('superadmin');
  });

  it('GET /api/roles_id/:id - Notificar rol no encontrado si el ID no existe', async () => {
    const res = await request(app)
      .get(`/api/roles_id/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);

    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Rol no encontrado');
  });

  it('GET /api/f_nombre_rol - Filtrar roles por coincidencia de nombre', async () => {
    const res = await request(app)
      .get('/api/f_nombre_rol?nombre=admin')
      .set('Authorization', `Bearer ${tokenAdmin}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  // --- 3. CREACIÓN (POST) ---
  it('POST /api/post_rol - Rechazar creación con nombre no permitido', async () => {
    const res = await request(app)
      .post('/api/post_rol')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({
        nombre: 'rol_fantasma_invalido',
        estado: 'activo'
      });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('POST /api/post_rol - Rechazar creación de rol duplicado', async () => {
    const res = await request(app)
      .post('/api/post_rol')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({
        nombre: 'superadmin',
        estado: 'activo'
      });

    expect(res.status).toBe(409);
    expect(res.body.error).toBe('El rol ya está registrado');
  });

  // --- 4. EDICIÓN (PUT) ---
  it('PUT /api/editar_rol/:id - Actualizar descripción del rol con éxito', async () => {
    const res = await request(app)
      .put(`/api/editar_rol/${ROL_PARTICIPANTE_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({
        descripcion: 'Rol asignado a participantes de los cursos/talleres'
      });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('datos');
  });

  // --- 5. CAMBIO DE ESTADO (PUT) ---
  it('PUT /api/cambiar_estado_rol/:id - Prohibir desactivación del rol superadmin', async () => {
    const res = await request(app)
      .put(`/api/cambiar_estado_rol/${ROL_SUPERADMIN_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ estado: 'inactivo' });

    expect(res.status).toBe(403);
    expect(res.body.error).toBe('No puedes desactivar este rol principal');
  });

  it('PUT /api/cambiar_estado_rol/:id - Cambiar estado del rol con éxito', async () => {
    const res = await request(app)
      .put(`/api/cambiar_estado_rol/${ROL_PARTICIPANTE_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ estado: 'activo' });

    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Estado del rol actualizado con éxito');
  });

  // --- 6. PERMISOS EN ROL, TOTALES Y MENSAJES CLAROS ---
  it('GET /api/roles - incluir conteo total_permisos y soportar filtro ?estado en /f_nombre_rol', async () => {
    const resRoles = await request(app)
      .get('/api/roles')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(resRoles.status).toBe(200);
    expect(typeof resRoles.body[0].total_permisos).toBe('number');

    const resFiltroOk = await request(app)
      .get('/api/f_nombre_rol?nombre=admin&estado=activo')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(resFiltroOk.status).toBe(200);
    expect(Array.isArray(resFiltroOk.body)).toBe(true);

    const resFiltroMal = await request(app)
      .get('/api/f_nombre_rol?nombre=admin&estado=suspendido')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(resFiltroMal.status).toBe(400);
  });

  it('POST /api/asignar_permiso_a_rol/:id - mensaje claro sin UUID si falta permiso y ciclo asignar/quitar', async () => {
    const resVacio = await request(app)
      .post(`/api/asignar_permiso_a_rol/${ROL_PARTICIPANTE_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ permiso_id: '' });
    expect(resVacio.status).toBe(400);
    expect(resVacio.body.error).toBe('Debes seleccionar un permiso');
    expect(resVacio.body.errors.length).toBe(1);

    const resPermisos = await request(app)
      .get('/api/permisos')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    const permiso = resPermisos.body[0];
    expect(permiso).toBeDefined();

    const resAsignar = await request(app)
      .post(`/api/asignar_permiso_a_rol/${ROL_PARTICIPANTE_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ permiso_id: permiso.id });
    expect([200, 201, 409]).toContain(resAsignar.status);

    try {
      const resListar = await request(app)
        .get(`/api/permisos_roles/${ROL_PARTICIPANTE_ID}`)
        .set('Authorization', `Bearer ${tokenAdmin}`);
      expect(resListar.status).toBe(200);
      expect(resListar.body.some((p) => p.id === permiso.id)).toBe(true);
    } finally {
      const resQuitar = await request(app)
        .delete(`/api/quitar_permiso_de_rol/${ROL_PARTICIPANTE_ID}/${permiso.id}`)
        .set('Authorization', `Bearer ${tokenAdmin}`);
      expect(resQuitar.status).toBe(200);
    }
  });

});
