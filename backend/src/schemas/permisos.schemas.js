import { z } from "zod";

const normalizar_opcional = (val) => {
  if (typeof val !== "string") return val;
  const limpio = val.trim();
  return limpio === "" ? null : limpio;
};

const permiso_schemas = z
  .object({
    nombre: z
      .string({ error: "El nombre es requerido" })
      .trim()
      .min(1, "El nombre no puede estar vacío")
      .max(100, "El nombre no debe exceder los 100 caracteres"),

    descripcion: z.preprocess(
      normalizar_opcional,
      z
        .string()
        .max(255, "La descripción no debe exceder los 255 caracteres")
        .nullable()
        .optional()
    ),
  })
  .strict();

export default permiso_schemas;
