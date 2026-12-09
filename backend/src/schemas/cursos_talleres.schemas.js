import { z } from "zod";

const total_horas_schema = z
  .number({ invalid_type_error: "El total de horas debe ser un número" })
  .int("El total de horas debe ser un número entero")
  .min(0, "El total de horas no puede ser negativo");

const curso_taller_schemas = z.object({
  nombre: z
    .string()
    .min(1, "El nombre no puede estar vacío")
    .max(150, "El nombre no debe exceder los 150 caracteres"),

  descripcion: z
    .string()
    .optional()
    .nullable()
    .or(z.literal(""))
    .transform((val) => (val === "" ? null : val)),

  area: z
    .enum([
      "matematicas", "fisica", "inteligencia_artificial", "robotica",
      "programacion", "electronica", "alfabetizacion_tecnologica",
      "telecomunicaciones", "agroecologia", "ciencias_naturales",
      "diseno_multimedia", "otro",
    ])
    .default("otro"),

  dirigido_a: z
    .enum(["adultos", "ninos"]),

  total_horas: total_horas_schema.default(0),

  cupos_totales: z
    .number({ invalid_type_error: "Los cupos totales deben ser un número" })
    .int("Los cupos totales deben ser un número entero")
    .min(1, "Debe haber al menos 1 cupo"),
});

export const curso_taller_editar_schemas = curso_taller_schemas
  .pick({ nombre: true, descripcion: true })
  .extend({ total_horas: total_horas_schema })
  .partial();

export default curso_taller_schemas;
