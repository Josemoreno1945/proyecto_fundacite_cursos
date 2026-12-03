import {
  get_u_activo,
  get_u_inactivo,
  get_usuario,
  get_usuario_id,
  get_usuario_por_correo,
  get_usuario_por_cedula,
  get_usuario_por_telefono,
  get_roles_disponibles,
  get_catalogos_registro,
  post_usuario,
  put_usuario,
  put_contrasena,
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

import { errors, throwError } from "../utils/errors.js";
import { send_success, success_messages } from "../utils/success.js";

//---------------------------------Filtro------------------------------------
export const c_filtrar_cedula = async (req, res, next) => {
  try {
    const { cedula } = req.query;
    if (!cedula) {
      throwError(errors.campos_faltantes);
    }
    const rows = await filtro_cedula(cedula);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_filtrar_correo = async (req, res, next) => {
  try {
    const { correo } = req.query;
    if (!correo) {
      throwError(errors.campos_faltantes);
    }
    const rows = await filtro_correo(correo);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_filtrar_rol = async (req, res, next) => {
  try {
    const { nombre } = req.query;
    if (!nombre) {
      throwError(errors.campos_faltantes);
    }
    const rows = await filtro_rol(nombre);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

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

export const c_get_usuarios = async (req, res, next) => {
  try {
    const rows = await get_usuario();
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_get_usuarios_inactivos = async (req, res, next) => {
  try {
    const rows = await get_u_inactivo();
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const c_get_usuarios_activos = async (req, res, next) => {
  try {
    const rows = await get_u_activo();
    res.json(rows);
  } catch (error) {
    next(error);
  }
};


//--------------------------------------get por correo---------------------------
export const c_get_correo = async (req, res, next) => {
  try {
    const correo = req.params.correo;
    const rows = await get_usuario_por_correo(correo);
    if (!rows) {
      throwError(errors.usuario_no_encontrado);
    }
    delete rows.contrasena;
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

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
    const cedula_existe = await get_usuario_por_cedula(data.cedula);
    if (cedula_existe) {
      throwError(errors.usuario_cedula_duplicada);
    }
    if (data.correo) {
      const correo_existe = await get_usuario_por_correo(data.correo);
      if (correo_existe) {
        throwError(errors.usuario_correo_duplicado);
      }
    }
    if (data.telefono) {
      const telefono_existe = await get_usuario_por_telefono(data.telefono);
      if (telefono_existe) {
        throwError(errors.usuario_telefono_duplicado);
      }
    }
    if (data.institucion_id) {
      const institucion = await get_institucion_id(data.institucion_id);
      if (!institucion) {
        throwError(errors.institucion_no_encontrada);
      }
    }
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
      throwError(errors.usuario_protegido);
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
    if (Object.keys(data).length === 0) {
      throwError(errors.campos_faltantes);
    }

    //--------------------------------------------------------------
    const usuario_actual = await get_usuario_id(id);
    if (!usuario_actual) {
      throwError(errors.usuario_no_encontrado);
    }

    //--------------------------------------------------------------
    if (data.correo) {
      const correo_existe = await get_usuario_por_correo(data.correo, id);
      if (correo_existe) {
        throwError(errors.usuario_correo_duplicado);
      }
    }
    if (data.telefono) {
      const telefono_existe = await get_usuario_por_telefono(data.telefono, id);
      if (telefono_existe) {
        throwError(errors.usuario_telefono_duplicado);
      }
    }
    if (data.institucion_id) {
      const institucion = await get_institucion_id(data.institucion_id);
      if (!institucion) {
        throwError(errors.institucion_no_encontrada);
      }
    }

    //--------------------------------------------------------------
    const datos_a_actualizar = {};
    if (data.correo !== undefined) datos_a_actualizar.correo = data.correo;
    if (data.telefono !== undefined) datos_a_actualizar.telefono = data.telefono;
    if (data.institucion_id !== undefined) datos_a_actualizar.institucion_id = data.institucion_id;

    if (Object.keys(datos_a_actualizar).length === 0) {
      throwError(errors.campos_faltantes);
    }

    const rows = await put_usuario(id, datos_a_actualizar);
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
    const { estado } = req.body;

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
    const usuario = await get_usuario_por_cedula(data.cedula);
    if (!usuario) {
      throwError(errors.usuario_no_encontrado);
    }

    // 3. Verificar estado ANTES de comparar contraseña
    if (usuario.estado !== 'activo') {
      throwError(errors.cuenta_inactiva);
    }

    // 4. Comparar la contraseña
    const valid = await bcrypt.compare(data.contrasena, usuario.contrasena);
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
    const rol_valido = roles_permitidos.some((rol) => rol.id === data.rol_id);

    if (!rol_valido) {
      throwError(errors.rol_no_selecionable);
    }

    // 3. Verificar duplicados de cédula, correo y nombre de usuario
    const cedula_existe = await get_usuario_por_cedula(data.cedula);
    if (cedula_existe) {
      throwError(errors.usuario_cedula_duplicada);
    }
    if (data.correo) {
      const correo_existe = await get_usuario_por_correo(data.correo);
      if (correo_existe) {
        throwError(errors.usuario_correo_duplicado);
      }
    }
    if (data.telefono) {
      const telefono_existe = await get_usuario_por_telefono(data.telefono);
      if (telefono_existe) {
        throwError(errors.usuario_telefono_duplicado);
      }
    }
    if (data.institucion_id) {
      const institucion = await get_institucion_id(data.institucion_id);
      if (!institucion) {
        throwError(errors.institucion_no_encontrada);
      }
    }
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

export const c_get_catalogos_registro = async (req, res, next) => {
  try {
    const catalogos = await get_catalogos_registro();
    return res.json(catalogos);
  } catch (error) {
    next(error);
  }
};

export const c_validar_paso_registro = async (req, res, next) => {
  try {
    const { paso, ...data } = req.body;

    const esquemas_por_paso = {
      1: base_usuario_schemas.pick({
        primer_nombre: true,
        primer_apellido: true,
        cedula: true,
        sexo: true,
        nivel_instruccion: true,
      }),
      2: base_usuario_schemas
        .pick({
          correo: true,
          telefono: true,
        })
        .refine((d) => d.correo || d.telefono, {
          message: "Debe proporcionar al menos un correo electrónico o un número de teléfono.",
          path: ["correo"],
        }),
      3: base_usuario_schemas.pick({
        rol_id: true,
      }),
    };

    const esquema = esquemas_por_paso[paso];
    if (!esquema) {
      throwError(errors.datos_invalidos);
    }

    const parse_paso = esquema.safeParse(data);
    if (!parse_paso.success) {
      return res.status(400).json({
        error: parse_paso.error.issues[0]?.message || "Datos inválidos",
        errors: parse_paso.error.issues,
      });
    }

    if (paso === 1) {
      const cedula_existe = await get_usuario_por_cedula(data.cedula);
      if (cedula_existe) {
        throwError(errors.usuario_cedula_duplicada);
      }
    }

    if (paso === 2) {
      if (data.correo) {
        const correo_existe = await get_usuario_por_correo(data.correo);
        if (correo_existe) {
          throwError(errors.usuario_correo_duplicado);
        }
      }
      if (data.telefono) {
        const telefono_existe = await get_usuario_por_telefono(data.telefono);
        if (telefono_existe) {
          throwError(errors.usuario_telefono_duplicado);
        }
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
    const { correo } = req.body;
    
    if (!correo) {
      throwError(errors.campos_faltantes);
    }

    const user = await get_usuario_por_correo(correo);
    if (!user) {
      throwError(errors.usuario_correo_no_encontrado);
    }


    const secret = process.env.JWT_SECRET;
    const token = jwt.sign({ id: user.id }, secret, { expiresIn: "1h" });

    const frontendUrl = process.env.FRONTEND_URL;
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
    const { token, password } = req.body;
    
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

    const secret = process.env.JWT_SECRET;
    let payload;
    try {
      payload = jwt.verify(token, secret);
    } catch (err) {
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