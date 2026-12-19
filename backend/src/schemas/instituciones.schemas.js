import { z } from "zod";
import { crear_esquema_estado } from "../utils/errors.js";

const normalizar_opcional = (val) => {
  if (typeof val !== "string") return val;
  const limpio = val.trim();
  return limpio === "" ? null : limpio;
};

const base_institucion_schemas = z.object({
  nombre: z
    .string({ error: "El nombre es requerido" })
    .trim()
    .min(1, "El nombre no puede estar vacío")
    .max(150, "El nombre no debe exceder los 150 caracteres"),

  direccion: z.preprocess(
    normalizar_opcional,
    z
      .string()
      .max(500, "La dirección no debe exceder los 500 caracteres")
      .nullable()
      .optional()
  ),

  parroquia_id: z
    .string({ error: "El ID de la parroquia es requerido" })
    .trim()
    .uuid("El ID de la parroquia debe ser un UUID válido"),

  tipo: z.enum(["escuela", "liceo", "universidad", "sede_propia", "otro"], {
    error: "El tipo de institución no es válido",
  }),

  estado: z
    .enum(["activo", "inactivo"], { error: "El estado debe ser activo o inactivo" })
    .default("activo"),
});

const institucion_schemas = base_institucion_schemas.strict();

export const institucion_put_schemas = base_institucion_schemas
  .omit({ estado: true })
  .partial()
  .strict();

export const institucion_estado_schema = crear_esquema_estado(["activo", "inactivo"]);

export default institucion_schemas;
