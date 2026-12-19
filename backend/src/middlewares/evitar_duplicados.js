import crypto from "crypto";
import { errors, throwError } from "../utils/errors.js";

const peticiones_recientes = new Map();

setInterval(() => {
  const ahora = Date.now();
  for (const [clave, tiempo_expiracion] of peticiones_recientes.entries()) {
    if (ahora >= tiempo_expiracion) {
      peticiones_recientes.delete(clave);
    }
  }
}, 60000).unref();

const calcular_hash_cuerpo = (cuerpo) => {
  if (!cuerpo || typeof cuerpo !== "object" || Object.keys(cuerpo).length === 0) {
    return "sin_cuerpo";
  }
  return crypto
    .createHash("sha256")
    .update(JSON.stringify(cuerpo))
    .digest("hex");
};

export const evitar_duplicados = (ventana_segundos = 2) => {
  return (req, res, next) => {
    const identificador_emisor = req.usuarios?.id || req.ip || "desconocido";

    const metodo_peticion = req.method;
    const ruta_peticion = req.originalUrl || req.baseUrl + req.path;
    const hash_cuerpo = calcular_hash_cuerpo(req.body);

    const clave_peticion = `${identificador_emisor}:${metodo_peticion}:${ruta_peticion}:${hash_cuerpo}`;
    const ahora = Date.now();
    const tiempo_expiracion_existente = peticiones_recientes.get(clave_peticion);

    if (tiempo_expiracion_existente && ahora < tiempo_expiracion_existente) {
      try {
        throwError(errors.peticion_duplicada);
      } catch (error) {
        return next(error);
      }
    }

    const nuevo_tiempo_expiracion = ahora + ventana_segundos * 1000;
    peticiones_recientes.set(clave_peticion, nuevo_tiempo_expiracion);

    next();
  };
};