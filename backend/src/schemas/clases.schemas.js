import { z } from "zod";
import { crear_esquema_estado, errors } from "../utils/errors.js";

const horas_regex = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;
const esquema_uuid = z.string().uuid();

const normalizar_texto = (val) =>
  typeof val === "string" ? val.trim().replace(/\s+/g, " ") : val;

const normalizar_opcional = (val) => {
  if (typeof val !== "string") return val;
  const limpio = val.trim().replace(/\s+/g, " ");
  return limpio === "" ? null : limpio;
};

const es_url_http_valida = (val) => {
  try {
    const parsed = new URL(val);
    const protocolo_valido = parsed.protocol === "http:" || parsed.protocol === "https:";
    const host_valido = parsed.hostname === "localhost" || parsed.hostname.includes(".");
    return protocolo_valido && host_valido;
  } catch {
    return false;
  }
};

const es_fecha_calendario_valida = (val) => {
  const [anio, mes, dia] = val.split("-").map(Number);
  if (anio < 2020 || anio > 2100) return false;
  const fecha = new Date(Date.UTC(anio, mes - 1, dia));
  return (
    fecha.getUTCFullYear() === anio &&
    fecha.getUTCMonth() === mes - 1 &&
    fecha.getUTCDate() === dia
  );
};

export const HORA_MIN_CLASE_SEGUNDOS = 8 * 3600;
export const HORA_MAX_CLASE_SEGUNDOS = 18 * 3600;

const hoy_local_iso = () => {
  const ahora = new Date();
  const anio = ahora.getFullYear();
  const mes = String(ahora.getMonth() + 1).padStart(2, "0");
  const dia = String(ahora.getDate()).padStart(2, "0");
  return `${anio}-${mes}-${dia}`;
};

export const hora_a_segundos = (hora) => {
  const [hh, mm, ss = 0] = String(hora).split(":").map(Number);
  return hh * 3600 + mm * 60 + ss;
};

const base_clases_schemas = z.object({
  curso_taller_id: z
    .string({ error: "El ID del curso/taller es requerido" })
    .trim()
    .min(1, "El ID del curso/taller es requerido")
    .refine((val) => !val || esquema_uuid.safeParse(val).success, {
      message: "El ID del curso/taller debe ser un UUID válido",
    }),

  numero_clase: z
    .number({ error: "El número de clase es requerido y debe ser un número" })
    .int("El número de clase debe ser un número entero")
    .min(1, "El número de clase debe ser mayor o igual a 1")
    .max(10000, "El número de clase no debe exceder 10000"),

  titulo: z.preprocess(
    normalizar_texto,
    z
      .string({ error: "El título de la clase es requerido" })
      .max(200, "El título de la clase no debe exceder los 200 caracteres")
      .superRefine((val, ctx) => {
        if (val.length === 0) {
          ctx.addIssue({ code: "custom", message: "El título de la clase es requerido" });
          return;
        }
        if (val.length < 3) {
          ctx.addIssue({
            code: "custom",
            message: "El título de la clase debe tener al menos 3 caracteres",
          });
          return;
        }
        if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ0-9\s.,'°º/#()&:+-]+$/.test(val)) {
          ctx.addIssue({
            code: "custom",
            message: "El título de la clase contiene caracteres no permitidos",
          });
          return;
        }
        if (!/[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ]{2,}/.test(val)) {
          ctx.addIssue({
            code: "custom",
            message: "El título de la clase debe contener letras válidas",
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

  fecha: z
    .string({ error: "La fecha de la clase es requerida" })
    .trim()
    .superRefine((val, ctx) => {
      if (val.length === 0) {
        ctx.addIssue({ code: "custom", message: "La fecha de la clase es requerida" });
        return;
      }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(val)) {
        ctx.addIssue({ code: "custom", message: "La fecha debe tener el formato YYYY-MM-DD" });
        return;
      }
      if (!es_fecha_calendario_valida(val)) {
        ctx.addIssue({ code: "custom", message: "La fecha de la clase no es válida" });
        return;
      }
      if (val < hoy_local_iso()) {
        ctx.addIssue({ code: "custom", message: errors.clase_fecha_pasada.message });
      }
    }),

  hora_inicio: z
    .string({ error: "La hora de inicio es requerida" })
    .trim()
    .superRefine((val, ctx) => {
      if (val.length === 0) {
        ctx.addIssue({ code: "custom", message: "La hora de inicio es requerida" });
        return;
      }
      if (!horas_regex.test(val)) {
        ctx.addIssue({ code: "custom", message: "La hora de inicio debe tener el formato HH:MM" });
        return;
      }
      const seg = hora_a_segundos(val);
      if (seg < HORA_MIN_CLASE_SEGUNDOS || seg >= HORA_MAX_CLASE_SEGUNDOS) {
        ctx.addIssue({ code: "custom", message: errors.clase_horario_fuera_de_rango.message });
      }
    }),

  hora_fin: z
    .string({ error: "La hora de fin es requerida" })
    .trim()
    .superRefine((val, ctx) => {
      if (val.length === 0) {
        ctx.addIssue({ code: "custom", message: "La hora de fin es requerida" });
        return;
      }
      if (!horas_regex.test(val)) {
        ctx.addIssue({ code: "custom", message: "La hora de fin debe tener el formato HH:MM" });
        return;
      }
      const seg = hora_a_segundos(val);
      if (seg <= HORA_MIN_CLASE_SEGUNDOS || seg > HORA_MAX_CLASE_SEGUNDOS) {
        ctx.addIssue({ code: "custom", message: errors.clase_horario_fuera_de_rango.message });
      }
    }),

  modalidad: z.enum(["presencial", "virtual"], {
    error: "Debes seleccionar la modalidad de la clase",
  }),

  institucion_id: z.preprocess(
    normalizar_opcional,
    z.string().uuid("La institución seleccionada no es válida").nullable().optional()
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
      !horas_regex.test(data.hora_inicio) ||
      !horas_regex.test(data.hora_fin) ||
      hora_a_segundos(data.hora_fin) > hora_a_segundos(data.hora_inicio),
    {
      message: "La hora de fin debe ser posterior a la hora de inicio",
      path: ["hora_fin"],
    }
  );

const clases_schemas = base_clases_schemas
  .strict()
  .refine(
    (data) =>
      !horas_regex.test(data.hora_inicio) ||
      !horas_regex.test(data.hora_fin) ||
      hora_a_segundos(data.hora_fin) > hora_a_segundos(data.hora_inicio),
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
