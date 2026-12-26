import { z } from "zod";

const login_schemas = z
  .object({
    cedula: z
      .string({ error: "La cédula es requerida" })
      .trim()
      .min(1, "La cédula no puede estar vacía")
      .max(15, "La cédula no debe exceder los 15 caracteres")
      .regex(/^[0-9]+$/, "La cédula debe contener solo números"),

    contrasena: z
      .string({ error: "La contraseña es requerida" })
      .min(1, "La contraseña es requerida")
      .max(72, "La contraseña no debe exceder los 72 caracteres"),
  })
  .strict();

export default login_schemas;
