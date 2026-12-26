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
    cedula: '31242343',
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

  it('POST /api/login - Iniciar sesión exitosamente con el superadmin del seed', async () => {
    const res = await request(app)
      .post('/api/login')
      .send({
        cedula: '31242343',
        contrasena: 'Admin1234'
      });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('token');
    expect(res.body.usuario.cedula).toBe('31242343');
    expect(res.body.usuario.rol).toBe('superadmin');
  });

  // 5. MANEJO CENTRALIZADO DE ERRORES Y VALIDACIONES ESTRICTAS
  it('GET /api/ruta_que_no_existe - Responder 404 en JSON limpio', async () => {
    const res = await request(app).get('/api/ruta_que_no_existe');
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Ruta no encontrada');
  });

  it('POST /api/login - Rechazar JSON malformado en español sin exponer detalles internos', async () => {
    const res = await request(app)
      .post('/api/login')
      .set('Content-Type', 'application/json')
      .send('{"cedula": "31242343",');
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('El formato JSON de la petición es inválido');
  });

  it('POST /api/post_curso_taller - Rechazar tipos numéricos inválidos con mensaje en español (Zod v4)', async () => {
    const res = await request(app)
      .post('/api/post_curso_taller')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({
        nombre: '   ',
        dirigido_a: 'adultos',
        total_horas: 'veinte',
        cupos_totales: 'diez',
      });
    expect(res.status).toBe(400);
    expect(Array.isArray(res.body.errors)).toBe(true);
    expect(res.body.errors.some((e) => /Invalid input/i.test(e.message))).toBe(false);
    expect(res.body.errors.some((e) => e.path.includes('nombre'))).toBe(true);
  });

  it('POST /api/post_curso_taller - Rechazar campos extra no permitidos (.strict)', async () => {
    const res = await request(app)
      .post('/api/post_curso_taller')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({
        nombre: 'Curso Estricto Test',
        dirigido_a: 'adultos',
        total_horas: 10,
        cupos_totales: 20,
        cupos_disponibles: 999,
      });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('POST /api/post_clases - Rechazar enlace_acceso con protocolo no http/https', async () => {
    const fecha_futura = `${new Date().getFullYear() + 1}-07-01`;
    const res = await request(app)
      .post('/api/post_clases')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({
        curso_taller_id: 'a1b2c3d4-0001-4001-8001-000000000001',
        numero_clase: 99,
        titulo: 'Clase XSS',
        fecha: fecha_futura,
        hora_inicio: '09:00',
        hora_fin: '11:00',
        modalidad: 'virtual',
        enlace_acceso: 'javascript:alert(1)',
      });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('POST /api/post_menor - Rechazar menor mayor de edad o cédula con letras', async () => {
    const res = await request(app)
      .post('/api/post_menor')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({
        representante_id: 'a4e11000-0001-4001-8001-000000000001',
        cedula: 'ABC-12345',
        primer_nombre: 'Adulto',
        primer_apellido: 'Prueba',
        fecha_nacimiento: '1990-01-01',
        sexo: 'masculino',
        grado_escolar: '4to_Grado',
      });
    expect(res.status).toBe(400);
    expect(res.body.errors.length).toBeGreaterThanOrEqual(2);
  });

  it('GET /api/f_tipo_institucion - Rechazar tipo inválido en filtro', async () => {
    const res = await request(app)
      .get('/api/f_tipo_institucion?tipo=tipo_inexistente')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('POST /api/post_asistencia - Rechazar asistencia en clase pendiente', async () => {
    const res = await request(app)
      .post('/api/post_asistencia')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({
        clase_id: 'c11b2c3d-0002-4002-8002-000000000002',
        inscripcion_id: '1a1b2c3d-0001-4001-8001-000000000001',
        asistio: 'asistio',
      });
    expect(res.status).toBe(409);
    expect(res.body.error).toContain('pendiente');
  });

  it('PUT /api/editar_asistencia/:id - Rechazar campos extra y modificación con certificado emitido', async () => {
    const resExtra = await request(app)
      .put('/api/editar_asistencia/a51b2c3d-0001-4001-8001-000000000001')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ asistio: 'no_asistio', clase_id: 'c11b2c3d-0001-4001-8001-000000000001' });
    expect(resExtra.status).toBe(400);

    const resCert = await request(app)
      .put('/api/editar_asistencia/a51b2c3d-0001-4001-8001-000000000001')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ asistio: 'no_asistio' });
    expect(resCert.status).toBe(409);
    expect(resCert.body.error).toContain('certificado');
  });

});
