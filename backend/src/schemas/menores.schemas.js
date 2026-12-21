import { z } from "zod";
import { crear_esquema_estado } from "../utils/errors.js";

const normalizar_texto = (val) =>
  typeof val === "string" ? val.trim().replace(/\s+/g, " ") : val;

const normalizar_opcional = (val) => {
  if (typeof val !== "string") return val;
  const limpio = val.trim().replace(/\s+/g, " ");
  return limpio === "" ? null : limpio;
};

const esquema_uuid = z.string().uuid();

const es_fecha_calendario_valida = (val) => {
  const [anio, mes, dia] = val.split("-").map(Number);
  const fecha = new Date(Date.UTC(anio, mes - 1, dia));
  return (
    fecha.getUTCFullYear() === anio &&
    fecha.getUTCMonth() === mes - 1 &&
    fecha.getUTCDate() === dia
  );
};

const hoy_local_iso = () => {
  const ahora = new Date();
  const anio = ahora.getFullYear();
  const mes = String(ahora.getMonth() + 1).padStart(2, "0");
  const dia = String(ahora.getDate()).padStart(2, "0");
  return `${anio}-${mes}-${dia}`;
};

const es_menor_de_edad = (val) => {
  const [anio, mes, dia] = val.split("-").map(Number);
  const ahora = new Date();
  let edad = ahora.getFullYear() - anio;
  const mes_actual = ahora.getMonth() + 1;
  const dia_actual = ahora.getDate();
  if (mes_actual < mes || (mes_actual === mes && dia_actual < dia)) {
    edad -= 1;
  }
  return edad >= 0 && edad < 18;
};

const base_menor_schemas = z.object({
  representante_id: z
    .string({ error: "Debes seleccionar un representante" })
    .trim()
    .min(1, "Debes seleccionar un representante")
    .refine((val) => !val || esquema_uuid.safeParse(val).success, {
      message: "El representante seleccionado no es válido",
    }),

  institucion_id: z.preprocess(
    normalizar_opcional,
    z.string().uuid("La institución seleccionada no es válida").nullable().optional()
  ),

  cedula: z.preprocess(
    normalizar_opcional,
    z
      .string()
      .max(20, "La cédula no debe exceder los 20 caracteres")
      .superRefine((val, ctx) => {
        if (!/^[0-9]+$/.test(val)) {
          ctx.addIssue({ code: "custom", message: "La cédula debe contener solo números" });
          return;
        }
        if (val.length < 6) {
          ctx.addIssue({ code: "custom", message: "La cédula debe tener al menos 6 dígitos" });
        }
      })
      .nullable()
      .optional()
  ),

  primer_nombre: z.preprocess(
    normalizar_texto,
    z
      .string({ error: "El primer nombre es requerido" })
      .max(100, "El primer nombre no debe exceder los 100 caracteres")
      .superRefine((val, ctx) => {
        if (val.length === 0) {
          ctx.addIssue({ code: "custom", message: "El primer nombre es requerido" });
          return;
        }
        if (val.length < 2) {
          ctx.addIssue({
            code: "custom",
            message: "El primer nombre debe tener al menos 2 caracteres",
          });
          return;
        }
        if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s'-]+$/.test(val)) {
          ctx.addIssue({
            code: "custom",
            message: "El primer nombre solo debe contener letras",
          });
        }
      })
  ),

  primer_apellido: z.preprocess(
    normalizar_texto,
    z
      .string({ error: "El primer apellido es requerido" })
      .max(100, "El primer apellido no debe exceder los 100 caracteres")
      .superRefine((val, ctx) => {
        if (val.length === 0) {
          ctx.addIssue({ code: "custom", message: "El primer apellido es requerido" });
          return;
        }
        if (val.length < 2) {
          ctx.addIssue({
            code: "custom",
            message: "El primer apellido debe tener al menos 2 caracteres",
          });
          return;
        }
        if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s'-]+$/.test(val)) {
          ctx.addIssue({
            code: "custom",
            message: "El primer apellido solo debe contener letras",
          });
        }
      })
  ),

  fecha_nacimiento: z
    .string({ error: "La fecha de nacimiento es requerida" })
    .trim()
    .superRefine((val, ctx) => {
      if (val.length === 0) {
        ctx.addIssue({ code: "custom", message: "La fecha de nacimiento es requerida" });
        return;
      }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(val)) {
        ctx.addIssue({ code: "custom", message: "La fecha debe tener el formato YYYY-MM-DD" });
        return;
      }
      if (!es_fecha_calendario_valida(val)) {
        ctx.addIssue({ code: "custom", message: "La fecha de nacimiento no es válida" });
        return;
      }
      if (val > hoy_local_iso()) {
        ctx.addIssue({ code: "custom", message: "La fecha de nacimiento no puede ser futura" });
        return;
      }
      if (!es_menor_de_edad(val)) {
        ctx.addIssue({ code: "custom", message: "El participante debe ser menor de 18 años" });
      }
    }),

  sexo: z.enum(["femenino", "masculino", "otro"], {
    error: "Debes seleccionar el sexo",
  }),

  grado_escolar: z.enum(
    [
      "Preescolar",
      "1er_Grado", "2do_Grado", "3er_Grado", "4to_Grado", "5to_Grado", "6to_Grado",
      "1er_Año", "2do_Año", "3er_Año", "4to_Año", "5to_Año", "6to_Año",
      "No_Escolarizado",
    ],
    { error: "Debes seleccionar el grado escolar" }
  ),

  estado: z
    .enum(["activo", "inactivo"], { error: "El estado debe ser activo o inactivo" })
    .default("activo"),
});

const menor_schemas = base_menor_schemas.strict();

export const menor_put_schemas = base_menor_schemas
  .omit({ estado: true })
  .partial()
  .strict();

export const menor_estado_schema = crear_esquema_estado(["activo", "inactivo"]);

export default menor_schemas;
