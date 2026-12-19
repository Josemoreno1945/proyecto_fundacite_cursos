import { z } from "zod";
import { crear_esquema_estado } from "../utils/errors.js";

const normalizar_opcional = (val) => {
  if (typeof val !== "string") return val;
  const limpio = val.trim();
  return limpio === "" ? null : limpio;
};

const total_horas_schema = z
  .number({ error: "El total de horas debe ser un número" })
  .int("El total de horas debe ser un número entero")
  .min(0, "El total de horas no puede ser negativo")
  .max(10000, "El total de horas no debe exceder 10000");

const base_curso_taller_schemas = z.object({
  nombre: z
    .string({ error: "El nombre es requerido" })
    .trim()
    .min(1, "El nombre no puede estar vacío")
    .max(150, "El nombre no debe exceder los 150 caracteres"),

  descripcion: z.preprocess(
    normalizar_opcional,
    z
      .string()
      .max(1000, "La descripción no debe exceder los 1000 caracteres")
      .nullable()
      .optional()
  ),

  area: z
    .enum(
      [
        "matematicas", "fisica", "inteligencia_artificial", "robotica",
        "programacion", "electronica", "alfabetizacion_tecnologica",
        "telecomunicaciones", "agroecologia", "ciencias_naturales",
        "diseno_multimedia", "otro",
      ],
      { error: "El área del curso/taller no es válida" }
    )
    .default("otro"),

  dirigido_a: z.enum(["adultos", "ninos"], {
    error: "La audiencia debe ser adultos o ninos",
  }),

  total_horas: total_horas_schema.default(0),

  cupos_totales: z
    .number({ error: "Los cupos totales deben ser un número" })
    .int("Los cupos totales deben ser un número entero")
    .min(1, "Debe haber al menos 1 cupo")
    .max(10000, "Los cupos totales no deben exceder 10000"),
});

const curso_taller_schemas = base_curso_taller_schemas.strict();

export const curso_taller_editar_schemas = base_curso_taller_schemas
  .pick({ nombre: true, descripcion: true })
  .extend({ total_horas: total_horas_schema })
  .partial()
  .strict();

export const curso_taller_estado_schema = crear_esquema_estado([
  "borrador",
  "activo",
  "inactivo",
  "en_curso",
  "culminado",
  "cancelado",
]);

export default curso_taller_schemas;
