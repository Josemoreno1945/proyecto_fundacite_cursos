import { Router } from "express";
import {
  c_filtrar_nombre_permiso,
  c_get_permisos,
  c_get_permiso_id,
  c_post_permiso,
} from "../controllers/permisos.controllers.js";

import { verifyToken } from "../middlewares/auth.js";
import { isAdmin } from "../middlewares/is_admin.js";
import { evitar_duplicados } from "../middlewares/evitar_duplicados.js";

const router = Router();

//---------------------------------Filtros------------------------------------

router.get("/f_nombre_permiso", verifyToken, isAdmin, c_filtrar_nombre_permiso);

//---------------------------------GET----------------------------------------

router.get("/permisos", verifyToken, isAdmin, c_get_permisos);
router.get("/permiso_id/:id", verifyToken, isAdmin, c_get_permiso_id);


//---------------------------------POST---------------------------------------

router.post("/post_permiso", verifyToken, isAdmin, evitar_duplicados(2), c_post_permiso);

export default router;

