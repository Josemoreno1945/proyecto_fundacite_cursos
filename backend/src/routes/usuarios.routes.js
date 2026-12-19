import { Router } from "express";
import {
  c_filtrar_nombre,
  c_filtrar_cedula,
  c_filtrar_correo,
  c_filtrar_rol,
  c_get_usuarios_en_sesion,
  c_get_usuarios_id,
  c_get_usuarios,
  c_get_usuarios_inactivos,
  c_get_usuarios_activos,
  c_get_correo,
  c_get_usuario_por_cedula,
  c_post_usuario,
  c_editar_usuario,
  c_cambiar_estado_usuario,
  login,
  registro,
  c_get_roles_disponibles,
  c_validar_paso_registro,
  olvido_contrasena,
  cambiar_contrasena,
} from "../controllers/usuarios.controllers.js";

import { verifyToken } from "../middlewares/auth.js";
import { isAdmin } from "../middlewares/is_admin.js";
import { evitar_duplicados } from "../middlewares/evitar_duplicados.js";
import {
  login_limiter,
  olvido_contrasena_limiter,
  validar_registro_limiter,
} from "../middlewares/rate_limit.js";

const router = Router();

//---------------------------------Filtros------------------------------------

router.get("/f_nombre", verifyToken, isAdmin, c_filtrar_nombre);
router.get("/f_cedula", verifyToken, isAdmin, c_filtrar_cedula);
router.get("/f_correo", verifyToken, isAdmin, c_filtrar_correo);
router.get("/f_rol", verifyToken, isAdmin, c_filtrar_rol);

//---------------------------------Consultas (GET)----------------------------

router.get("/usuarios", verifyToken, isAdmin, c_get_usuarios);
router.get("/usuarios_activos", verifyToken, isAdmin, c_get_usuarios_activos);
router.get("/usuarios_inactivos", verifyToken, isAdmin, c_get_usuarios_inactivos);
router.get("/usuarios_en_sesion", verifyToken, c_get_usuarios_en_sesion);
router.get("/usuarios_id/:id", verifyToken, isAdmin, c_get_usuarios_id);
router.get("/usuarios_ver/:id", verifyToken, isAdmin, c_get_usuarios_id);

router.get("/usuario_por_cedula/:cedula", verifyToken, isAdmin, c_get_usuario_por_cedula);
router.get("/usuario_por_correo/:correo", verifyToken, isAdmin, c_get_correo);

//---------------------------------Acciones (POST / PUT)----------------------

router.post("/post_usuario", verifyToken, isAdmin, evitar_duplicados(2), c_post_usuario);
router.put("/editar_usuario/:id", verifyToken, c_editar_usuario);
router.put("/cambiar_estado_usuario/:id", verifyToken, isAdmin, evitar_duplicados(2), c_cambiar_estado_usuario);

//---------------------------------Autenticación y Registro Público-----------

router.post("/login", login_limiter, evitar_duplicados(1), login);
router.post("/registro", evitar_duplicados(3), registro);
router.post("/validar_registro", validar_registro_limiter, c_validar_paso_registro);
router.get("/roles_usuarios", c_get_roles_disponibles);

//---------------------------------Recuperación de Contraseña-----------------

router.post("/olvido_contrasena", olvido_contrasena_limiter, evitar_duplicados(5), olvido_contrasena);
router.post("/cambiar_contrasena", evitar_duplicados(3), cambiar_contrasena);

export default router;
