import { describe, it, expect } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../app.js';
import { pool } from '../db.js';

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

const tokenRepresentante = jwt.sign(
  {
    id: 'a4e11000-0001-4001-8001-000000000001',
    cedula: '20000004',
    rol: 'representante'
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
const MENOR_ID = 'da1b2c3d-0001-4001-8001-000000000001';
const MENOR_EDITABLE_ID = 'da1b2c3d-0002-4002-8002-000000000002';
const REPRESENTANTE_ID = 'a4e11000-0001-4001-8001-000000000001';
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

  // --- 7. CONTRATOS COMPLETOS, FILTROS NUEVOS Y MENSAJES HUMANOS ---
  it('GET /api/menor_id/:id - devuelve contrato completo con representante, institución, fecha YYYY-MM-DD y marcas de tiempo', async () => {
    const res = await request(app)
      .get(`/api/menor_id/${MENOR_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('id', MENOR_ID);
    expect(res.body).toHaveProperty('representante_id');
    expect(res.body).toHaveProperty('representante');
    expect(res.body).toHaveProperty('representante_cedula');
    expect(res.body).toHaveProperty('institucion_id');
    expect(res.body).toHaveProperty('institucion');
    expect(res.body).toHaveProperty('creado_en');
    expect(res.body).toHaveProperty('actualizado_en');
    expect(res.body.fecha_nacimiento).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('GET /api/f_cedula_menor - filtra por cédula, respeta estado y rechaza estado o parámetro inválido', async () => {
    const res_sin_param = await request(app)
      .get('/api/f_cedula_menor')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res_sin_param.status).toBe(400);

    const res_estado_malo = await request(app)
      .get('/api/f_cedula_menor?cedula=3500&estado=invalido')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res_estado_malo.status).toBe(400);

    const detalle = await request(app)
      .get(`/api/menor_id/${MENOR_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);

    if (detalle.body?.cedula) {
      const res_ok = await request(app)
        .get(`/api/f_cedula_menor?cedula=${detalle.body.cedula}&estado=${detalle.body.estado}`)
        .set('Authorization', `Bearer ${tokenAdmin}`);
      expect(res_ok.status).toBe(200);
      expect(Array.isArray(res_ok.body)).toBe(true);
      expect(res_ok.body.some((m) => m.id === MENOR_ID)).toBe(true);
    }
  });

  it('GET /api/f_nombre_menor - rechaza parámetro estado inválido con 400', async () => {
    const res = await request(app)
      .get('/api/f_nombre_menor?nombre=juan&estado=borrado')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('POST /api/post_menor - mensajes de validación humanos sin tecnicismos UUID y uno por campo vacío', async () => {
    const res = await request(app)
      .post('/api/post_menor')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({
        representante_id: '',
        primer_nombre: '',
        primer_apellido: '',
        fecha_nacimiento: '',
        sexo: '',
        grado_escolar: '',
      });
    expect(res.status).toBe(400);
    expect(Array.isArray(res.body.errors)).toBe(true);

    const mensajes = res.body.errors.map((issue) => issue.message);
    expect(mensajes.join(' ')).not.toMatch(/uuid/i);
    expect(mensajes).toContain('Debes seleccionar un representante');
    expect(mensajes).toContain('El primer nombre es requerido');
    expect(mensajes).toContain('El primer apellido es requerido');
    expect(mensajes).toContain('La fecha de nacimiento es requerida');
    expect(mensajes).toContain('Debes seleccionar el sexo');
    expect(mensajes).toContain('Debes seleccionar el grado escolar');
    expect(res.body.errors.length).toBe(6);
  });

  it('POST /api/post_menor - rechaza mayor de edad y cédula con letras con mensajes claros', async () => {
    const res = await request(app)
      .post('/api/post_menor')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({
        representante_id: 'c476dd23-7a6a-462d-a21d-2336e3d3be70',
        primer_nombre: 'Carlos',
        primer_apellido: 'Prueba',
        cedula: 'ABC1234',
        fecha_nacimiento: '2000-01-15',
        sexo: 'masculino',
        grado_escolar: '5to_Año',
      });
    expect(res.status).toBe(400);
    const mensajes = res.body.errors.map((issue) => issue.message);
    expect(mensajes).toContain('La cédula debe contener solo números');
    expect(mensajes).toContain('El participante debe ser menor de 18 años');
  });

  it('Ciclo completo CRUD admin (POST -> GET -> PUT -> cambiar estado -> limpieza)', async () => {
    const SUPERADMIN_ID = 'c476dd23-7a6a-462d-a21d-2336e3d3be70';
    const cedula_temp = String(88000000 + Math.floor(Math.random() * 900000));
    let menor_creado_id = null;

    try {
      const res_post = await request(app)
        .post('/api/post_menor')
        .set('Authorization', `Bearer ${tokenAdmin}`)
        .send({
          representante_id: SUPERADMIN_ID,
          primer_nombre: '  Sofía   Elena  ',
          primer_apellido: '  Ramírez  ',
          cedula: cedula_temp,
          fecha_nacimiento: '2016-08-20',
          sexo: 'femenino',
          grado_escolar: '4to_Grado',
          institucion_id: null,
          estado: 'activo',
        });
      expect(res_post.status).toBe(201);
      menor_creado_id = res_post.body?.datos?.id;
      expect(menor_creado_id).toBeTruthy();

      const res_get = await request(app)
        .get(`/api/menor_id/${menor_creado_id}`)
        .set('Authorization', `Bearer ${tokenAdmin}`);
      expect(res_get.status).toBe(200);
      expect(res_get.body.primer_nombre).toBe('Sofía Elena');
      expect(res_get.body.primer_apellido).toBe('Ramírez');
      expect(res_get.body.fecha_nacimiento).toBe('2016-08-20');

      const res_put = await request(app)
        .put(`/api/editar_menor/${menor_creado_id}`)
        .set('Authorization', `Bearer ${tokenAdmin}`)
        .send({
          grado_escolar: '5to_Grado',
          cedula: '',
        });
      expect(res_put.status).toBe(200);
      expect(res_put.body.datos.grado_escolar).toBe('5to_Grado');
      expect(res_put.body.datos.cedula).toBeNull();

      const res_inactivar = await request(app)
        .put(`/api/cambiar_estado_menor/${menor_creado_id}`)
        .set('Authorization', `Bearer ${tokenAdmin}`)
        .send({ estado: 'inactivo' });
      expect(res_inactivar.status).toBe(200);
      expect(res_inactivar.body.datos.estado).toBe('inactivo');

      const res_activar = await request(app)
        .put(`/api/cambiar_estado_menor/${menor_creado_id}`)
        .set('Authorization', `Bearer ${tokenAdmin}`)
        .send({ estado: 'activo' });
      expect(res_activar.status).toBe(200);
      expect(res_activar.body.datos.estado).toBe('activo');
    } finally {
      if (menor_creado_id) {
        await pool.query('DELETE FROM menores WHERE id = $1', [menor_creado_id]);
      }
    }
  });

});
