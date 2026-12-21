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

const base_institucion_schemas = z.object({
  nombre: z.preprocess(
    normalizar_texto,
    z
      .string({ error: "El nombre de la institución es requerido" })
      .max(150, "El nombre de la institución no debe exceder los 150 caracteres")
      .superRefine((val, ctx) => {
        if (val.length === 0) {
          ctx.addIssue({ code: "custom", message: "El nombre de la institución es requerido" });
          return;
        }
        if (val.length < 3) {
          ctx.addIssue({
            code: "custom",
            message: "El nombre de la institución debe tener al menos 3 caracteres",
          });
          return;
        }
        if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ0-9\s.,'°º/#()&-]+$/.test(val)) {
          ctx.addIssue({
            code: "custom",
            message: "El nombre de la institución contiene caracteres no permitidos",
          });
          return;
        }
        if (!/[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ]{2,}/.test(val)) {
          ctx.addIssue({
            code: "custom",
            message: "El nombre de la institución debe contener letras válidas",
          });
        }
      })
  ),

  direccion: z.preprocess(
    normalizar_opcional,
    z
      .string()
      .max(500, "La dirección no debe exceder los 500 caracteres")
      .superRefine((val, ctx) => {
        if (val.length < 5) {
          ctx.addIssue({
            code: "custom",
            message: "La dirección debe tener al menos 5 caracteres",
          });
          return;
        }
        if (!/[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ0-9]{2,}/.test(val)) {
          ctx.addIssue({
            code: "custom",
            message: "La dirección ingresada no es válida",
          });
        }
      })
      .nullable()
      .optional()
  ),

  parroquia_id: z
    .string({ error: "Debes seleccionar una parroquia" })
    .trim()
    .min(1, "Debes seleccionar una parroquia")
    .refine((val) => !val || esquema_uuid.safeParse(val).success, {
      message: "La parroquia seleccionada no es válida",
    }),

  tipo: z.enum(["escuela", "liceo", "universidad", "sede_propia", "otro"], {
    error: "Debes seleccionar el tipo de institución",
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
