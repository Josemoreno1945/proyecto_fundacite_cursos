import { z } from "zod";

const normalizar_texto = (val) =>
  typeof val === "string" ? val.trim().replace(/\s+/g, " ") : val;

const base_estado_schemas = z.object({
  nombre: z.preprocess(
    normalizar_texto,
    z
      .string({ error: "El nombre del estado es requerido" })
      .max(100, "El nombre del estado no debe exceder los 100 caracteres")
      .superRefine((val, ctx) => {
        if (val.length === 0) {
          ctx.addIssue({ code: "custom", message: "El nombre del estado es requerido" });
          return;
        }
        if (val.length < 3) {
          ctx.addIssue({
            code: "custom",
            message: "El nombre del estado debe tener al menos 3 caracteres",
          });
          return;
        }
        if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/.test(val)) {
          ctx.addIssue({
            code: "custom",
            message: "El nombre del estado solo debe contener letras",
          });
        }
      })
  ),
});

const estado_schemas = base_estado_schemas.strict();
export const estado_put_schemas = base_estado_schemas.partial().strict();
export default estado_schemas;
