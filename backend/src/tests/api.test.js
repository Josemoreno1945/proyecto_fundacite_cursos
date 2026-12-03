import { describe, it, expect } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../app.js';

// =========================================================================
// TOKEN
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


// =========================================================================
// PRUEBAS GENERALES DEL SISTEMA
// =========================================================================
describe('Pruebas Generales del Sistema', () => {

  // 1.ESTADO DEL SERVIDOR
  it('GET /api/health - API funcionando correctamente', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.message).toBe('API funcionando correctamente');
  });

  // 2. RUTAS PÚBLICO
  it('GET /api/roles_usuarios - Lista de roles disponibles para registro público', async () => {
    const res = await request(app).get('/api/roles_usuarios');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/catalogos_registro - Catálogos reales (enums + roles) para registro', async () => {
    const res = await request(app).get('/api/catalogos_registro');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.sexo)).toBe(true);
    expect(res.body.sexo.length).toBeGreaterThan(0);
    expect(Array.isArray(res.body.nivel_instruccion)).toBe(true);
    expect(res.body.nivel_instruccion.length).toBeGreaterThan(0);
    expect(Array.isArray(res.body.roles)).toBe(true);
  });

  it('POST /api/validar_registro - Rechazar paso 1 incompleto con errores Zod en español', async () => {
    const res = await request(app)
      .post('/api/validar_registro')
      .send({ paso: 1, primer_nombre: '', primer_apellido: '', cedula: '', sexo: '', nivel_instruccion: '' });
    expect(res.status).toBe(400);
    expect(Array.isArray(res.body.errors)).toBe(true);
    expect(res.body.errors.length).toBeGreaterThan(0);
  });

  // 3. CONTROL DE ACCESO
  it('GET /api/usuarios - Rechazar acceso a ruta protegida si no se envía token', async () => {
    const res = await request(app).get('/api/usuarios');
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('No tienes el token');
  });

  it('GET /api/usuarios - Permitir acceso a ruta protegida con token válido', async () => {
    const res = await request(app)
      .get('/api/usuarios')
      .set('Authorization', `Bearer ${tokenAdmin}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  // 4. LOGIN
  it('POST /api/login - Rechazar inicio de sesión con campos vacíos', async () => {
    const res = await request(app)
      .post('/api/login')
      .send({});

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('POST /api/login - Rechazar inicio de sesión con credenciales inválidas', async () => {
    const res = await request(app)
      .post('/api/login')
      .send({
        cedula: '999999999',
        contrasena: 'ClaveInvalida1234'
      });

    expect([401, 404]).toContain(res.status);
    expect(res.body).toHaveProperty('error');
  });

});
