import { z } from "zod";

const horas_regex = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;

const es_fecha_calendario_valida = (val) => {
  const [anio, mes, dia] = val.split("-").map(Number);
  const fecha = new Date(Date.UTC(anio, mes - 1, dia));
  return (
    fecha.getUTCFullYear() === anio &&
    fecha.getUTCMonth() === mes - 1 &&
    fecha.getUTCDate() === dia
  );
};

export const hora_a_segundos = (hora) => {
  const [hh, mm, ss = 0] = String(hora).split(":").map(Number);
  return hh * 3600 + mm * 60 + ss;
};

const base_clases_schemas = z.object({
  curso_taller_id: z
    .string()
    .uuid("El ID del curso/taller debe ser un UUID válido"),

  numero_clase: z
    .number({ invalid_type_error: "El número de clase debe ser un número" })
    .int("El número de clase debe ser un número entero")
    .min(1, "El número de clase debe ser mayor o igual a 1"),

  titulo: z
    .string()
    .min(1, "El título no puede estar vacío")
    .max(200, "El título no debe exceder los 200 caracteres"),

  descripcion: z
    .string()
    .optional()
    .nullable()
    .or(z.literal(""))
    .transform((val) => (val === "" ? null : val)),

  fecha: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "La fecha debe tener el formato YYYY-MM-DD")
    .refine(es_fecha_calendario_valida, "La fecha no es válida"),

  hora_inicio: z
    .string()
    .regex(horas_regex, "La hora de inicio debe tener el formato HH:MM"),

  hora_fin: z
    .string()
    .regex(horas_regex, "La hora de fin debe tener el formato HH:MM"),

  modalidad: z
    .enum(["presencial", "virtual"]),

  institucion_id: z
    .string()
    .uuid("El ID de la institución debe ser un UUID válido")
    .optional()
    .nullable(),

  enlace_acceso: z
    .string()
    .url("El enlace de acceso debe ser una URL válida")
    .optional()
    .nullable()
    .or(z.literal(""))
    .transform((val) => (val === "" ? null : val)),

  estado: z
    .enum(["pendiente", "en_curso", "culminada", "cancelada"])
    .default("pendiente"),
});

export const clases_put_schemas = base_clases_schemas
  .omit({ estado: true })
  .partial()
  .refine(
    (data) =>
      !data.hora_inicio ||
      !data.hora_fin ||
      hora_a_segundos(data.hora_fin) > hora_a_segundos(data.hora_inicio),
    {
      message: "La hora de fin debe ser posterior a la hora de inicio",
      path: ["hora_fin"],
    }
  );

const clases_schemas = base_clases_schemas.refine(
  (data) => hora_a_segundos(data.hora_fin) > hora_a_segundos(data.hora_inicio),
  {
    message: "La hora de fin debe ser posterior a la hora de inicio",
    path: ["hora_fin"],
  }
);

export default clases_schemas;
