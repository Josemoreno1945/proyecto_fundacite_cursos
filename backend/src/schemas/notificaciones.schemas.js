import { z } from "zod";

const email_valido = z.string().email();

const notificacion_schemas = z
  .object({
    usuario_id: z
      .string({ error: "El ID del usuario es requerido" })
      .trim()
      .uuid("El ID del usuario debe ser un UUID válido"),

    curso_taller_id: z
      .string({ error: "El ID del curso/taller es requerido" })
      .trim()
      .uuid("El ID del curso/taller debe ser un UUID válido"),

    tipo: z.enum(["inscripcion_confirmada", "cupos_llenos_admin", "recordatorio_dia_anterior"], {
      error: "El tipo de notificación no es válido",
    }),

    mensaje: z
      .string({ error: "El mensaje es requerido" })
      .trim()
      .min(1, "El mensaje no puede estar vacío")
      .max(2000, "El mensaje no debe exceder los 2000 caracteres"),

    canal: z.enum(["whatsapp", "correo", "whatsapp_y_correo"], {
      error: "El canal de notificación no es válido",
    }),

    destino: z
      .string({ error: "El destino es requerido" })
      .trim()
      .min(1, "El destino no puede estar vacío")
      .max(150, "El destino no debe exceder los 150 caracteres"),

    estado: z
      .enum(["pendiente", "enviado", "fallido"], {
        error: "El estado de notificación no es válido",
      })
      .default("pendiente"),
  })
  .strict()
  .refine(
    (data) => {
      if (data.canal === "correo") {
        return email_valido.safeParse(data.destino).success;
      }
      if (data.canal === "whatsapp") {
        return /^[0-9]{10,15}$/.test(data.destino);
      }
      return true;
    },
    {
      message: "El destino no coincide con el formato requerido por el canal seleccionado",
      path: ["destino"],
    }
  );

export default notificacion_schemas;
