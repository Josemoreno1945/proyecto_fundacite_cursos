import { z } from "zod";

const base_profesion_schemas = z.object({
  nombre: z
    .string({ error: "El nombre es requerido" })
    .trim()
    .min(1, "El nombre no puede estar vacío")
    .max(100, "El nombre no debe exceder los 100 caracteres"),
});

const profesion_schemas = base_profesion_schemas.strict();
export const profesion_put_schemas = base_profesion_schemas.partial().strict();
export default profesion_schemas;
