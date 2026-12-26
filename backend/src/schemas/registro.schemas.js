import { base_usuario_schemas } from "./usuarios.schemas.js";
import { errors } from "../utils/errors.js";

const registro_schemas = base_usuario_schemas
  .omit({ estado: true })
  .strict()
  .refine((data) => data.correo || data.telefono, {
    message: errors.contacto_registro_requerido.message,
    path: ["correo"],
  });

export default registro_schemas;
