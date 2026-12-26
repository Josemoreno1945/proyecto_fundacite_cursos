import { z } from "zod";
import { crear_esquema_estado } from "../utils/errors.js";

const normalizar_texto = (val) =>
  typeof val === "string" ? val.trim().replace(/\s+/g, " ") : val;

const normalizar_opcional = (val) => {
  if (typeof val !== "string") return val;
  const limpio = val.trim().replace(/\s+/g, " ");
  return limpio === "" ? null : limpio;
};

const total_horas_schema = z
  .number({ error: "El total de horas debe ser un número" })
  .int("El total de horas debe ser un número entero")
  .min(0, "El total de horas no puede ser negativo")
  .max(10000, "El total de horas no debe exceder 10000");

const base_curso_taller_schemas = z.object({
  nombre: z.preprocess(
    normalizar_texto,
    z
      .string({ error: "El nombre del curso/taller es requerido" })
      .max(150, "El nombre del curso/taller no debe exceder los 150 caracteres")
      .superRefine((val, ctx) => {
        if (val.length === 0) {
          ctx.addIssue({
            code: "custom",
            message: "El nombre del curso/taller es requerido",
          });
          return;
        }
        if (val.length < 3) {
          ctx.addIssue({
            code: "custom",
            message: "El nombre del curso/taller debe tener al menos 3 caracteres",
          });
          return;
        }
        if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ0-9\s.,'°º/#()&:+-]+$/.test(val)) {
          ctx.addIssue({
            code: "custom",
            message: "El nombre del curso/taller contiene caracteres no permitidos",
          });
          return;
        }
        if (!/[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ]{2,}/.test(val)) {
          ctx.addIssue({
            code: "custom",
            message: "El nombre del curso/taller debe contener letras válidas",
          });
        }
      })
  ),

  descripcion: z.preprocess(
    normalizar_opcional,
    z
      .string()
      .max(1000, "La descripción no debe exceder los 1000 caracteres")
      .superRefine((val, ctx) => {
        if (val.length < 5) {
          ctx.addIssue({
            code: "custom",
            message: "La descripción debe tener al menos 5 caracteres",
          });
          return;
        }
        if (!/[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ]{2,}/.test(val)) {
          ctx.addIssue({
            code: "custom",
            message: "La descripción ingresada no es válida",
          });
        }
      })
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
      { error: "Debes seleccionar un área válida para el curso/taller" }
    )
    .default("otro"),

  dirigido_a: z.enum(["adultos", "ninos"], {
    error: "Debes seleccionar a quién está dirigido el curso/taller",
  }),

  total_horas: total_horas_schema.default(0),

  cupos_totales: z
    .number({ error: "Los cupos totales son requeridos y deben ser un número" })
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
  "pendiente",
  "aprobado",
  "rechazado",
  "inactivo",
  "en_curso",
  "culminado",
  "cancelado",
]);

export default curso_taller_schemas;
