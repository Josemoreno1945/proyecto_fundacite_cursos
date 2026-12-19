import { z } from "zod";

const base_municipio_schemas = z.object({
  nombre: z
    .string({ error: "El nombre es requerido" })
    .trim()
    .min(1, "El nombre no puede estar vacío")
    .max(100, "El nombre no debe exceder los 100 caracteres"),

  estado_id: z
    .string({ error: "El ID del estado es requerido" })
    .trim()
    .uuid("El ID del estado debe ser un UUID válido"),
});

const municipio_schemas = base_municipio_schemas.strict();
export const municipio_put_schemas = base_municipio_schemas.partial().strict();
export default municipio_schemas;
