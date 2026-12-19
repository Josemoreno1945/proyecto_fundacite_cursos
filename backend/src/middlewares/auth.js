import jwt from "jsonwebtoken";
import { errors } from "../utils/errors.js";
import { get_sesion_usuario_id } from "../models/usuarios.models.js";

export const verifyToken = async (req, res, next) => {
  const auth_header = req.headers.authorization;
  const token = auth_header?.startsWith("Bearer ") ? auth_header.slice(7).trim() : null;
  if (!token) {
    return res
      .status(errors.sin_token.status)
      .json({ error: errors.sin_token.message });
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res
      .status(errors.token_invalido.status)
      .json({ error: errors.token_invalido.message });
  }

  if (!decoded?.id || typeof decoded.id !== "string") {
    return res
      .status(errors.token_invalido.status)
      .json({ error: errors.token_invalido.message });
  }

  try {
    const usuario = await get_sesion_usuario_id(decoded.id);
    if (!usuario) {
      return res
        .status(errors.token_invalido.status)
        .json({ error: errors.token_invalido.message });
    }

    if (usuario.estado !== "activo") {
      return res
        .status(errors.cuenta_inactiva.status)
        .json({ error: errors.cuenta_inactiva.message });
    }

    req.usuarios = {
      id: usuario.id,
      cedula: usuario.cedula,
      rol: usuario.rol,
    };
    return next();
  } catch (err) {
    if (err.code === "22P02") {
      return res
        .status(errors.token_invalido.status)
        .json({ error: errors.token_invalido.message });
    }
    return next(err);
  }
};
