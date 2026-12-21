import { z } from "zod";
import { contrasena_schemas } from "../schemas/contrasena.schemas.js";
import { crear_esquema_estado } from "../utils/errors.js";

const normalizar_opcional = (val) => {
  if (typeof val !== "string") return val;
  const limpio = val.trim();
  return limpio === "" ? null : limpio;
};

const normalizar_correo_opcional = (val) => {
  const limpio = normalizar_opcional(val);
  return typeof limpio === "string" ? limpio.toLowerCase() : limpio;
};

const TLDS_VALIDOS = new Set([
  "com", "net", "org", "edu", "gov", "gob", "mil", "int",
  "info", "biz", "io", "me", "dev", "app", "tech", "online",
  "site", "store", "pro", "tv", "ai", "cloud", "digital", "email", "live", "name",
  "ve", "es", "co", "mx", "ar", "cl", "pe", "ec", "bo", "py", "uy", "br",
  "cr", "pa", "do", "cu", "gt", "hn", "sv", "ni", "pr",
  "us", "ca", "uk", "eu", "de", "fr", "it", "pt", "nl", "ch", "be", "at",
  "se", "no", "dk", "fi", "ie", "pl", "au", "nz", "jp", "kr", "cn", "in",
]);

const DOMINIOS_PROVEEDORES_COMUNES = {
  gmail: new Set(["gmail.com"]),
  googlemail: new Set(["googlemail.com"]),
  icloud: new Set(["icloud.com"]),
  protonmail: new Set(["protonmail.com", "protonmail.ch"]),
  cantv: new Set(["cantv.net"]),
  hotmail: new Set([
    "hotmail.com", "hotmail.es", "hotmail.co.uk", "hotmail.fr", "hotmail.de",
    "hotmail.it", "hotmail.com.ve", "hotmail.com.ar", "hotmail.com.mx",
  ]),
  outlook: new Set([
    "outlook.com", "outlook.es", "outlook.com.ve", "outlook.com.ar",
    "outlook.com.mx", "outlook.co.uk", "outlook.fr", "outlook.de",
  ]),
  yahoo: new Set([
    "yahoo.com", "yahoo.es", "yahoo.com.ve", "yahoo.com.ar",
    "yahoo.com.mx", "yahoo.co.uk", "yahoo.fr", "yahoo.de",
  ]),
  zoho: new Set(["zoho.com", "zoho.eu"]),
};

const es_dominio_correo_valido = (correo) => {
  if (!correo) return true;
  const partes = correo.toLowerCase().split("@");
  if (partes.length !== 2) return false;

  const dominio = partes[1];
  const etiquetas = dominio.split(".");
  if (etiquetas.length < 2) return false;

  if (etiquetas.some((etiqueta) => !/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(etiqueta))) {
    return false;
  }

  const tld = etiquetas[etiquetas.length - 1];
  if (!TLDS_VALIDOS.has(tld)) {
    return false;
  }

  const proveedor = etiquetas[0];
  if (Object.hasOwn(DOMINIOS_PROVEEDORES_COMUNES, proveedor)) {
    return DOMINIOS_PROVEEDORES_COMUNES[proveedor].has(dominio);
  }

  return true;
};

const MENSAJE_DOMINIO_CORREO =
  "El dominio del correo electrónico no es válido (ej: gmail.com, hotmail.com, fundacite.gob.ve)";

const esquema_uuid = z.string().uuid();

export const base_usuario_schemas = z.object({
  rol_id: z
    .string({ error: "Debes seleccionar un tipo de usuario" })
    .trim()
    .min(1, "Debes seleccionar un tipo de usuario")
    .refine((val) => !val || esquema_uuid.safeParse(val).success, {
      message: "El tipo de usuario seleccionado no es válido",
    }),

  profesion_id: z.preprocess(
    normalizar_opcional,
    z.string().uuid("La profesión seleccionada no es válida").nullable().optional()
  ),

  institucion_id: z.preprocess(
    normalizar_opcional,
    z.string().uuid("La institución seleccionada no es válida").nullable().optional()
  ),

  primer_nombre: z
    .string({ error: "El primer nombre es requerido" })
    .trim()
    .min(2, "El primer nombre debe tener al menos 2 caracteres")
    .max(100, "El primer nombre no debe exceder los 100 caracteres")
    .regex(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s'-]+$/, "El primer nombre solo debe contener letras"),

  primer_apellido: z
    .string({ error: "El primer apellido es requerido" })
    .trim()
    .min(2, "El primer apellido debe tener al menos 2 caracteres")
    .max(100, "El primer apellido no debe superar los 100 caracteres")
    .regex(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s'-]+$/, "El primer apellido solo debe contener letras"),

  cedula: z
    .string({ error: "La cédula es requerida" })
    .trim()
    .min(6, "La cédula debe tener al menos 6 dígitos")
    .max(15, "La cédula no debe exceder los 15 caracteres")
    .regex(/^[0-9]+$/, "La cédula debe contener solo números"),

  sexo: z.enum(["femenino", "masculino", "otro"], {
    error: "Debes seleccionar el sexo",
  }),

  nivel_instruccion: z.enum(["primaria", "bachiller", "tsu", "universitario", "postgrado", "otro"], {
    error: "Debes seleccionar el nivel de instrucción",
  }),

  estado: z
    .enum(["activo", "inactivo"], {
      error: "El estado debe ser activo o inactivo",
    })
    .default("activo"),

  correo: z.preprocess(
    normalizar_correo_opcional,
    z
      .string()
      .email("Debe ser un correo electrónico válido")
      .max(150, "El correo no debe exceder los 150 caracteres")
      .refine(es_dominio_correo_valido, { message: MENSAJE_DOMINIO_CORREO })
      .nullable()
      .optional()
  ),

  telefono: z.preprocess(
    normalizar_opcional,
    z
      .string()
      .regex(
        /^[0-9]{10,15}$/,
        "El teléfono debe contener solo números (entre 10 y 15 dígitos, ej: 584121234567)"
      )
      .nullable()
      .optional()
  ),
}).merge(contrasena_schemas);

const usuario_schemas = base_usuario_schemas
  .strict()
  .refine((data) => data.correo || data.telefono, {
    message: "Debe proporcionar al menos un correo electrónico o un número de teléfono.",
    path: ["correo"],
  });

export const usuario_put_schemas = base_usuario_schemas
  .pick({ correo: true, telefono: true, institucion_id: true })
  .partial()
  .strict();

export const usuario_estado_schema = crear_esquema_estado(["activo", "inactivo"]);

export const olvido_contrasena_schema = z
  .object({
    correo: z
      .string({ error: "El correo electrónico es requerido" })
      .trim()
      .toLowerCase()
      .email("Debe ser un correo electrónico válido")
      .max(150, "El correo no debe exceder los 150 caracteres")
      .refine(es_dominio_correo_valido, { message: MENSAJE_DOMINIO_CORREO }),
  })
  .strict();

export const cambiar_contrasena_schema = z
  .object({
    token: z
      .string({ error: "El token es requerido" })
      .trim()
      .min(1, "El token es requerido"),
    contrasena: contrasena_schemas.shape.contrasena,
  })
  .strict();

export default usuario_schemas;
