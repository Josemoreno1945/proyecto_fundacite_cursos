import { errors } from "../utils/errors.js";

export const isAdmin = (req, res, next) => {
  if (
    req.usuarios &&
    (req.usuarios.rol === "superadmin" || req.usuarios.rol === "administrador")
  ) {
    return next();
  }
  return res
    .status(errors.no_autorizado.status)
    .json({ error: errors.no_autorizado.message });
};