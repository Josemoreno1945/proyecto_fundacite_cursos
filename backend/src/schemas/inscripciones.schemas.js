import { z } from "zod";
import { crear_esquema_estado } from "../utils/errors.js";

const normalizar_opcional = (val) => {
  if (typeof val !== "string") return val;
  const limpio = val.trim();
  return limpio === "" ? null : limpio;
};

const base_inscripcion_schemas = z.object({
  curso_taller_id: z
    .string({ error: "El ID del curso/taller es requerido" })
    .trim()
    .uuid("El ID del curso/taller debe ser un UUID válido"),

  usuario_id: z.preprocess(
    normalizar_opcional,
    z.string().uuid("El ID del usuario debe ser un UUID válido").nullable().optional()
  ),

  menor_id: z.preprocess(
    normalizar_opcional,
    z.string().uuid("El ID del menor debe ser un UUID válido").nullable().optional()
  ),

  estado: z
    .enum(["confirmado", "lista_espera"], {
      error: "El estado inicial debe ser confirmado o lista_espera",
    })
    .default("confirmado"),
});

const inscripcion_schemas = base_inscripcion_schemas
  .strict()
  .refine(
    (data) => (data.usuario_id && !data.menor_id) || (!data.usuario_id && data.menor_id),
    {
      message: "Debe inscribir a un usuario adulto o a un menor, pero no a ambos ni a ninguno",
      path: ["usuario_id"],
    }
  );

export const inscripcion_estado_schema = crear_esquema_estado([
  "confirmado",
  "cancelado",
  "lista_espera",
]);

export default inscripcion_schemas;
