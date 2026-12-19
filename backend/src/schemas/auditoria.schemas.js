import { z } from "zod";

const normalizar_opcional = (val) => {
  if (typeof val !== "string") return val;
  const limpio = val.trim();
  return limpio === "" ? null : limpio;
};

const auditoria_schemas = z
  .object({
    usuario_id: z.preprocess(
      normalizar_opcional,
      z.string().uuid("El ID del usuario debe ser un UUID válido").nullable().optional()
    ),

    accion: z.enum(
      [
        "crear",
        "actualizar",
        "eliminar",
        "login",
        "logout",
        "inscribir",
        "cancelar_inscripcion",
        "registrar_asistencia",
      ],
      { error: "La acción de auditoría no es válida" }
    ),

    modulo: z
      .string({ error: "El módulo es requerido" })
      .trim()
      .min(1, "El módulo no puede estar vacío")
      .max(50, "El módulo no debe exceder los 50 caracteres"),

    tabla_afectada: z
      .string({ error: "La tabla afectada es requerida" })
      .trim()
      .min(1, "La tabla afectada no puede estar vacía")
      .max(60, "La tabla afectada no debe exceder los 60 caracteres"),

    registro_id: z.preprocess(
      normalizar_opcional,
      z.string().uuid("El ID del registro debe ser un UUID válido").nullable().optional()
    ),

    datos_anteriores: z.any().optional().nullable(),

    datos_nuevos: z.any().optional().nullable(),

    ip: z.preprocess(
      normalizar_opcional,
      z.string().max(45, "La IP no debe exceder los 45 caracteres").nullable().optional()
    ),

    agente_usuario: z.preprocess(
      normalizar_opcional,
      z.string().max(500, "El agente de usuario no debe exceder los 500 caracteres").nullable().optional()
    ),
  })
  .strict();

export default auditoria_schemas;
