import { z } from "zod";

const normalizar_texto = (val) =>
  typeof val === "string" ? val.trim().replace(/\s+/g, " ") : val;

const normalizar_opcional = (val) => {
  if (typeof val !== "string") return val;
  const limpio = val.trim().replace(/\s+/g, " ");
  return limpio === "" ? null : limpio;
};

const permiso_schemas = z
  .object({
    nombre: z.preprocess(
      normalizar_texto,
      z
        .string({ error: "El nombre del permiso es requerido" })
        .max(100, "El nombre del permiso no debe exceder los 100 caracteres")
        .superRefine((val, ctx) => {
          if (val.length === 0) {
            ctx.addIssue({ code: "custom", message: "El nombre del permiso es requerido" });
            return;
          }
          if (val.length < 3) {
            ctx.addIssue({
              code: "custom",
              message: "El nombre del permiso debe tener al menos 3 caracteres",
            });
            return;
          }
          if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ0-9_\s-]+$/.test(val)) {
            ctx.addIssue({
              code: "custom",
              message: "El nombre del permiso contiene caracteres no permitidos",
            });
            return;
          }
          if (!/[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ]{2,}/.test(val)) {
            ctx.addIssue({
              code: "custom",
              message: "El nombre del permiso debe contener letras válidas",
            });
          }
        })
    ),

    descripcion: z.preprocess(
      normalizar_opcional,
      z
        .string()
        .max(255, "La descripción no debe exceder los 255 caracteres")
        .superRefine((val, ctx) => {
          if (val.length < 3) {
            ctx.addIssue({
              code: "custom",
              message: "La descripción debe tener al menos 3 caracteres",
            });
          }
        })
        .nullable()
        .optional()
    ),
  })
  .strict();

export default permiso_schemas;
