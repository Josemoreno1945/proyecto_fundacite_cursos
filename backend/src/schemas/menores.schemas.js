import { z } from "zod";
import { crear_esquema_estado } from "../utils/errors.js";

const normalizar_opcional = (val) => {
  if (typeof val !== "string") return val;
  const limpio = val.trim();
  return limpio === "" ? null : limpio;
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
    .string({ error: "El ID del representante es requerido" })
    .trim()
    .uuid("El ID del representante debe ser un UUID válido"),

  institucion_id: z.preprocess(
    normalizar_opcional,
    z.string().uuid("El ID de la institución debe ser un UUID válido").nullable().optional()
  ),

  cedula: z.preprocess(
    normalizar_opcional,
    z
      .string()
      .min(6, "La cédula debe tener al menos 6 dígitos")
      .max(20, "La cédula no debe exceder los 20 caracteres")
      .regex(/^[0-9]+$/, "La cédula debe contener solo números")
      .nullable()
      .optional()
  ),

  primer_nombre: z
    .string({ error: "El primer nombre es requerido" })
    .trim()
    .min(2, "El primer nombre debe tener al menos 2 caracteres")
    .max(100, "El primer nombre no debe exceder los 100 caracteres")
    .regex(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s'-]+$/, "El primer nombre solo debe contener letras"),

  primer_apellido: z
    .string({ error: "El primer apellido es requerido" })
    .trim()
    .min(2, "El primer apellido debe tener al menos 2 caracteres")
    .max(100, "El primer apellido no debe exceder los 100 caracteres")
    .regex(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s'-]+$/, "El primer apellido solo debe contener letras"),

  fecha_nacimiento: z
    .string({ error: "La fecha de nacimiento es requerida" })
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "La fecha debe tener el formato YYYY-MM-DD")
    .refine(es_fecha_calendario_valida, "La fecha no es válida")
    .refine((val) => val <= hoy_local_iso(), "La fecha de nacimiento no puede ser futura")
    .refine(es_menor_de_edad, "El participante debe ser menor de 18 años"),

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
    { error: "Debes seleccionar un grado escolar válido" }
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
