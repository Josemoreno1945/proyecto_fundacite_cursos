import { z } from "zod";
import { crear_esquema_estado } from "../utils/errors.js";

const normalizar_opcional = (val) => {
  if (typeof val !== "string") return val;
  const limpio = val.trim();
  return limpio === "" ? null : limpio;
};

const base_roles_schemas = z.object({
  nombre: z.enum(
    [
      "superadmin",
      "administrador",
      "facilitador",
      "participante",
      "representante",
      "representante_institucional",
    ],
    { error: "El nombre del rol no es válido" }
  ),
  descripcion: z.preprocess(
    normalizar_opcional,
    z
      .string()
      .max(255, "La descripción no debe exceder los 255 caracteres")
      .nullable()
      .optional()
  ),
  estado: z
    .enum(["activo", "inactivo"], { error: "El estado debe ser activo o inactivo" })
    .default("activo"),
});

const roles_schemas = base_roles_schemas.strict();

export const roles_put_schemas = base_roles_schemas
  .omit({ estado: true })
  .partial()
  .strict();

export const roles_estado_schema = crear_esquema_estado(["activo", "inactivo"]);

export const asignar_permiso_schema = z
  .object({
    permiso_id: z
      .string({ error: "El ID del permiso es requerido" })
      .trim()
      .uuid("El ID del permiso debe ser un UUID válido"),
  })
  .strict();

export default roles_schemas;
