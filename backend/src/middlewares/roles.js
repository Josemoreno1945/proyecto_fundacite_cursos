import { errors } from "../utils/errors.js";

export const permitir_roles = (...roles_permitidos) => {
  return (req, res, next) => {
    if (!req.usuarios) {
      return res
        .status(errors.sin_token.status)
        .json({ error: errors.sin_token.message });
    }

    if (!roles_permitidos.includes(req.usuarios.rol)) {
      return res
        .status(errors.acceso_denegado.status)
        .json({ error: errors.acceso_denegado.message });
    }

    next();
  };
};
