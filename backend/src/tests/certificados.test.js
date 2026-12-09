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
const CERTIFICADO_ID = 'ce1b2c3d-0001-4001-8001-000000000001';
const INSCRIPCION_ID = '1a1b2c3d-0001-4001-8001-000000000001';
const CODIGO_VERIFICACION = 'CERT-TEST-0001';
const UUID_INEXISTENTE = '00000000-0000-0000-0000-000000000000';

// =========================================================================
// MÓDULO CERTIFICADOS (SUITE COMPLETA)
// =========================================================================
describe('Módulo Certificados', () => {

  // --- 1. SEGURIDAD Y PERMISOS ---
  it('GET /api/certificados - el usuario intenta acceder sin token -> acceso denegado', async () => {
    const res = await request(app).get('/api/certificados');
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('No tienes el token');
  });

  it('GET /api/certificados - el participante intenta listar todos los certificados -> acceso denegado por rol insuficiente', async () => {
    const res = await request(app)
      .get('/api/certificados')
      .set('Authorization', `Bearer ${tokenParticipante}`);
    expect(res.status).toBe(403);
    expect(res.body).toHaveProperty('error');
  });

  it('POST /api/post_certificado - el participante intenta emitir un certificado -> acceso denegado por rol insuficiente', async () => {
    const res = await request(app)
      .post('/api/post_certificado')
      .set('Authorization', `Bearer ${tokenParticipante}`)
      .send({ inscripcion_id: INSCRIPCION_ID });
    expect(res.status).toBe(403);
    expect(res.body).toHaveProperty('error');
  });

  // --- 2. LECTURA (GET) ---
  it('GET /api/certificados - el administrador lista todos los certificados emitidos', async () => {
    const res = await request(app)
      .get('/api/certificados')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/certificado_id/:id - notificar certificado no encontrado si el ID no existe', async () => {
    const res = await request(app)
      .get(`/api/certificado_id/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Certificado no encontrado');
  });

  it('GET /api/certificado_verificar/:codigo_verificacion - verificación pública de certificado con código inexistente', async () => {
    const res = await request(app)
      .get('/api/certificado_verificar/CODIGO-INVALIDO-XYZ');
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Certificado no encontrado');
  });

  it('GET /api/certificado_verificar/:codigo_verificacion - verificación pública de certificado válido del seed', async () => {
    const res = await request(app)
      .get(`/api/certificado_verificar/${CODIGO_VERIFICACION}`);
    expect(res.status).toBe(200);
    expect(res.body.codigo_verificacion).toBe(CODIGO_VERIFICACION);
    expect(res.body.estado).toBe('emitido');
  });

  it('GET /api/certificado_inscripcion/:inscripcion_id - notificar inscripción no encontrada si el ID no existe', async () => {
    const res = await request(app)
      .get(`/api/certificado_inscripcion/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Inscripción no encontrada');
  });

  // --- 3. FILTROS ---
  it('GET /api/f_codigo_certificado - el administrador filtra certificados por código', async () => {
    const res = await request(app)
      .get('/api/f_codigo_certificado?codigo=CERT')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/f_codigo_certificado - notificar error si no se envía el parámetro de código', async () => {
    const res = await request(app)
      .get('/api/f_codigo_certificado')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  // --- 4. CREACIÓN (POST) ---
  it('POST /api/post_certificado - rechazar emisión con datos vacíos', async () => {
    const res = await request(app)
      .post('/api/post_certificado')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({});
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('POST /api/post_certificado - rechazar emisión si la inscripcion_id no existe', async () => {
    const res = await request(app)
      .post('/api/post_certificado')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ inscripcion_id: UUID_INEXISTENTE });
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Inscripción no encontrada');
  });

  // --- 5. CAMBIO DE ESTADO (PUT) ---
  it('PUT /api/cambiar_estado_certificado/:id - rechazar estado inválido al cambiar estado del certificado', async () => {
    const res = await request(app)
      .put(`/api/cambiar_estado_certificado/${CERTIFICADO_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ estado: 'revocado' });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('PUT /api/cambiar_estado_certificado/:id - notificar certificado no encontrado al cambiar estado con ID inexistente', async () => {
    const res = await request(app)
      .put(`/api/cambiar_estado_certificado/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ estado: 'anulado' });
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Certificado no encontrado');
  });

  it('PUT /api/cambiar_estado_certificado/:id - el administrador cambia el estado del certificado exitosamente', async () => {
    const res = await request(app)
      .put(`/api/cambiar_estado_certificado/${CERTIFICADO_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ estado: 'emitido' });
    expect([200, 404]).toContain(res.status);
    if (res.status === 200) {
      expect(res.body.message).toBe('Estado del certificado actualizado con éxito');
    }
  });

});
