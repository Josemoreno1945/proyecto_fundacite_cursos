import rateLimit from "express-rate-limit";
import { errors } from "../utils/errors.js";

export const login_limiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === "test",
  handler: (req, res) => {
    return res.status(errors.demasiados_intentos_login.status).json({
      error: errors.demasiados_intentos_login.message,
    });
  },
});

export const olvido_contrasena_limiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 3,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === "test",
  handler: (req, res) => {
    return res.status(errors.demasiados_intentos_recuperacion.status).json({
      error: errors.demasiados_intentos_recuperacion.message,
    });
  },
});

export const validar_registro_limiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === "test",
  handler: (req, res) => {
    return res.status(errors.demasiados_intentos_validacion.status).json({
      error: errors.demasiados_intentos_validacion.message,
    });
  },
});
