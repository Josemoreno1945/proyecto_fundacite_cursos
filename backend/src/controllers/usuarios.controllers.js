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
import usuario_schemas, { base_usuario_schemas, usuario_put_schemas } from "../schemas/usuarios.schemas.js";
import contrasena_schemas from "../schemas/contrasena.schemas.js";
import login_schemas from "../schemas/login.schemas.js";
import registro_schemas from "../schemas/registro.schemas.js";
import nodemailer from "nodemailer";
import { get_institucion_id } from "../models/instituciones.models.js";
import { get_profesion_id } from "../models/profesiones.models.js";
import { get_rol_id } from "../models/roles.models.js";

import { errors, throwError } from "../utils/errors.js";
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
    const { nombre, estado } = req.query;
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
    const { cedula, estado } = req.query;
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
//se entiende 

export const c_filtrar_correo = async (req, res, next) => {
  try {
    const { correo, estado } = req.query;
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
//se entiende 

export const c_filtrar_rol = async (req, res, next) => {
  try {
    const { nombre, estado } = req.query;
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
    const data = req.body;

    const parseU = usuario_schemas.safeParse(data);

    if (!parseU.success) {
      return res.status(400).json({
        error: parseU.error.issues[0]?.message || "Datos inválidos",
        errors: parseU.error.issues,
      });
    }

    //-------------------------------------------------------------
    const cedula_existe = await get_usuario_por_cedula(parseU.data.cedula);
    if (cedula_existe) {
      throwError(errors.usuario_cedula_duplicada);
    }

    if (parseU.data.correo) {
      const correo_existe = await get_usuario_por_correo(parseU.data.correo);
      if (correo_existe) {
        throwError(errors.usuario_correo_duplicado);
      }
    }

    if (parseU.data.telefono) {
      const telefono_existe = await get_usuario_por_telefono(parseU.data.telefono);
      if (telefono_existe) {
        throwError(errors.usuario_telefono_duplicado);
      }
    }

    const rol_sel = await get_rol_id(parseU.data.rol_id); //priemro const luego el if , no entiendooooo
    if (!rol_sel) {
      throwError(errors.rol_no_encontrado);
    }

    if (rol_sel.estado !== "activo") {
      throwError(errors.rol_inactivo);
    }

    if (rol_sel.nombre === "superadmin") {
      throwError(errors.rol_no_selecionable);
    }

  
    if (parseU.data.profesion_id) {
      const profesion = await get_profesion_id(parseU.data.profesion_id);
      if (!profesion) {
        throwError(errors.profesion_no_encontrada);
      }
    }


    await validar_institucion_para_rol(parseU.data.institucion_id, rol_sel.nombre); //esto q es es ? , para q es ? no entiendo 
    //--------------------------------------------------------------

    const salt = await bcrypt.genSalt(10);
    const contrasena_hasheada = await bcrypt.hash(parseU.data.contrasena, salt);
    const datos_para_guardar = {
      ...parseU.data,
      contrasena: contrasena_hasheada,
    };
    const row = await post_usuario(datos_para_guardar);
    delete row?.contrasena;
    return send_success(res, success_messages.usuario_creado, row);
  } catch (error) {
    next(error);
  }
};

//--------------------------------Editar (solo correo y teléfono)----------------------------------------
export const c_editar_usuario = async (req, res, next) => {
  try {
    const id = req.params.id;
    const es_propio = req.usuarios?.id === id;
    const es_admin = req.usuarios?.rol === "superadmin" || req.usuarios?.rol === "administrador";

    if (!es_propio && !es_admin) {
      throwError(errors.acceso_denegado);
    }

    const data = { ...req.body };
    const parseU = usuario_put_schemas.safeParse(data);
    if (!parseU.success) {
      return res.status(400).json({
        error: parseU.error.issues[0]?.message || "Datos inválidos",
        errors: parseU.error.issues,
      });
    }
    //--------------------------------------------------------------
    if (Object.keys(parseU.data).length === 0) {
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

    if (usuario_actual.rol === "superadmin" && req.usuarios?.rol !== "superadmin") {
      throwError(errors.usuario_protegido);
    }

    //--------------------------------------------------------------
    const { correo, telefono, institucion_id } = parseU.data;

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

    const rows = await put_usuario(id, parseU.data);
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
    const { estado } = req.body || {};

    if (!estado) {
      throwError(errors.campos_faltantes);
    }

    const estados_validos = ["activo", "inactivo"];
    if (!estados_validos.includes(estado)) {
      throwError(errors.datos_invalidos);
    }

    const usuario_actual = await get_usuario_id(id);
    if (!usuario_actual) {
      throwError(errors.usuario_no_encontrado);
    }

    if (usuario_actual.usuario_protegido) {
      throwError(errors.usuario_protegido);
    }

    if (usuario_actual.rol === "superadmin" && req.usuarios?.rol !== "superadmin") {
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
    const data = req.body;

    
    // 1. Validar con Zod
    const parseL = login_schemas.safeParse(data);
    if (!parseL.success) {
      return res.status(400).json({
        error: parseL.error.issues[0]?.message || "Datos inválidos",
        errors: parseL.error.issues,
      });
    }
    //---------------------------------------------------------------------
    // 2. Buscar al usuario por cédula
    const usuario = await get_usuario_por_cedula(parseL.data.cedula);
    if (!usuario) {
      throwError(errors.usuario_no_encontrado);
    }

    // 3. Verificar estado ANTES de comparar contraseña
    if (usuario.estado !== 'activo') {
      throwError(errors.cuenta_inactiva);
    }

    // 4. Comparar la contraseña
    const valid = await bcrypt.compare(parseL.data.contrasena, usuario.contrasena);
    if (!valid) {
      throwError(errors.contrasena_invalida);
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
    res.json({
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

    const data = req.body;

    // 1. Validar con Zod
    const parseU = registro_schemas.safeParse(data);
    if (!parseU.success) {
      return res.status(400).json({
        error: parseU.error.issues[0]?.message || "Datos inválidos",
        errors: parseU.error.issues,
      });
    }

    //-------------------------------------------------------------
    // 2. VALIDAR QUE EL ROL ESTÉ PERMITIDO PARA EL AUTOREGISTRO
    const roles_permitidos = await get_roles_disponibles();
    const rol_sel = roles_permitidos.find((rol) => rol.id === parseU.data.rol_id);

    if (!rol_sel) {
      throwError(errors.rol_no_selecionable);
    }

    // 3. Verificar duplicados de cédula, correo y nombre de usuario
    const cedula_existe = await get_usuario_por_cedula(parseU.data.cedula);
    if (cedula_existe) {
      throwError(errors.usuario_cedula_duplicada);
    }

    if (parseU.data.correo) {
      const correo_existe = await get_usuario_por_correo(parseU.data.correo);
      if (correo_existe) {
        throwError(errors.usuario_correo_duplicado);
      }
    }

    if (parseU.data.telefono) {
      const telefono_existe = await get_usuario_por_telefono(parseU.data.telefono);
      if (telefono_existe) {
        throwError(errors.usuario_telefono_duplicado);
      }
    }

    if (parseU.data.profesion_id) {
      const profesion = await get_profesion_id(parseU.data.profesion_id);
      if (!profesion) {
        throwError(errors.profesion_no_encontrada);
      }
    }
    await validar_institucion_para_rol(parseU.data.institucion_id, rol_sel.nombre); //para q es no entiendo 
    //--------------------------------------------------------------

    // 4. Hashear la contraseña
    const salt = await bcrypt.genSalt(10);
    const contrasena_hasheada = await bcrypt.hash(parseU.data.contrasena, salt);

    // 5. Inyectar de forma segura el estado por defecto ("activo")
    const datos_para_guardar = {
      ...parseU.data,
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
//se entiende 



const es_solicitud_admin_activa = async (req) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return false;
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!decoded?.id || typeof decoded.id !== "string") return false;
    const sesion = await get_sesion_usuario_id(decoded.id);
    if (!sesion || sesion.estado !== "activo") return false;
    return sesion.rol === "superadmin" || sesion.rol === "administrador";
  } catch {
    return false;
  }
};

export const c_validar_paso_registro = async (req, res, next) => {
  try {
    const { paso, ...data } = req.body || {};
    const paso_num = Number(paso);

    const esquemas_por_paso = new Map([
      [
        1,
        base_usuario_schemas.pick({
          primer_nombre: true,
          primer_apellido: true,
          cedula: true,
          sexo: true,
          nivel_instruccion: true,
          profesion_id: true,
        }),
      ],
      [
        2,
        base_usuario_schemas
          .pick({
            correo: true,
            telefono: true,
          })
          .refine((d) => d.correo || d.telefono, {
            message: "Debe proporcionar al menos un correo electrónico o un número de teléfono.",
            path: ["correo"],
          }),
      ],
      [
        3,
        base_usuario_schemas.pick({
          rol_id: true,
          institucion_id: true,
          estado: true,
        }),
      ],
    ]);

    if (!Number.isInteger(paso_num) || !esquemas_por_paso.has(paso_num)) {
      throwError(errors.datos_invalidos);
    }

    const esquema = esquemas_por_paso.get(paso_num);
    const parse_paso = esquema.safeParse(data);
    if (!parse_paso.success) {
      return res.status(400).json({
        error: parse_paso.error.issues[0]?.message || "Datos inválidos",
        errors: parse_paso.error.issues,
      });
    }

    if (paso_num === 1) {
      const cedula_existe = await get_usuario_por_cedula(parse_paso.data.cedula);
      if (cedula_existe) {
        throwError(errors.usuario_cedula_duplicada);
      }
      if (parse_paso.data.profesion_id) {
        const profesion = await get_profesion_id(parse_paso.data.profesion_id);
        if (!profesion) {
          throwError(errors.profesion_no_encontrada);
        }
      }
    }

    if (paso_num === 2) {
      if (parse_paso.data.correo) {
        const correo_existe = await get_usuario_por_correo(parse_paso.data.correo);
        if (correo_existe) {
          throwError(errors.usuario_correo_duplicado);
        }
      }
      if (parse_paso.data.telefono) {
        const telefono_existe = await get_usuario_por_telefono(parse_paso.data.telefono);
        if (telefono_existe) {
          throwError(errors.usuario_telefono_duplicado);
        }
      }
    }

    if (paso_num === 3) {
      const es_admin = await es_solicitud_admin_activa(req);

      if (es_admin) {
        const rol_sel = await get_rol_id(parse_paso.data.rol_id);
        if (!rol_sel) {
          throwError(errors.rol_no_encontrado);
        }
        if (rol_sel.estado !== "activo") {
          throwError(errors.rol_inactivo);
        }
        if (rol_sel.nombre === "superadmin") {
          throwError(errors.rol_no_selecionable);
        }
        await validar_institucion_para_rol(parse_paso.data.institucion_id, rol_sel.nombre);
      } else {
        const roles_permitidos = await get_roles_disponibles();
        const rol_sel = roles_permitidos.find((rol) => rol.id === parse_paso.data.rol_id);
        if (!rol_sel) {
          throwError(errors.rol_no_selecionable);
        }
        await validar_institucion_para_rol(parse_paso.data.institucion_id, rol_sel.nombre);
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
    const { correo } = req.body || {};
    
    if (!correo) {
      throwError(errors.campos_faltantes);
    }

    const user = await get_usuario_por_correo(correo);
    if (!user) {
      throwError(errors.usuario_correo_no_encontrado);
    }

    if (user.estado !== "activo") {
      throwError(errors.cuenta_inactiva);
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
    const { token, password } = req.body || {};
    
    if (!token || !password) {
      throwError(errors.campos_faltantes);
    }

    const parseU = contrasena_schemas.safeParse({ contrasena: password });
    if (!parseU.success) {
      return res.status(400).json({
        error: parseU.error.issues[0]?.message || "Datos inválidos",
        errors: parseU.error.issues,
      });
    }

    const sin_verificar = jwt.decode(token);
    if (!sin_verificar?.id || typeof sin_verificar.id !== "string") {
      throwError(errors.token_invalido);
    }

    const usuario = await get_usuario_id(sin_verificar.id);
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
    } catch (err) {
      throwError(errors.token_invalido);
    }

    if (payload.purpose !== PROPOSITO_RESET) {
      throwError(errors.token_invalido);
    }

    const user_id = payload.id;
    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);
    
  
    const result = await put_contrasena(hashed, user_id);

    if (!result) {
      throwError(errors.usuario_no_encontrado);
    }

    return send_success(res, success_messages.contrasena_actualizada);
  } catch (error) {
    next(error);
  }
};