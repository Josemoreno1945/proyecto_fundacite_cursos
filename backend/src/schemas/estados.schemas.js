import { z } from "zod";

const base_estado_schemas = z.object({
  nombre: z
    .string({ error: "El nombre es requerido" })
    .trim()
    .min(1, "El nombre no puede estar vacío")
    .max(100, "El nombre no debe exceder los 100 caracteres"),
});

const estado_schemas = base_estado_schemas.strict();
export const estado_put_schemas = base_estado_schemas.partial().strict();
export default estado_schemas;
