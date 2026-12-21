import { z } from "zod";

const normalizar_texto = (val) =>
  typeof val === "string" ? val.trim().replace(/\s+/g, " ") : val;

const esquema_uuid = z.string().uuid();

const base_parroquia_schemas = z.object({
  nombre: z.preprocess(
    normalizar_texto,
    z
      .string({ error: "El nombre de la parroquia es requerido" })
      .max(100, "El nombre de la parroquia no debe exceder los 100 caracteres")
      .superRefine((val, ctx) => {
        if (val.length === 0) {
          ctx.addIssue({ code: "custom", message: "El nombre de la parroquia es requerido" });
          return;
        }
        if (val.length < 2) {
          ctx.addIssue({
            code: "custom",
            message: "El nombre de la parroquia debe tener al menos 2 caracteres",
          });
          return;
        }
        if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ0-9\s'.-]+$/.test(val)) {
          ctx.addIssue({
            code: "custom",
            message: "El nombre de la parroquia contiene caracteres no permitidos",
          });
          return;
        }
        if (!/[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ]{2,}/.test(val)) {
          ctx.addIssue({
            code: "custom",
            message: "El nombre de la parroquia debe contener letras válidas",
          });
        }
      })
  ),

  municipio_id: z
    .string({ error: "Debes seleccionar un municipio" })
    .trim()
    .min(1, "Debes seleccionar un municipio")
    .refine((val) => !val || esquema_uuid.safeParse(val).success, {
      message: "El municipio seleccionado no es válido",
    }),
});

const parroquia_schemas = base_parroquia_schemas.strict();
export const parroquia_put_schemas = base_parroquia_schemas.partial().strict();
export default parroquia_schemas;
