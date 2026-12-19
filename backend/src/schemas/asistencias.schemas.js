import { z } from "zod";

const base_asistencia_schemas = z.object({
  inscripcion_id: z
    .string({ error: "El ID de la inscripción es requerido" })
    .trim()
    .uuid("El ID de la inscripción debe ser un UUID válido"),

  clase_id: z
    .string({ error: "El ID de la clase es requerido" })
    .trim()
    .uuid("El ID de la clase debe ser un UUID válido"),

  asistio: z.enum(["asistio", "no_asistio"], {
    error: "El valor de asistencia debe ser asistio o no_asistio",
  }),
});

const asistencia_schemas = base_asistencia_schemas.strict();

export const asistencia_put_schemas = base_asistencia_schemas
  .pick({ asistio: true })
  .strict();

export default asistencia_schemas;
