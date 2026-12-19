import { z } from "zod";

const base_parroquia_schemas = z.object({
  nombre: z
    .string({ error: "El nombre es requerido" })
    .trim()
    .min(1, "El nombre no puede estar vacío")
    .max(100, "El nombre no debe exceder los 100 caracteres"),

  municipio_id: z
    .string({ error: "El ID del municipio es requerido" })
    .trim()
    .uuid("El ID del municipio debe ser un UUID válido"),
});

const parroquia_schemas = base_parroquia_schemas.strict();
export const parroquia_put_schemas = base_parroquia_schemas.partial().strict();
export default parroquia_schemas;
