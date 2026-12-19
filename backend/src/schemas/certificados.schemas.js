import { z } from "zod";
import { crear_esquema_estado } from "../utils/errors.js";

const normalizar_opcional = (val) => {
  if (typeof val !== "string") return val;
  const limpio = val.trim();
  return limpio === "" ? null : limpio;
};

const es_url_http_valida = (val) => {
  try {
    const parsed = new URL(val);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

const certificado_schemas = z
  .object({
    inscripcion_id: z
      .string({ error: "El ID de la inscripción es requerido" })
      .trim()
      .uuid("El ID de la inscripción debe ser un UUID válido"),

    codigo_verificacion: z
      .string()
      .trim()
      .min(1, "El código de verificación no puede estar vacío")
      .max(50, "El código de verificación no debe exceder los 50 caracteres")
      .optional(),

    archivo_url: z.preprocess(
      normalizar_opcional,
      z
        .string()
        .max(500, "La URL del archivo no debe exceder los 500 caracteres")
        .refine(es_url_http_valida, "El archivo debe ser una URL http/https válida")
        .nullable()
        .optional()
    ),
  })
  .strict();

export const certificado_estado_schema = crear_esquema_estado(["emitido", "anulado"]);

export default certificado_schemas;
