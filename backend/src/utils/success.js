export function send_success(res, success_obj, datos = null) {
  const status = success_obj.status;
  const respuesta = {
    message: success_obj.message,
  };
  if (datos !== null && datos !== undefined) {
    respuesta.datos = datos;
  }
  return res.status(status).json(respuesta);
};



export const success_messages = {
  // Sistema
  api_funcionando: {
    status: 200,
    message: "API funcionando correctamente",
  },

  // Usuarios
  usuario_creado: {
    status: 201,
    message: "Usuario registrado con éxito",
  },
  usuario_actualizado: {
    status: 200,
    message: "Usuario actualizado con éxito",
  },
  usuario_activado: {
    status: 200,
    message: "Usuario activado con éxito",
  },
  usuario_desactivado: {
    status: 200,
    message: "Usuario desactivado con éxito",
  },
  usuario_estado_actualizado: {
    status: 200,
    message: "Estado del usuario actualizado con éxito",
  },
  contrasena_actualizada: {
    status: 200,
    message: "Contraseña actualizada correctamente",
  },
  correo_recuperacion_enviado: {
    status: 200,
    message: "Correo de recuperación enviado con éxito",
  },
  login_exitoso: {
    status: 200,
    message: "Inicio de sesión exitoso",
  },

  // Instituciones
  institucion_creada: {
    status: 201,
    message: "Institución registrada con éxito",
  },
  institucion_actualizada: {
    status: 200,
    message: "Institución actualizada con éxito",
  },
  institucion_activada: {
    status: 200,
    message: "Institución activada con éxito",
  },
  institucion_desactivada: {
    status: 200,
    message: "Institución desactivada con éxito",
  },
  institucion_estado_actualizado: {
    status: 200,
    message: "Estado de la institución actualizado con éxito",
  },

  // Menores
  menor_creado: {
    status: 201,
    message: "Menor registrado con éxito",
  },
  menor_actualizado: {
    status: 200,
    message: "Menor actualizado con éxito",
  },
  menor_activado: {
    status: 200,
    message: "Menor activado con éxito",
  },
  menor_desactivado: {
    status: 200,
    message: "Menor desactivado con éxito",
  },
  menor_estado_actualizado: {
    status: 200,
    message: "Estado del menor actualizado con éxito",
  },

  // Cursos/talleres
  curso_taller_creado: {
    status: 201,
    message: "Curso/taller registrado con éxito",
  },
  curso_taller_actualizado: {
    status: 200,
    message: "Curso/taller actualizado con éxito",
  },
  curso_taller_estado_actualizado: {
    status: 200,
    message: "Estado del curso/taller actualizado con éxito",
  },

  // Certificados
  certificado_emitido: {
    status: 201,
    message: "Certificado emitido con éxito",
  },
  certificado_estado_actualizado: {
    status: 200,
    message: "Estado del certificado actualizado con éxito",
  },

  // Asistencias
  asistencia_registrada: {
    status: 201,
    message: "Asistencia registrada con éxito",
  },
  asistencia_corregida: {
    status: 200,
    message: "Asistencia corregida con éxito",
  },

  // Auditoría
  auditoria_creada: {
    status: 201,
    message: "Registro de auditoría creado con éxito",
  },

  // Notificaciones
  notificacion_creada: {
    status: 201,
    message: "Notificación registrada con éxito",
  },
  notificacion_enviada: {
    status: 200,
    message: "Notificación marcada como enviada",
  },
  notificacion_fallida: {
    status: 200,
    message: "Notificación marcada como fallida",
  },

  // Inscripciones
  inscripcion_creada: {
    status: 201,
    message: "Inscripción realizada con éxito",
  },
  inscripcion_actualizada: {
    status: 200,
    message: "Inscripción actualizada con éxito",
  },
  inscripcion_estado_actualizado: {
    status: 200,
    message: "Estado de la inscripción actualizado con éxito",
  },

  // Clases
  clase_creada: {
    status: 201,
    message: "Clase registrada con éxito",
  },
  clase_actualizada: {
    status: 200,
    message: "Clase actualizada con éxito",
  },
  clase_estado_actualizado: {
    status: 200,
    message: "Estado de la clase actualizado con éxito",
  },
  facilitador_asignado_a_clase: {
    status: 200,
    message: "Facilitador asignado a la clase con éxito",
  },
  facilitador_removido_de_clase: {
    status: 200,
    message: "Facilitador removido de la clase con éxito",
  },

  // Profesiones
  profesion_creada: {
    status: 201,
    message: "Profesión registrada con éxito",
  },
  profesion_actualizada: {
    status: 200,
    message: "Profesión actualizada con éxito",
  },

  // Geografía
  estado_creado: {
    status: 201,
    message: "Estado registrado con éxito",
  },
  estado_actualizado: {
    status: 200,
    message: "Estado actualizado con éxito",
  },
  municipio_creado: {
    status: 201,
    message: "Municipio registrado con éxito",
  },
  municipio_actualizado: {
    status: 200,
    message: "Municipio actualizado con éxito",
  },
  parroquia_creada: {
    status: 201,
    message: "Parroquia registrada con éxito",
  },
  parroquia_actualizada: {
    status: 200,
    message: "Parroquia actualizada con éxito",
  },

  // Roles
  rol_creado: {
    status: 201,
    message: "Rol registrado con éxito",
  },
  rol_actualizado: {
    status: 200,
    message: "Rol actualizado con éxito",
  },
  rol_activado: {
    status: 200,
    message: "Rol activado con éxito",
  },
  rol_desactivado: {
    status: 200,
    message: "Rol desactivado con éxito",
  },
  rol_estado_actualizado: {
    status: 200,
    message: "Estado del rol actualizado con éxito",
  },
  permiso_asignado: {
    status: 200,
    message: "Permiso asignado al rol con éxito",
  },
  permiso_removido: {
    status: 200,
    message: "Permiso removido del rol con éxito",
  },
  permiso_creado: {
    status: 201,
    message: "Permiso registrado con éxito",
  },
};