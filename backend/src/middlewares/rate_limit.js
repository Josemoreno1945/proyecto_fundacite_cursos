import rateLimit from "express-rate-limit";
import { errors } from "../utils/errors.js";

/**
 * Limitador para evitar ataques de fuerza bruta en el inicio de sesión.
 * Permite hasta 5 intentos cada 15 minutos por dirección IP.
 */
export const login_limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  limit: 5, // Máximo 5 intentos por IP
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === "test",
  handler: (req, res) => {
    return res.status(errors.demasiados_intentos_login.status).json({
      error: errors.demasiados_intentos_login.message,
    });
  },
});

/**
 * Limitador para la recuperación de contraseña.
 * Evita saturar el servicio de correo (SMTP) o enviar spam de enlaces de reseteo.
 * Permite hasta 3 solicitudes por hora por dirección IP.
 */
export const olvido_contrasena_limiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hora
  limit: 3, // Máximo 3 solicitudes por IP
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === "test",
  handler: (req, res) => {
    return res.status(errors.demasiados_intentos_recuperacion.status).json({
      error: errors.demasiados_intentos_recuperacion.message,
    });
  },
});
