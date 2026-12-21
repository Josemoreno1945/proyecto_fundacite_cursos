import { z } from "zod";

const normalizar_texto = (val) =>
  typeof val === "string" ? val.trim().replace(/\s+/g, " ") : val;

const esquema_uuid = z.string().uuid();

const base_municipio_schemas = z.object({
  nombre: z.preprocess(
    normalizar_texto,
    z
      .string({ error: "El nombre del municipio es requerido" })
      .max(100, "El nombre del municipio no debe exceder los 100 caracteres")
      .superRefine((val, ctx) => {
        if (val.length === 0) {
          ctx.addIssue({ code: "custom", message: "El nombre del municipio es requerido" });
          return;
        }
        if (val.length < 2) {
          ctx.addIssue({
            code: "custom",
            message: "El nombre del municipio debe tener al menos 2 caracteres",
          });
          return;
        }
        if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s'.-]+$/.test(val)) {
          ctx.addIssue({
            code: "custom",
            message: "El nombre del municipio solo debe contener letras",
          });
          return;
        }
        if (!/[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ]{2,}/.test(val)) {
          ctx.addIssue({
            code: "custom",
            message: "El nombre del municipio debe contener letras válidas",
          });
        }
      })
  ),

  estado_id: z
    .string({ error: "Debes seleccionar un estado" })
    .trim()
    .min(1, "Debes seleccionar un estado")
    .refine((val) => !val || esquema_uuid.safeParse(val).success, {
      message: "El estado seleccionado no es válido",
    }),
});

const municipio_schemas = base_municipio_schemas.strict();
export const municipio_put_schemas = base_municipio_schemas.partial().strict();
export default municipio_schemas;
