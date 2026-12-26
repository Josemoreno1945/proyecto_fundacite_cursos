import {
  get_u_activo,
  get_u_inactivo,
  get_usuario,
  get_usuario_id,
  get_sesion_usuario_id,
  get_usuario_por_correo,
  get_usuario_por_cedula,
  get_usuario_por_telefono,
  get_roles_disponibles,
  post_usuario,
  put_usuario,
  put_contrasena,
  filtro_nombre,
  filtro_cedula,
  filtro_correo,
  filtro_rol,
  cambiar_estado_usuario,
} from "../models/usuarios.models.js";

import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import usuario_schemas, {
  base_usuario_schemas,
  usuario_put_schemas,
  usuario_estado_schema,
  olvido_contrasena_schema,
  cambiar_contrasena_schema,
} from "../schemas/usuarios.schemas.js";
import login_schemas from "../schemas/login.schemas.js";
import registro_schemas from "../schemas/registro.schemas.js";
import nodemailer from "nodemailer";
import { get_institucion_id } from "../models/instituciones.models.js";
import { get_profesion_id } from "../models/profesiones.models.js";
import { get_rol_id } from "../models/roles.models.js";

import { errors, throwError, validar_esquema } from "../utils/errors.js";
import { send_success, success_messages } from "../utils/success.js";

const ROLES_CON_INSTITUCION = ["representante_institucional", "facilitador"];
const PROPOSITO_RESET = "recuperar_contrasena";
const secreto_reset = (hash_contrasena) => `${process.env.JWT_SECRET}:${hash_contrasena}`;





const validar_institucion_para_rol = async (institucion_id, nombre_rol) => {
  if (!institucion_id) return;

  if (!ROLES_CON_INSTITUCION.includes(nombre_rol)) {
    throwError(errors.institucion_rol_no_permitida);
  }

  const institucion = await get_institucion_id(institucion_id);
  if (!institucion) {
    throwError(errors.institucion_no_encontrada);
  }
  if (institucion.estado !== "activo") {
    throwError(errors.institucion_inactiva);
  }
};

const validar_estado_filtro = (estado) => {
  if (!estado) return null;
  const estados_validos = ["activo", "inactivo"];
  if (!estados_validos.includes(estado)) {
    throwError(errors.datos_invalidos);
  }
  return estado;
};

//---------------------------------Filtro------------------------------------
export const c_filtrar_nombre = async (req, res, next) => {
  try {
    const nombre = typeof req.query.nombre === "string" ? req.query.nombre.trim() : "";
    const { estado } = req.query;
    if (!nombre) {
      throwError(errors.campos_faltantes);
    }
    const estado_validado = validar_estado_filtro(estado);
    const rows = await filtro_nombre(nombre, estado_validado);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_filtrar_cedula = async (req, res, next) => {
  try {
    const cedula = typeof req.query.cedula === "string" ? req.query.cedula.trim() : "";
    const { estado } = req.query;
    if (!cedula) {
      throwError(errors.campos_faltantes);
    }
    const estado_validado = validar_estado_filtro(estado);
    const rows = await filtro_cedula(cedula, estado_validado);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_filtrar_correo = async (req, res, next) => {
  try {
    const correo = typeof req.query.correo === "string" ? req.query.correo.trim() : "";
    const { estado } = req.query;
    if (!correo) {
      throwError(errors.campos_faltantes);
    }
    const estado_validado = validar_estado_filtro(estado);
    const rows = await filtro_correo(correo, estado_validado);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_filtrar_rol = async (req, res, next) => {
  try {
    const nombre = typeof req.query.nombre === "string" ? req.query.nombre.trim() : "";
    const { estado } = req.query;
    if (!nombre) {
      throwError(errors.campos_faltantes);
    }
    const estado_validado = validar_estado_filtro(estado);
    const rows = await filtro_rol(nombre, estado_validado);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};
//se entiende 

//---------------------------------Get---------------------------------------
export const c_get_usuarios_en_sesion = async (req, res, next) => {
  try {
    const id = req.usuarios.id;
    const rows = await get_usuario_id(id);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};
//se entiende 

export const c_get_usuarios_id = async (req, res, next) => {
  try {
    const id = req.params.id;
    const rows = await get_usuario_id(id);
    if (!rows) {
      throwError(errors.usuario_no_encontrado);
    }
    res.json(rows);
  } catch (error) {
    next(error);
  }
};
//se entiende , explicar get usuario id y get usuario en sesion , es lo mismo ? 

export const c_get_usuarios = async (req, res, next) => {
  try {
    const rows = await get_usuario();
    res.json(rows);
  } catch (error) {
    next(error);
  }
};
//se entiende 

export const c_get_usuarios_inactivos = async (req, res, next) => {
  try {
    const rows = await get_u_inactivo();
    res.json(rows);
  } catch (error) {
    next(error);
  }
};
//se entiende 

export const c_get_usuarios_activos = async (req, res, next) => {
  try {
    const rows = await get_u_activo();
    res.json(rows);
  } catch (error) {
    next(error);
  }
};
//se entiende 


//--------------------------------------get por correo---------------------------
export const c_get_correo = async (req, res, next) => {
  try {
    const correo = req.params.correo;
    const rows = await get_usuario_por_correo(correo);
    if (!rows) {
      throwError(errors.usuario_no_encontrado);
    }
    res.json(rows);
  } catch (error) {
    next(error);
  }
};
//se entiende 
//--------------------------------------get por cedula---------------------------
export const c_get_usuario_por_cedula = async (req, res, next) => {
  try {
    const cedula = req.params.cedula;
    const rows = await get_usuario_por_cedula(cedula);
    if (!rows) {
      throwError(errors.usuario_no_encontrado);
    }
    delete rows.contrasena;
    res.json(rows);
  } catch (error) {
    next(error);
  }
};
//se entiende 



//-------------------------------Post-----------------------------------------
export const c_post_usuario = async (req, res, next) => {
  try {
    const datos = validar_esquema(usuario_schemas, req.body);

    //-------------------------------------------------------------
    const cedula_existe = await get_usuario_por_cedula(datos.cedula);
    if (cedula_existe) {
      throwError(errors.usuario_cedula_duplicada);
    }

    if (datos.correo) {
      const correo_existe = await get_usuario_por_correo(datos.correo);
      if (correo_existe) {
        throwError(errors.usuario_correo_duplicado);
      }
    }

    if (datos.telefono) {
      const telefono_existe = await get_usuario_por_telefono(datos.telefono);
      if (telefono_existe) {
        throwError(errors.usuario_telefono_duplicado);
      }
    }

    const rol_sel = await get_rol_id(datos.rol_id);
    if (!rol_sel) {
      throwError(errors.rol_no_encontrado);
    }

    if (rol_sel.estado !== "activo") {
      throwError(errors.rol_inactivo);
    }

    if (rol_sel.nombre === "superadmin") {
      throwError(errors.rol_no_selecionable);
    }

    if (rol_sel.nombre === "administrador" && req.usuarios?.rol !== "superadmin") {
      throwError(errors.rol_solo_superadmin);
    }

    if (datos.profesion_id) {
      const profesion = await get_profesion_id(datos.profesion_id);
      if (!profesion) {
        throwError(errors.profesion_no_encontrada);
      }
    }

    await validar_institucion_para_rol(datos.institucion_id, rol_sel.nombre);
    //--------------------------------------------------------------

    const salt = await bcrypt.genSalt(10);
    const contrasena_hasheada = await bcrypt.hash(datos.contrasena, salt);
    const datos_para_guardar = {
      ...datos,
      contrasena: contrasena_hasheada,
    };
    const row = await post_usuario(datos_para_guardar);
    delete row?.contrasena;
    return send_success(res, success_messages.usuario_creado, row);
  } catch (error) {
    next(error);
  }
};

//--------------------------------Editar (correo, teléfono e institución)----------------------------------------
export const c_editar_usuario = async (req, res, next) => {
  try {
    const id = req.params.id;
    const es_propio = req.usuarios?.id === id;
    const es_admin = req.usuarios?.rol === "superadmin" || req.usuarios?.rol === "administrador";

    if (!es_propio && !es_admin) {
      throwError(errors.acceso_denegado);
    }

    const datos = validar_esquema(usuario_put_schemas, req.body);
    //--------------------------------------------------------------
    if (Object.keys(datos).length === 0) {
      throwError(errors.campos_faltantes);
    }

    //--------------------------------------------------------------
    const usuario_actual = await get_usuario_id(id);
    if (!usuario_actual) {
      throwError(errors.usuario_no_encontrado);
    }

    if (usuario_actual.usuario_protegido && !es_propio) {
      throwError(errors.usuario_protegido);
    }

    if (
      (usuario_actual.rol === "superadmin" || usuario_actual.rol === "administrador") &&
      !es_propio &&
      req.usuarios?.rol !== "superadmin"
    ) {
      throwError(errors.usuario_protegido);
    }

    //--------------------------------------------------------------
    const { correo, telefono, institucion_id } = datos;

    if (correo) {
      const correo_existe = await get_usuario_por_correo(correo, id);
      if (correo_existe) {
        throwError(errors.usuario_correo_duplicado);
      }
    }
    if (telefono) {
      const telefono_existe = await get_usuario_por_telefono(telefono, id);
      if (telefono_existe) {
        throwError(errors.usuario_telefono_duplicado);
      }
    }
    if (institucion_id !== undefined && !es_admin) {
      throwError(errors.no_autorizado);
    }
    await validar_institucion_para_rol(institucion_id, usuario_actual.rol);

    //--------------------------------------------------------------
    const correo_final = correo !== undefined ? correo : usuario_actual.correo;
    const telefono_final = telefono !== undefined ? telefono : usuario_actual.telefono;
    if (!correo_final && !telefono_final) {
      throwError(errors.contacto_requerido);
    }

    const rows = await put_usuario(id, datos);
    if (!rows) {
      throwError(errors.usuario_no_encontrado);
    }
    delete rows?.contrasena;
    return send_success(res, success_messages.usuario_actualizado, rows);
  } catch (error) {
    next(error);
  }
};

//-------------------------------Cambiar estado (activo / inactivo)-----------------------------------------
export const c_cambiar_estado_usuario = async (req, res, next) => {
  try {
    const id = req.params.id;
    const { estado } = validar_esquema(usuario_estado_schema, req.body);

    const usuario_actual = await get_usuario_id(id);
    if (!usuario_actual) {
      throwError(errors.usuario_no_encontrado);
    }

    if (usuario_actual.usuario_protegido) {
      throwError(errors.usuario_protegido);
    }

    if (
      (usuario_actual.rol === "superadmin" || usuario_actual.rol === "administrador") &&
      req.usuarios?.rol !== "superadmin"
    ) {
      throwError(errors.usuario_protegido);
    }

    if (id === req.usuarios?.id) {
      throwError(errors.usuario_protegido);
    }

    //--------------------------------------------------------------
    const row = await cambiar_estado_usuario(id, estado);

    delete row?.contrasena;
    return send_success(res, success_messages.usuario_estado_actualizado, row);
  } catch (error) {
    next(error);
  }
};




//---------------------Login----------------------------------------------------------
export const login = async (req, res, next) => {
  try {
    // 1. Validar con Zod
    const datos = validar_esquema(login_schemas, req.body);
    //---------------------------------------------------------------------
    // 2. Buscar al usuario por cédula
    const usuario = await get_usuario_por_cedula(datos.cedula);
    if (!usuario) {
      throwError(errors.credenciales_invalidas);
    }

    // 3. Comparar la contraseña antes de revelar el estado de la cuenta
    const valid = await bcrypt.compare(datos.contrasena, usuario.contrasena);
    if (!valid) {
      throwError(errors.credenciales_invalidas);
    }

    // 4. Verificar estado de la cuenta
    if (usuario.estado !== "activo") {
      throwError(errors.cuenta_inactiva);
    }

    // 5. Generar el token
    const token = jwt.sign(
      { id: usuario.id,
        cedula: usuario.cedula,
        rol: usuario.rol
      },
      process.env.JWT_SECRET,
      { expiresIn: "24h" }
    );

    // 6. Responder
    res.status(success_messages.login_exitoso.status).json({
      message: success_messages.login_exitoso.message,
      token,
      usuario: {
        id: usuario.id,
        cedula: usuario.cedula,
        primer_nombre: usuario.primer_nombre,
        primer_apellido: usuario.primer_apellido,
        rol_id: usuario.rol_id,
        rol: usuario.rol,
      },
    });
  } catch (error) {
    next(error);
  }
};

//---------------------Registro----------------------------------------------------------


export const registro = async (req, res, next) => {
  try {
    // 1. Validar con Zod
    const datos = validar_esquema(registro_schemas, req.body);

    //-------------------------------------------------------------
    // 2. VALIDAR QUE EL ROL ESTÉ PERMITIDO PARA EL AUTOREGISTRO
    const roles_permitidos = await get_roles_disponibles();
    const rol_sel = roles_permitidos.find((rol) => rol.id === datos.rol_id);

    if (!rol_sel) {
      throwError(errors.rol_no_selecionable);
    }

    // 3. Verificar duplicados de cédula, correo y teléfono
    const cedula_existe = await get_usuario_por_cedula(datos.cedula);
    if (cedula_existe) {
      throwError(errors.usuario_cedula_duplicada);
    }

    if (datos.correo) {
      const correo_existe = await get_usuario_por_correo(datos.correo);
      if (correo_existe) {
        throwError(errors.usuario_correo_duplicado);
      }
    }

    if (datos.telefono) {
      const telefono_existe = await get_usuario_por_telefono(datos.telefono);
      if (telefono_existe) {
        throwError(errors.usuario_telefono_duplicado);
      }
    }

    if (datos.profesion_id) {
      const profesion = await get_profesion_id(datos.profesion_id);
      if (!profesion) {
        throwError(errors.profesion_no_encontrada);
      }
    }
    await validar_institucion_para_rol(datos.institucion_id, rol_sel.nombre);
    //--------------------------------------------------------------

    // 4. Hashear la contraseña
    const salt = await bcrypt.genSalt(10);
    const contrasena_hasheada = await bcrypt.hash(datos.contrasena, salt);

    // 5. Inyectar de forma segura el estado por defecto ("activo")
    const datos_para_guardar = {
      ...datos,
      contrasena: contrasena_hasheada,
      estado: "activo",
    };

    const rows = await post_usuario(datos_para_guardar);
    delete rows?.contrasena;
    return send_success(res, success_messages.usuario_creado, rows);
  } catch (error) {
    next(error);
  }
};


//-----------------------roles disponibles-------------------------------------------------------------

export const c_get_roles_disponibles = async (req, res, next) => {
  try {
    const roles = await get_roles_disponibles();
    return res.json(roles);
  } catch (error) {
    next(error);
  }
};



const obtener_rol_admin_activo = async (req) => {
  const auth_header = req.headers.authorization;
  const token = auth_header?.startsWith("Bearer ") ? auth_header.slice(7).trim() : null;
  if (!token) return null;
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!decoded?.id || typeof decoded.id !== "string") return null;
    const sesion = await get_sesion_usuario_id(decoded.id);
    if (!sesion || sesion.estado !== "activo") return null;
    if (sesion.rol === "superadmin" || sesion.rol === "administrador") {
      return sesion.rol;
    }
    return null;
  } catch {
    return null;
  }
};

export const c_validar_paso_registro = async (req, res, next) => {
  try {
    const { paso, ...data } = req.body || {};
    const paso_num = Number(paso);

    const esquemas_por_paso = new Map([
      [
        1,
        base_usuario_schemas
          .pick({
            primer_nombre: true,
            primer_apellido: true,
            cedula: true,
            sexo: true,
            nivel_instruccion: true,
            profesion_id: true,
          })
          .strict(),
      ],
      [
        2,
        base_usuario_schemas
          .pick({
            correo: true,
            telefono: true,
          })
          .strict()
          .refine((d) => d.correo || d.telefono, {
            message: errors.contacto_registro_requerido.message,
            path: ["correo"],
          }),
      ],
      [
        3,
        base_usuario_schemas
          .pick({
            rol_id: true,
            institucion_id: true,
            estado: true,
          })
          .strict(),
      ],
    ]);

    if (!Number.isInteger(paso_num) || !esquemas_por_paso.has(paso_num)) {
      throwError(errors.datos_invalidos);
    }

    const esquema = esquemas_por_paso.get(paso_num);
    const datos_paso = validar_esquema(esquema, data);

    if (paso_num === 1) {
      const cedula_existe = await get_usuario_por_cedula(datos_paso.cedula);
      if (cedula_existe) {
        throwError(errors.usuario_cedula_duplicada);
      }
      if (datos_paso.profesion_id) {
        const profesion = await get_profesion_id(datos_paso.profesion_id);
        if (!profesion) {
          throwError(errors.profesion_no_encontrada);
        }
      }
    }

    if (paso_num === 2) {
      if (datos_paso.correo) {
        const correo_existe = await get_usuario_por_correo(datos_paso.correo);
        if (correo_existe) {
          throwError(errors.usuario_correo_duplicado);
        }
      }
      if (datos_paso.telefono) {
        const telefono_existe = await get_usuario_por_telefono(datos_paso.telefono);
        if (telefono_existe) {
          throwError(errors.usuario_telefono_duplicado);
        }
      }
    }

    if (paso_num === 3) {
      const rol_admin = await obtener_rol_admin_activo(req);

      if (rol_admin) {
        const rol_sel = await get_rol_id(datos_paso.rol_id);
        if (!rol_sel) {
          throwError(errors.rol_no_encontrado);
        }
        if (rol_sel.estado !== "activo") {
          throwError(errors.rol_inactivo);
        }
        if (rol_sel.nombre === "superadmin") {
          throwError(errors.rol_no_selecionable);
        }
        if (rol_sel.nombre === "administrador" && rol_admin !== "superadmin") {
          throwError(errors.rol_solo_superadmin);
        }
        await validar_institucion_para_rol(datos_paso.institucion_id, rol_sel.nombre);
      } else {
        const roles_permitidos = await get_roles_disponibles();
        const rol_sel = roles_permitidos.find((rol) => rol.id === datos_paso.rol_id);
        if (!rol_sel) {
          throwError(errors.rol_no_selecionable);
        }
        await validar_institucion_para_rol(datos_paso.institucion_id, rol_sel.nombre);
      }
    }

    return res.json({ valido: true });
  } catch (error) {
    next(error);
  }
};




//-----------------olvido su contrasena-------------------------------------------------------
export const olvido_contrasena = async (req, res, next) => {
  try {
    const { correo } = validar_esquema(olvido_contrasena_schema, req.body);

    const user = await get_usuario_por_correo(correo);
    if (!user) {
      throwError(errors.usuario_correo_no_encontrado);
    }

    if (user.estado !== "activo") {
      throwError(errors.cuenta_inactiva);
    }

    if (!process.env.SMTP_HOST || !process.env.FROM_EMAIL) {
      throwError(errors.correo_servicio_no_configurado);
    }

    const credencial = await get_usuario_por_cedula(user.cedula);
    const token = jwt.sign(
      { id: user.id, purpose: PROPOSITO_RESET },
      secreto_reset(credencial.contrasena),
      { expiresIn: "1h" }
    );

    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
    const baseUrl = frontendUrl.endsWith('/') ? frontendUrl : `${frontendUrl}/`;
    const resetUrl = `${baseUrl}#/reset-password?token=${token}`;

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === "true",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    const mailOptions = {
      from: process.env.FROM_EMAIL,
      to: correo,
      subject: "Recuperar contraseña - Fundacite",
      html: `
        <p>Has solicitado recuperar tu contraseña.</p>
        <p>Haz clic en el siguiente enlace para crear una nueva contraseña (válido por 1 hora):</p>
        <p><a href="${resetUrl}">Recuperar contraseña</a></p>
        <p>Si no solicitaste esto, puedes ignorar este mensaje.</p>
      `,
    };

    await transporter.sendMail(mailOptions);
    return send_success(res, success_messages.correo_recuperacion_enviado);
  } catch (error) {
    next(error);
  }
};


//-----------------cambiar su contrasena-------------------------------------------------------
export const cambiar_contrasena = async (req, res, next) => {
  try {
    const body = req.body || {};
    const { token, contrasena } = validar_esquema(cambiar_contrasena_schema, {
      token: body.token,
      contrasena: body.contrasena ?? body.password,
    });

    const sin_verificar = jwt.decode(token);
    if (!sin_verificar?.id || typeof sin_verificar.id !== "string") {
      throwError(errors.token_invalido);
    }

    let usuario;
    try {
      usuario = await get_usuario_id(sin_verificar.id);
    } catch (err) {
      if (err.code === "22P02") {
        throwError(errors.token_invalido);
      }
      throw err;
    }

    const credencial = usuario ? await get_usuario_por_cedula(usuario.cedula) : null;
    if (!credencial) {
      throwError(errors.token_invalido);
    }

    if (usuario.estado !== "activo") {
      throwError(errors.cuenta_inactiva);
    }

    let payload;
    try {
      payload = jwt.verify(token, secreto_reset(credencial.contrasena));
    } catch {
      throwError(errors.token_invalido);
    }

    if (payload.purpose !== PROPOSITO_RESET) {
      throwError(errors.token_invalido);
    }

    const user_id = payload.id;
    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(contrasena, salt);

    const result = await put_contrasena(hashed, user_id);

    if (!result) {
      throwError(errors.usuario_no_encontrado);
    }

    return send_success(res, success_messages.contrasena_actualizada);
  } catch (error) {
    next(error);
  }
};