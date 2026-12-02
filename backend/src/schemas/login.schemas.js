import { z } from "zod";
import { contrasena_schemas } from "../schemas/contrasena.schemas.js";

const login_schemas = z.object({
  cedula: z
    .string()
    .min(1, "La cédula no puede estar vacía")
    .max(15, "La cédula no debe exceder los 15 caracteres"),
})
.merge(contrasena_schemas);

export default login_schemas;
