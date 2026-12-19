import { z } from "zod";

export const contrasena_schemas = z
  .object({
    contrasena: z
      .string({ error: "La contraseña es requerida" })
      .min(8, "La contraseña debe tener al menos 8 caracteres")
      .max(72, "La contraseña no debe exceder los 72 caracteres")
      .regex(/[A-Z]/, "La contraseña debe contener al menos una letra mayúscula")
      .regex(/[a-z]/, "La contraseña debe contener al menos una letra minúscula")
      .regex(/[0-9]/, "La contraseña debe contener al menos un número"),
  })
  .strict();

export default contrasena_schemas;
