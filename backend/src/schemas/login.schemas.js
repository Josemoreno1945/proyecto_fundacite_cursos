import { z } from "zod";
import { contrasena_schemas } from "../schemas/contrasena.schemas.js";

const login_schemas = z
  .object({
    cedula: z
      .string({ error: "La cédula es requerida" })
      .trim()
      .min(1, "La cédula no puede estar vacía")
      .max(15, "La cédula no debe exceder los 15 caracteres")
      .regex(/^[0-9]+$/, "La cédula debe contener solo números"),
  })
  .merge(contrasena_schemas)
  .strict();

export default login_schemas;
