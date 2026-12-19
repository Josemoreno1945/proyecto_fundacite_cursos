import { z } from "zod";
import { contrasena_schemas } from "../schemas/contrasena.schemas.js";

const normalizar_opcional = (val) => {
  if (typeof val !== "string") return val;
  const limpio = val.trim();
  return limpio === "" ? null : limpio;
};

export const base_usuario_schemas = z.object({
  rol_id: z
    .string()
    .min(1, "Debes seleccionar un tipo de usuario")
    .uuid("El ID del rol debe ser un UUID válido"),

  profesion_id: z.preprocess(
    normalizar_opcional,
    z.string().uuid("El ID de la profesión debe ser un UUID válido").nullable().optional()
  ),

  institucion_id: z.preprocess(
    normalizar_opcional,
    z.string().uuid("El ID de la institución debe ser un UUID válido").nullable().optional()
  ),

  primer_nombre: z
    .string()
    .trim()
    .min(2, "El primer nombre debe tener al menos 2 caracteres")
    .max(100, "El primer nombre no debe exceder los 100 caracteres")
    .regex(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s'-]+$/, "El primer nombre solo debe contener letras"),

  primer_apellido: z
    .string()
    .trim()
    .min(2, "El primer apellido debe tener al menos 2 caracteres")
    .max(100, "El primer apellido no debe superar los 100 caracteres")
    .regex(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s'-]+$/, "El primer apellido solo debe contener letras"),

  cedula: z
    .string()
    .trim()
    .min(6, "La cédula debe tener al menos 6 dígitos")
    .max(15, "La cédula no debe exceder los 15 caracteres")
    .regex(/^[0-9]+$/, "La cédula debe contener solo números"),

  sexo: z.enum(["femenino", "masculino", "otro"], {
    message: "Debes seleccionar el sexo",
  }),

  nivel_instruccion: z.enum(["primaria", "bachiller", "tsu", "universitario", "postgrado", "otro"], {
    message: "Debes seleccionar el nivel de instrucción",
  }),

  estado: z.enum(["activo", "inactivo"]).default("activo"),

  correo: z.preprocess(
    normalizar_opcional,
    z
      .string()
      .email("Debe ser un correo electrónico válido")
      .max(150, "El correo no debe exceder los 150 caracteres")
      .nullable()
      .optional()
  ),

  telefono: z.preprocess(
    normalizar_opcional,
    z
      .string()
      .regex(
        /^[0-9]{10,15}$/,
        "El teléfono debe contener solo números (entre 10 y 15 dígitos, ej: 584121234567)"
      )
      .nullable()
      .optional()
  ),
}).merge(contrasena_schemas);

const usuario_schemas = base_usuario_schemas.refine((data) => data.correo || data.telefono, {
  message: "Debe proporcionar al menos un correo electrónico o un número de teléfono.",
  path: ["correo"],
});

export const usuario_put_schemas = base_usuario_schemas
  .pick({ correo: true, telefono: true, institucion_id: true })
  .partial();

export default usuario_schemas;
