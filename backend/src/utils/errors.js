import { z } from "zod";

if (z.locales?.es) {
  z.config(z.locales.es());
}

export function throwError(errorObj) {
  const error = new Error(errorObj.message);
  error.status = errorObj.status;
  throw error;
}

export function validar_esquema(esquema, datos) {
  const resultado = esquema.safeParse(datos ?? {});
  if (!resultado.success) {
    throw resultado.error;
  }
  return resultado.data;
}

export function crear_esquema_estado(estados_validos) {
  return z
    .object({
      estado: z.enum(estados_validos, {
        error: "Estado inválido",
      }),
    })
    .strict();
}

export const errors = {

  // Usuarios
  usuario_no_encontrado: {
    status: 404,
    message: "Usuario no encontrado",
  },
  usuario_correo_no_encontrado: {
    status: 404,
    message: "Correo no encontrado",
  },
  usuario_duplicado: {
    status: 409,
    message: "El usuario ya está registrado",
  },
  usuario_correo_duplicado: {
    status: 409,
    message: "El email ya está registrado",
  },
  usuario_telefono_duplicado: {
    status: 409,
    message: "El teléfono ya está registrado",
  },
  usuario_cedula_duplicada: {
    status: 409,
    message: "La cédula ya está registrada",
  },
  usuario_protegido:{
    status:403,
    message:"No puedes modificar este usuario",
  },
  cuenta_inactiva:{
    status:403,
    message:"Tu cuenta se encuentra inactiva. Contacta al administrador",
  },
  institucion_rol_no_permitida: {
    status: 400,
    message: "Solo los roles representante_institucional y facilitador pueden tener una institución asignada",
  },
  contacto_requerido: {
    status: 400,
    message: "Debe mantener al menos un correo electrónico o un número de teléfono.",
  },
  contacto_registro_requerido: {
    status: 400,
    message: "Debe proporcionar al menos un correo electrónico o un número de teléfono.",
  },
  

  // Instituciones
  institucion_no_encontrada: {
    status: 404,
    message: "Institución no encontrada",
  },
  institucion_duplicada: {
    status: 409,
    message: "La institución ya está registrada",
  },
  institucion_inactiva: {
    status: 403,
    message: "La institución se encuentra inactiva",
  },

  // Menores
  menor_no_encontrado: {
    status: 404,
    message: "Menor no encontrado",
  },
  menor_cedula_duplicada: {
    status: 409,
    message: "Ya existe un menor registrado con esa cédula",
  },
  menor_inactivo: {
    status: 403,
    message: "El menor se encuentra inactivo",
  },
  representante_rol_invalido: {
    status: 400,
    message: "El usuario asignado no tiene un rol válido para ser representante",
  },

  // Cursos/talleres
  curso_taller_no_encontrado: {
    status: 404,
    message: "Curso/taller no encontrado",
  },
  curso_taller_duplicado: {
    status: 409,
    message: "Ya existe un curso/taller con ese nombre",
  },
  curso_taller_sin_cupos: {
    status: 409,
    message: "El curso/taller no tiene cupos disponibles",
  },
  curso_taller_inactivo: {
    status: 403,
    message: "El curso/taller no está disponible para inscripciones",
  },
  curso_taller_solo_adultos: {
    status: 400,
    message: "Este curso/taller está dirigido exclusivamente a adultos",
  },
  curso_taller_solo_ninos: {
    status: 400,
    message: "Este curso/taller está dirigido exclusivamente a niños",
  },
  curso_taller_cupos_invalidos: {
    status: 400,
    message: "No se puede reducir cupos por debajo de las inscripciones activas",
  },
  curso_taller_audiencia_inmutable: {
    status: 403,
    message: "No se puede cambiar la audiencia del curso/taller porque ya tiene inscritos",
  },
  curso_taller_no_editable: {
    status: 403,
    message: "Solo se pueden editar cursos/talleres en estado 'pendiente' o 'inactivo'",
  },
  curso_taller_no_certificable: {
    status: 409,
    message: "Solo se pueden emitir certificados para cursos/talleres en curso o culminados",
  },
  curso_taller_sin_clases: {
    status: 409,
    message: "El curso/taller no tiene clases válidas registradas para calcular la asistencia",
  },
  curso_taller_sin_clases_para_aprobar: {
    status: 409,
    message: "El curso/taller debe tener al menos una clase y horario activo registrado para poder aprobarlo",
  },
  curso_taller_sin_clases_realizadas: {
    status: 409,
    message: "El curso/taller aún no tiene clases iniciadas o culminadas para emitir certificados",
  },
  transicion_estado_invalida: {
    status: 409,
    message: "Transición de estado no permitida",
  },

  // Inscripciones
  inscripcion_no_encontrada: {
    status: 404,
    message: "Inscripción no encontrada",
  },
  inscripcion_duplicada: {
    status: 409,
    message: "El participante ya está inscrito en este curso/taller",
  },
  inscripcion_no_confirmada: {
    status: 409,
    message: "La inscripción debe estar confirmada (no cancelada ni en lista de espera)",
  },
  inscripcion_curso_taller_finalizado: {
    status: 409,
    message: "No se puede modificar la inscripción porque el curso/taller ya culminó o fue cancelado",
  },
  inscripcion_con_certificado: {
    status: 409,
    message: "No se puede modificar el estado de la inscripción porque tiene un certificado emitido",
  },

  // Clases
  clase_no_encontrada: {
    status: 404,
    message: "Clase no encontrada",
  },
  clase_numero_duplicado: {
    status: 409,
    message: "Ya existe una clase con ese número en este curso/taller",
  },
  clase_no_editable: {
    status: 403,
    message: "Solo se pueden editar clases en estado 'pendiente'",
  },
  clase_curso_taller_inmutable: {
    status: 403,
    message: "No se puede cambiar el curso/taller de una clase ya creada",
  },
  clase_cancelada: {
    status: 409,
    message: "La clase está cancelada",
  },
  clase_no_iniciada: {
    status: 409,
    message: "No se puede registrar ni modificar asistencia en una clase que aún está pendiente",
  },
  clase_modalidad_incoherente: {
    status: 400,
    message: "Modalidad incoherente: presencial no admite enlace de acceso; virtual requiere enlace y no admite institución",
  },
  clase_horario_invalido: {
    status: 400,
    message: "La hora de fin debe ser posterior a la hora de inicio",
  },
  clase_horario_fuera_de_rango: {
    status: 400,
    message: "El horario de la clase debe estar entre las 8:00 a. m. y las 6:00 p. m.",
  },
  clase_fecha_pasada: {
    status: 400,
    message: "La fecha de la clase no puede ser anterior a la fecha actual",
  },
  clase_horario_solapado: {
    status: 409,
    message: "Ya existe otra clase programada en ese mismo horario para este curso/taller",
  },
  facilitador_rol_invalido: {
    status: 400,
    message: "Solo los roles facilitador, administrador o superadmin pueden asignarse a una clase",
  },
  facilitador_ya_asignado_a_clase: {
    status: 409,
    message: "El facilitador ya está asignado a esta clase",
  },
  facilitador_no_asignado_a_clase: {
    status: 404,
    message: "El facilitador no está asignado a esta clase",
  },


  // Certificados
  certificado_no_encontrado: {
    status: 404,
    message: "Certificado no encontrado",
  },
  certificado_duplicado: {
    status: 409,
    message: "Ya existe un certificado para esta inscripción",
  },
  certificado_codigo_duplicado: {
    status: 409,
    message: "El código de verificación ya está en uso",
  },
  certificado_anulado: {
    status: 403,
    message: "El certificado está anulado y no puede usarse",
  },
  asistencia_insuficiente_certificado: {
    status: 409,
    message: "El participante no registra asistencias válidas en este curso/taller para emitir el certificado",
  },

  // Asistencias
  asistencia_no_encontrada: {
    status: 404,
    message: "Registro de asistencia no encontrado",
  },
  asistencia_duplicada: {
    status: 409,
    message: "Ya existe un registro de asistencia para esta clase e inscripción",
  },
  asistencia_bloqueada_por_certificado: {
    status: 409,
    message: "No se puede registrar ni modificar asistencia porque la inscripción ya tiene un certificado emitido",
  },

  // Auditoría
  auditoria_no_encontrada: {
    status: 404,
    message: "Registro de auditoría no encontrado",
  },

  // Notificaciones
  notificacion_no_encontrada: {
    status: 404,
    message: "Notificación no encontrada",
  },
  notificacion_ya_enviada: {
    status: 409,
    message: "La notificación ya fue enviada y no puede modificarse",
  },

  // Profesiones
  profesion_no_encontrada: {
    status: 404,
    message: "Profesión no encontrada",
  },
  profesion_duplicada: {
    status: 409,
    message: "La profesión ya está registrada",
  },

  // Geografía
  estado_no_encontrado: {
    status: 404,
    message: "Estado no encontrado",
  },
  estado_duplicado: {
    status: 409,
    message: "El estado ya está registrado",
  },
  municipio_no_encontrado: {
    status: 404,
    message: "Municipio no encontrado",
  },
  municipio_duplicado: {
    status: 409,
    message: "El municipio ya está registrado en ese estado",
  },
  parroquia_no_encontrada: {
    status: 404,
    message: "Parroquia no encontrada",
  },
  parroquia_duplicada: {
    status: 409,
    message: "La parroquia ya está registrada en ese municipio",
  },

  // Roles y permisos
  rol_no_encontrado: {
    status: 404,
    message: "Rol no encontrado",
  },
  rol_duplicado: {
    status: 409,
    message: "El rol ya está registrado",
  },
  permiso_no_encontrado: {
    status: 404,
    message: "Permiso no encontrado",
  },
  permiso_duplicado: {
    status: 409,
    message: "El permiso ya está registrado",
  },
  permiso_ya_asignado: {
    status: 409,
    message: "El permiso ya está asignado a este rol",
  },
  rol_protegido:{
    status:403,
    message:'No puedes desactivar este rol principal',
  },
  rol_no_selecionable:{
    status:400,
    message:'El rol seleccionado no está permitido para el registro',
  },
  rol_solo_superadmin: {
    status: 403,
    message: "Solo el superadministrador puede asignar el rol de administrador",
  },
  rol_inactivo: {
    status: 403,
    message: "El rol seleccionado se encuentra inactivo",
  },
  
  permiso_no_asignado:{
    status:404,
    message:'El permiso no estaba asignado a este rol'
  }, 

  // Login
  credenciales_invalidas: {
    status: 401,
    message: "Cédula o contraseña incorrectas",
  },

  // Errores generales de base de datos / consultas
  error_de_conexion_bdd: {
    status: 503,
    message: "Error de conexión a la Base de Datos",
  },
  error_de_sintaxis_sql: {
    status: 400,
    message: "Error de sintaxis SQL",
  },
  registro_duplicado: {
    status: 409,
    message: "El registro ya existe en el sistema",
  },
  violacion_de_llave_foranea: {
    status: 409,
    message: "Violación de llave foránea",
  },
  violacion_de_no_nulo: {
    status: 400,
    message: "El valor no puede ser nulo",
  },

  // Errores de autenticación o token
  no_autorizado: {
    status: 403,
    message: "Acceso denegado: solo administradores",
  },
  acceso_denegado: {
    status: 403,
    message: "No tienes permisos para acceder a este recurso",
  },
  sin_token: {
    status: 401,
    message: "No tienes el token",
  },
  token_invalido: {
    status: 401,
    message: "Token inválido",
  },

  // Otros errores comunes
  campos_faltantes: {
    status: 400,
    message: "Campos obligatorios faltantes",
  },
  datos_invalidos: {
    status: 400,
    message: "Datos inválidos",
  },
  identificador_invalido: {
    status: 400,
    message: "Identificador inválido",
  },
  json_invalido: {
    status: 400,
    message: "El formato JSON de la petición es inválido",
  },
  ruta_no_encontrada: {
    status: 404,
    message: "Ruta no encontrada",
  },
  error_interno_servidor: {
    status: 500,
    message: "Error interno del servidor",
  },
  correo_servicio_no_configurado: {
    status: 503,
    message: "El servicio de correo no está configurado en el servidor",
  },

  // Control de tráfico y duplicados
  peticion_duplicada: {
    status: 429,
    message: "Petición duplicada detectada. Por favor espera un momento antes de reintentar.",
  },
  demasiados_intentos_login: {
    status: 429,
    message: "Demasiados intentos de inicio de sesión. Por favor intenta de nuevo en 1 minuto.",
  },
  demasiados_intentos_recuperacion: {
    status: 429,
    message: "Demasiadas solicitudes de recuperación de contraseña. Por favor intenta de nuevo en 1 hora.",
  },
  demasiados_intentos_validacion: {
    status: 429,
    message: "Demasiados intentos de validación. Por favor intenta de nuevo en 1 minuto.",
  },
};

