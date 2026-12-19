import { z } from "zod";
import { crear_esquema_estado } from "../utils/errors.js";

const horas_regex = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;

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
    .string({ error: "El ID del curso/taller es requerido" })
    .trim()
    .uuid("El ID del curso/taller debe ser un UUID válido"),

  numero_clase: z
    .number({ error: "El número de clase debe ser un número" })
    .int("El número de clase debe ser un número entero")
    .min(1, "El número de clase debe ser mayor o igual a 1")
    .max(10000, "El número de clase no debe exceder 10000"),

  titulo: z
    .string({ error: "El título es requerido" })
    .trim()
    .min(1, "El título no puede estar vacío")
    .max(200, "El título no debe exceder los 200 caracteres"),

  descripcion: z.preprocess(
    normalizar_opcional,
    z
      .string()
      .max(1000, "La descripción no debe exceder los 1000 caracteres")
      .nullable()
      .optional()
  ),

  fecha: z
    .string({ error: "La fecha es requerida" })
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "La fecha debe tener el formato YYYY-MM-DD")
    .refine(es_fecha_calendario_valida, "La fecha no es válida"),

  hora_inicio: z
    .string({ error: "La hora de inicio es requerida" })
    .trim()
    .regex(horas_regex, "La hora de inicio debe tener el formato HH:MM"),

  hora_fin: z
    .string({ error: "La hora de fin es requerida" })
    .trim()
    .regex(horas_regex, "La hora de fin debe tener el formato HH:MM"),

  modalidad: z.enum(["presencial", "virtual"], {
    error: "La modalidad debe ser presencial o virtual",
  }),

  institucion_id: z.preprocess(
    normalizar_opcional,
    z.string().uuid("El ID de la institución debe ser un UUID válido").nullable().optional()
  ),

  enlace_acceso: z.preprocess(
    normalizar_opcional,
    z
      .string()
      .max(500, "El enlace de acceso no debe exceder los 500 caracteres")
      .refine(es_url_http_valida, "El enlace de acceso debe ser una URL http/https válida")
      .nullable()
      .optional()
  ),

  estado: z
    .enum(["pendiente"], { error: "Al crear una clase, el estado inicial debe ser pendiente" })
    .default("pendiente"),
});

export const clases_put_schemas = base_clases_schemas
  .omit({ estado: true })
  .partial()
  .strict()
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

const clases_schemas = base_clases_schemas
  .strict()
  .refine(
    (data) => hora_a_segundos(data.hora_fin) > hora_a_segundos(data.hora_inicio),
    {
      message: "La hora de fin debe ser posterior a la hora de inicio",
      path: ["hora_fin"],
    }
  );

export const clase_estado_schema = crear_esquema_estado([
  "pendiente",
  "en_curso",
  "culminada",
  "cancelada",
]);

export default clases_schemas;
