import { Router } from "express";
import {
  c_filtrar_nombre_curso_taller,
  c_filtrar_area_curso_taller,
  c_filtrar_dirigido_a,
  c_get_cursos_talleres,
  c_get_cursos_talleres_por_estado,
  c_get_curso_taller_id,
  c_post_curso_taller,
  c_editar_curso_taller,
  c_cambiar_estado_curso_taller,
} from "../controllers/cursos_talleres.controllers.js";

import { verifyToken } from "../middlewares/auth.js";
import { isAdmin } from "../middlewares/is_admin.js";
import { evitar_duplicados } from "../middlewares/evitar_duplicados.js";

const router = Router();

//---------------------------------Filtros y Búsqueda------------------------------------

router.get("/f_nombre_curso_taller", verifyToken, c_filtrar_nombre_curso_taller);
router.get("/f_area_curso_taller", verifyToken, c_filtrar_area_curso_taller);
router.get("/f_dirigido_a", verifyToken, c_filtrar_dirigido_a);

//---------------------------------Consultas (GET)---------------------------------------

router.get("/cursos_talleres", verifyToken, c_get_cursos_talleres);
router.get("/cursos_talleres_por_estado/:estado", verifyToken, c_get_cursos_talleres_por_estado);
router.get("/curso_taller_id/:id", verifyToken, c_get_curso_taller_id);

//---------------------------------Acciones (POST / PUT)---------------------------------

router.post("/post_curso_taller", verifyToken, isAdmin, evitar_duplicados(2), c_post_curso_taller);
router.put("/editar_curso_taller/:id", verifyToken, isAdmin, c_editar_curso_taller);
router.put("/cambiar_estado_curso_taller/:id", verifyToken, isAdmin, evitar_duplicados(2), c_cambiar_estado_curso_taller);

export default router;
