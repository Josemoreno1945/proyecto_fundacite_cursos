import { z } from "zod";

const uuidRegex = /^[0-9a-zA-Z]{8}-[0-9a-zA-Z]{4}-[0-9a-zA-Z]{4}-[0-9a-zA-Z]{4}-[0-9a-zA-Z]{12}$/;

const asistencia_schemas = z.object({
  inscripcion_id: z
    .string()
    .regex(uuidRegex, "El ID de la inscripción debe ser un UUID válido"),

  clase_id: z
    .string()
    .regex(uuidRegex, "El ID de la clase debe ser un UUID válido"),

  asistio: z
    .enum(["asistio", "no_asistio"]),
});

export const asistencia_put_schemas = asistencia_schemas.partial();
export default asistencia_schemas;
