import { z } from "zod";

const certificado_schemas = z.object({
  inscripcion_id: z
    .string()
    .uuid("El ID de la inscripción debe ser un UUID válido"),

  codigo_verificacion: z
    .string()
    .min(1, "El código de verificación no puede estar vacío")
    .max(50, "El código de verificación no debe exceder los 50 caracteres")
    .optional(),

  archivo_url: z
    .string()
    .url("El archivo debe ser una URL válida")
    .optional()
    .nullable()
    .or(z.literal(""))
    .transform((val) => (val === "" ? null : val)),
});

export default certificado_schemas;
