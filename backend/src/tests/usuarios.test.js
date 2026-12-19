import { describe, it, expect } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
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
const USUARIO_SUPERADMIN_ID = 'c476dd23-7a6a-462d-a21d-2336e3d3be70';
const USUARIO_PARTICIPANTE_ID = 'd2ed4522-4fc4-4a88-a74c-04f86daeeb3e';
const UUID_INEXISTENTE = '00000000-0000-0000-0000-000000000000';

// =========================================================================
// MÓDULO USUARIOS (SUITE COMPLETA)
// =========================================================================
describe('Módulo Usuarios', () => {

  // --- 1. SEGURIDAD Y PERMISOS ---
  it('GET /api/usuarios - el usuario intenta acceder sin token -> acceso denegado', async () => {
    const res = await request(app).get('/api/usuarios');
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('No tienes el token');
  });

  it('GET /api/usuarios - solo el administrador puede listar usuarios -> acceso denegado a no administrador', async () => {
    const res = await request(app)
      .get('/api/usuarios')
      .set('Authorization', `Bearer ${tokenParticipante}`);
    expect(res.status).toBe(403);
    expect(res.body).toHaveProperty('error');
  });

  it('POST /api/post_usuario - el participante intenta crear un usuario -> acceso denegado por rol insuficiente', async () => {
    const res = await request(app)
      .post('/api/post_usuario')
      .set('Authorization', `Bearer ${tokenParticipante}`)
      .send({ cedula: '12345678' });
    expect(res.status).toBe(403);
    expect(res.body).toHaveProperty('error');
  });

  // --- 2. LECTURA (GET) ---
  it('GET /api/usuarios - el administrador lista todos los usuarios registrados', async () => {
    const res = await request(app)
      .get('/api/usuarios')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it('GET /api/usuarios_activos - el administrador lista únicamente los usuarios activos', async () => {
    const res = await request(app)
      .get('/api/usuarios_activos')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/usuarios_inactivos - el administrador lista únicamente los usuarios inactivos', async () => {
    const res = await request(app)
      .get('/api/usuarios_inactivos')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/usuarios_en_sesion - el usuario autenticado obtiene sus propios datos de sesión', async () => {
    const res = await request(app)
      .get('/api/usuarios_en_sesion')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('id');
  });

  it('GET /api/usuarios_id/:id - el administrador obtiene los datos de un usuario por su ID', async () => {
    const res = await request(app)
      .get(`/api/usuarios_id/${USUARIO_SUPERADMIN_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('id');
  });

  it('GET /api/usuarios_id/:id - notificar usuario no encontrado si el ID no existe', async () => {
    const res = await request(app)
      .get(`/api/usuarios_id/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Usuario no encontrado');
  });

  // --- 3. FILTROS ---
  it('GET /api/f_nombre - el administrador filtra usuarios por coincidencia de nombre o apellido', async () => {
    const res = await request(app)
      .get('/api/f_nombre?nombre=a')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/f_nombre - notificar error si no se envía el parámetro de nombre', async () => {
    const res = await request(app)
      .get('/api/f_nombre')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('GET /api/f_nombre - rechazar estado inválido en el filtro opcional', async () => {
    const res = await request(app)
      .get('/api/f_nombre?nombre=a&estado=suspendido')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('GET /api/f_cedula - el administrador filtra usuarios por coincidencia de cédula', async () => {
    const res = await request(app)
      .get('/api/f_cedula?cedula=1020')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/f_cedula - notificar error si no se envía el parámetro de búsqueda', async () => {
    const res = await request(app)
      .get('/api/f_cedula')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('GET /api/usuario_por_cedula/:cedula - el administrador obtiene un usuario por cédula exacta', async () => {
    const res = await request(app)
      .get('/api/usuario_por_cedula/10200300')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect([200, 404]).toContain(res.status);
  });

  it('GET /api/f_correo - el administrador filtra usuarios por correo electrónico', async () => {
    const res = await request(app)
      .get('/api/f_correo?correo=admin')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/f_correo - notificar error si no se envía el parámetro de correo', async () => {
    const res = await request(app)
      .get('/api/f_correo')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('GET /api/f_rol - el administrador filtra usuarios por rol', async () => {
    const res = await request(app)
      .get('/api/f_rol?nombre=participante')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  // --- 4. CREACIÓN (POST) ---
  it('POST /api/post_usuario - rechazar registro con datos vacíos', async () => {
    const res = await request(app)
      .post('/api/post_usuario')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({});
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('POST /api/post_usuario - rechazar registro de usuario con cédula duplicada', async () => {
    const res = await request(app)
      .post('/api/post_usuario')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({
        cedula: '10200300',
        primer_nombre: 'Test',
        primer_apellido: 'Duplicado',
        sexo: 'masculino',
        nivel_instruccion: 'bachiller',
        estado: 'activo',
        correo: 'cedula_duplicada@test.com',
        contrasena: 'Clave1234!',
        rol_id: '19a0c8be-eec3-42e5-a344-08a17c46df9a'
      });
    expect([409]).toContain(res.status);
    expect(res.body).toHaveProperty('error');
  });

  // --- 5. EDICIÓN (PUT) ---
  it('PUT /api/editar_usuario/:id - rechazar edición si se envían campos vacíos', async () => {
    const res = await request(app)
      .put(`/api/editar_usuario/${USUARIO_PARTICIPANTE_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({});
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('PUT /api/editar_usuario/:id - notificar usuario no encontrado al editar un ID inexistente', async () => {
    const res = await request(app)
      .put(`/api/editar_usuario/${UUID_INEXISTENTE}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ correo: 'fantasma@test.com' });
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Usuario no encontrado');
  });

  it('PUT /api/editar_usuario/:id - el administrador actualiza el correo de un usuario exitosamente', async () => {
    const res = await request(app)
      .put(`/api/editar_usuario/${USUARIO_PARTICIPANTE_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ correo: 'participante_test_actualizado@test.com' });
    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Usuario actualizado con éxito');
    expect(res.body).toHaveProperty('datos');
  });

  // --- 6. CAMBIO DE ESTADO (PUT) ---
  it('PUT /api/cambiar_estado_usuario/:id - rechazar estado inválido al cambiar estado del usuario', async () => {
    const res = await request(app)
      .put(`/api/cambiar_estado_usuario/${USUARIO_PARTICIPANTE_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ estado: 'suspendido' });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('PUT /api/cambiar_estado_usuario/:id - el administrador cambia el estado del usuario exitosamente', async () => {
    const res = await request(app)
      .put(`/api/cambiar_estado_usuario/${USUARIO_PARTICIPANTE_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ estado: 'activo' });
    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Estado del usuario actualizado con éxito');
  });

  // --- 7. REGISTRO PÚBLICO ---
  it('POST /api/validar_registro - rechazar teléfono con letras en paso 2', async () => {
    const res = await request(app)
      .post('/api/validar_registro')
      .send({ paso: 2, correo: 'prueba_tel@test.com', telefono: '41414124sss' });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('POST /api/validar_registro - rechazar rol superadmin en paso 3', async () => {
    const res = await request(app)
      .post('/api/validar_registro')
      .send({ paso: 3, rol_id: '19a0c8be-eec3-42e5-a344-08a17c46df9a' });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('PUT /api/editar_usuario/:id - rechazar teléfono inválido con letras', async () => {
    const res = await request(app)
      .put(`/api/editar_usuario/${USUARIO_PARTICIPANTE_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ telefono: '41414124sss' });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('POST /api/post_usuario - rechazar creación de usuario con rol superadmin', async () => {
    const res = await request(app)
      .post('/api/post_usuario')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({
        cedula: '98765432',
        primer_nombre: 'Nuevo',
        primer_apellido: 'Admin',
        sexo: 'masculino',
        nivel_instruccion: 'universitario',
        estado: 'activo',
        correo: 'nuevo_superadmin@test.com',
        contrasena: 'Clave1234!',
        rol_id: '19a0c8be-eec3-42e5-a344-08a17c46df9a',
      });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('POST /api/validar_registro - rechazar paso con propiedad de prototipo sin caer en 500', async () => {
    const res = await request(app)
      .post('/api/validar_registro')
      .send({ paso: 'toString' });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('POST /api/validar_registro - no omitir validación de BD cuando paso llega como string "1"', async () => {
    const res = await request(app)
      .post('/api/validar_registro')
      .send({
        paso: '1',
        primer_nombre: 'Carlos',
        primer_apellido: 'Prueba',
        cedula: '10200300',
        sexo: 'masculino',
        nivel_instruccion: 'bachiller',
      });
    expect(res.status).toBe(409);
    expect(res.body).toHaveProperty('error');
  });

  it('POST /api/validar_registro - rechazar rol superadmin cuando paso llega como string "3"', async () => {
    const res = await request(app)
      .post('/api/validar_registro')
      .send({ paso: '3', rol_id: '19a0c8be-eec3-42e5-a344-08a17c46df9a' });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('GET /api/usuarios_en_sesion - rechazar token válido de usuario inactivo en BD', async () => {
    const cedula_tmp = `${Date.now()}`.slice(-10);
    const { rows } = await pool.query(
      `INSERT INTO usuarios (rol_id, cedula, primer_nombre, primer_apellido, sexo, nivel_instruccion, correo, contrasena, estado)
       VALUES ('d2ed4522-4fc4-4a88-a74c-04f86daeeb3e', $1, 'Inactivo', 'Prueba', 'otro', 'bachiller', $2, 'hash_tmp', 'inactivo')
       RETURNING id`,
      [cedula_tmp, `inactivo_${cedula_tmp}@test.com`]
    );
    const id_tmp = rows[0].id;
    try {
      const token_inactivo = jwt.sign(
        { id: id_tmp, cedula: cedula_tmp, rol: 'participante' },
        process.env.JWT_SECRET || 'secret',
        { expiresIn: '1h' }
      );
      const res = await request(app)
        .get('/api/usuarios_en_sesion')
        .set('Authorization', `Bearer ${token_inactivo}`);
      expect(res.status).toBe(403);
      expect(res.body.error).toBe('Tu cuenta se encuentra inactiva. Contacta al administrador');
    } finally {
      await pool.query('DELETE FROM usuarios WHERE id = $1', [id_tmp]);
    }
  });

  it('PUT /api/cambiar_estado_usuario/:id - rechazar autocambio de estado del usuario en sesión', async () => {
    const res = await request(app)
      .put(`/api/cambiar_estado_usuario/${USUARIO_SUPERADMIN_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ estado: 'activo' });
    expect(res.status).toBe(403);
    expect(res.body).toHaveProperty('error');
  });

  it('db.js - pg.Pool registra listener para evento error', () => {
    expect(pool.listenerCount('error')).toBeGreaterThan(0);
  });

  it('POST /api/registro - rechazar registro público con datos incompletos', async () => {
    const res = await request(app)
      .post('/api/registro')
      .send({});
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('GET /api/usuarios y /api/usuarios_id/:id - incluir institucion_id, usuario_protegido y fechas para el frontend', async () => {
    const resLista = await request(app)
      .get('/api/usuarios')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(resLista.status).toBe(200);
    const facilitador = resLista.body.find((u) => u.cedula === '20000003');
    expect(facilitador).toBeDefined();
    expect(facilitador.institucion_id).toBe('11a2b3c4-0001-4001-8001-000000000001');
    expect(typeof facilitador.usuario_protegido).toBe('boolean');

    const resDetalle = await request(app)
      .get(`/api/usuarios_id/${USUARIO_SUPERADMIN_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(resDetalle.status).toBe(200);
    expect(resDetalle.body.creado_en).toBeTruthy();
    expect(resDetalle.body.usuario_protegido).toBe(true);
  });

  it('PUT /api/editar_usuario/:id - rechazar campos extra no editables (.strict)', async () => {
    const res = await request(app)
      .put(`/api/editar_usuario/${USUARIO_PARTICIPANTE_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ correo: 'participante_test_actualizado@test.com', estado: 'inactivo', rol_id: '19a0c8be-eec3-42e5-a344-08a17c46df9a' });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('POST /api/validar_registro - detectar correo duplicado sin distinguir mayúsculas/minúsculas', async () => {
    const res = await request(app)
      .post('/api/validar_registro')
      .send({ paso: 2, correo: 'SUPERADMIN@FUNDACITE.GOB.VE' });
    expect(res.status).toBe(409);
    expect(res.body.error).toBe('El email ya está registrado');
  });

  it('GET /api/f_nombre - rechazar búsqueda con solo espacios en blanco', async () => {
    const res = await request(app)
      .get('/api/f_nombre?nombre=%20%20%20')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('POST /api/cambiar_contrasena - devolver 401 Token inválido si el token tiene un id no-UUID', async () => {
    const token_falso = jwt.sign(
      { id: 'no-es-uuid', purpose: 'recuperar_contrasena' },
      process.env.JWT_SECRET || 'secret'
    );
    const res = await request(app)
      .post('/api/cambiar_contrasena')
      .send({ token: token_falso, contrasena: 'NuevaClave123' });
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Token inválido');
  });

  // --- 8. POLÍTICAS DE LOGIN, CONSISTENCIA DE RUTAS Y JERARQUÍA ADMIN ---
  it('POST /api/login - unificar error 401 entre cédula inexistente y contraseña incorrecta (sin revelar cuenta inactiva con clave mala)', async () => {
    const resInexistente = await request(app)
      .post('/api/login')
      .send({ cedula: '88887777', contrasena: 'ClaveFalsa123' });
    expect(resInexistente.status).toBe(401);
    expect(resInexistente.body.error).toBe('Cédula o contraseña incorrectas');

    const resClaveMala = await request(app)
      .post('/api/login')
      .send({ cedula: '31242343', contrasena: 'ClaveIncorrecta99' });
    expect(resClaveMala.status).toBe(401);
    expect(resClaveMala.body.error).toBe(resInexistente.body.error);

    const cedula_tmp = `91${Date.now()}`.slice(0, 10);
    const hash = await bcrypt.hash('Inactivo123', 10);
    const { rows } = await pool.query(
      `INSERT INTO usuarios (rol_id, cedula, primer_nombre, primer_apellido, sexo, nivel_instruccion, correo, contrasena, estado)
       VALUES ('d2ed4522-4fc4-4a88-a74c-04f86daeeb3e', $1, 'Prueba', 'Inactivo', 'otro', 'bachiller', $2, $3, 'inactivo')
       RETURNING id`,
      [cedula_tmp, `login_inactivo_${cedula_tmp}@test.com`, hash]
    );
    const id_tmp = rows[0].id;
    try {
      const resInactivoClaveMala = await request(app)
        .post('/api/login')
        .send({ cedula: cedula_tmp, contrasena: 'OtraClave999' });
      expect(resInactivoClaveMala.status).toBe(401);
      expect(resInactivoClaveMala.body.error).toBe('Cédula o contraseña incorrectas');

      const resInactivoClaveOk = await request(app)
        .post('/api/login')
        .send({ cedula: cedula_tmp, contrasena: 'Inactivo123' });
      expect(resInactivoClaveOk.status).toBe(403);
      expect(resInactivoClaveOk.body.error).toBe('Tu cuenta se encuentra inactiva. Contacta al administrador');
    } finally {
      await pool.query('DELETE FROM usuarios WHERE id = $1', [id_tmp]);
    }
  });

  it('GET /api/usuario_por_cedula/:cedula - incluir campos consistentes (profesion_id, institucion_id, usuario_protegido, fechas) sin contraseña', async () => {
    const res = await request(app)
      .get('/api/usuario_por_cedula/20000003')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('profesion_id');
    expect(res.body).toHaveProperty('institucion_id');
    expect(res.body).toHaveProperty('usuario_protegido');
    expect(res.body).toHaveProperty('creado_en');
    expect(res.body).toHaveProperty('actualizado_en');
    expect(res.body.rol).toBe('facilitador');
    expect(res.body.contrasena).toBeUndefined();
  });

  it('GET /api/usuarios_ver/:id - ruta duplicada eliminada responde 404', async () => {
    const res = await request(app)
      .get(`/api/usuarios_ver/${USUARIO_SUPERADMIN_ID}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Ruta no encontrada');
  });

  it('Jerarquía superadmin > administrador - bloquear que un administrador cree, edite o cambie estado de otro administrador', async () => {
    const { rows: rolesRows } = await pool.query(
      `SELECT id FROM roles WHERE nombre = 'administrador' LIMIT 1`
    );
    expect(rolesRows.length).toBe(1);
    const rolAdminId = rolesRows[0].id;

    const sufijo = `${Date.now()}`.slice(-6);
    const idsCreados = [];

    try {
      // 1. superadmin crea Admin A y Admin B
      const resCrearA = await request(app)
        .post('/api/post_usuario')
        .set('Authorization', `Bearer ${tokenAdmin}`)
        .send({
          cedula: `71${sufijo}`,
          primer_nombre: 'Admin',
          primer_apellido: 'Uno',
          sexo: 'masculino',
          nivel_instruccion: 'universitario',
          correo: `admin_a_${sufijo}@test.com`,
          rol_id: rolAdminId,
          estado: 'activo',
          contrasena: 'AdminPass123',
        });
      expect(resCrearA.status).toBe(201);
      const adminA = resCrearA.body.datos;
      idsCreados.push(adminA.id);

      const resCrearB = await request(app)
        .post('/api/post_usuario')
        .set('Authorization', `Bearer ${tokenAdmin}`)
        .send({
          cedula: `72${sufijo}`,
          primer_nombre: 'Admin',
          primer_apellido: 'Dos',
          sexo: 'femenino',
          nivel_instruccion: 'universitario',
          correo: `admin_b_${sufijo}@test.com`,
          rol_id: rolAdminId,
          estado: 'activo',
          contrasena: 'AdminPass123',
        });
      expect(resCrearB.status).toBe(201);
      const adminB = resCrearB.body.datos;
      idsCreados.push(adminB.id);

      const tokenAdminA = jwt.sign(
        { id: adminA.id, cedula: adminA.cedula, rol: 'administrador' },
        process.env.JWT_SECRET || 'secret',
        { expiresIn: '1h' }
      );

      // 2. Admin A NO puede validar paso 3 con rol administrador
      const resPaso3Admin = await request(app)
        .post('/api/validar_registro')
        .set('Authorization', `Bearer ${tokenAdminA}`)
        .send({ paso: 3, rol_id: rolAdminId, estado: 'activo' });
      expect(resPaso3Admin.status).toBe(403);
      expect(resPaso3Admin.body.error).toBe('Solo el superadministrador puede asignar el rol de administrador');

      // 3. superadmin SÍ puede validar paso 3 con rol administrador
      const resPaso3Super = await request(app)
        .post('/api/validar_registro')
        .set('Authorization', `Bearer ${tokenAdmin}`)
        .send({ paso: 3, rol_id: rolAdminId, estado: 'activo' });
      expect(resPaso3Super.status).toBe(200);
      expect(resPaso3Super.body.valido).toBe(true);

      // 4. Admin A NO puede crear otro administrador
      const resCrearDesdeAdmin = await request(app)
        .post('/api/post_usuario')
        .set('Authorization', `Bearer ${tokenAdminA}`)
        .send({
          cedula: `73${sufijo}`,
          primer_nombre: 'Admin',
          primer_apellido: 'Tres',
          sexo: 'otro',
          nivel_instruccion: 'universitario',
          correo: `admin_c_${sufijo}@test.com`,
          rol_id: rolAdminId,
          estado: 'activo',
          contrasena: 'AdminPass123',
        });
      expect(resCrearDesdeAdmin.status).toBe(403);
      expect(resCrearDesdeAdmin.body.error).toBe('Solo el superadministrador puede asignar el rol de administrador');

      // 5. Admin A NO puede editar a Admin B
      const resEditarB = await request(app)
        .put(`/api/editar_usuario/${adminB.id}`)
        .set('Authorization', `Bearer ${tokenAdminA}`)
        .send({ correo: `hacked_${sufijo}@test.com` });
      expect(resEditarB.status).toBe(403);
      expect(resEditarB.body.error).toBe('No puedes modificar este usuario');

      // 6. Admin A SÍ puede editar su propio perfil
      const resEditarPropio = await request(app)
        .put(`/api/editar_usuario/${adminA.id}`)
        .set('Authorization', `Bearer ${tokenAdminA}`)
        .send({ correo: `admin_a_editado_${sufijo}@test.com` });
      expect(resEditarPropio.status).toBe(200);

      // 7. Admin A NO puede desactivar a Admin B
      const resDesactivarB = await request(app)
        .put(`/api/cambiar_estado_usuario/${adminB.id}`)
        .set('Authorization', `Bearer ${tokenAdminA}`)
        .send({ estado: 'inactivo' });
      expect(resDesactivarB.status).toBe(403);
      expect(resDesactivarB.body.error).toBe('No puedes modificar este usuario');

      // 8. superadmin SÍ puede editar y cambiar estado de Admin B
      const resSuperEditarB = await request(app)
        .put(`/api/editar_usuario/${adminB.id}`)
        .set('Authorization', `Bearer ${tokenAdmin}`)
        .send({ correo: `admin_b_super_${sufijo}@test.com` });
      expect(resSuperEditarB.status).toBe(200);

      const resSuperDesactivarB = await request(app)
        .put(`/api/cambiar_estado_usuario/${adminB.id}`)
        .set('Authorization', `Bearer ${tokenAdmin}`)
        .send({ estado: 'inactivo' });
      expect(resSuperDesactivarB.status).toBe(200);
    } finally {
      if (idsCreados.length > 0) {
        await pool.query('DELETE FROM usuarios WHERE id = ANY($1::uuid[])', [idsCreados]);
      }
    }
  });

  it('POST /api/validar_registro - rechazar correos con dominio/extensión inválida (ej: gmail.comaa, gmail.co) y aceptar dominios válidos', async () => {
    for (const correo_malo of [
      'jose@gmail.comaa',
      'jose@gmail.co',
      'jose@hotmail.comxx',
      'usuario@fundacite.gob.veaa',
    ]) {
      const resMalo = await request(app)
        .post('/api/validar_registro')
        .send({ paso: 2, correo: correo_malo });
      expect(resMalo.status).toBe(400);
      expect(resMalo.body).toHaveProperty('error');
    }

    for (const correo_ok of [
      `valido_${Date.now()}@gmail.com`,
      `institucional_${Date.now()}@fundacite.gob.ve`,
    ]) {
      const resOk = await request(app)
        .post('/api/validar_registro')
        .send({ paso: 2, correo: correo_ok });
      expect(resOk.status).toBe(200);
      expect(resOk.body.valido).toBe(true);
    }
  });

});
