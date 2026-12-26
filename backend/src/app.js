
import express from 'express';
import 'dotenv/config';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { ZodError, z } from 'zod';
import usuarios_routes from './routes/usuarios.routes.js'
import roles_routes from './routes/roles.routes.js'
import profesiones_routes from './routes/profesiones.routes.js'
import estados_routes from './routes/estados.routes.js'
import municipios_routes from './routes/municipios.routes.js'
import parroquias_routes from './routes/parroquias.routes.js'
import instituciones_routes from './routes/instituciones.routes.js'
import cursos_talleres_routes from './routes/cursos_talleres.routes.js'
import menores_routes from './routes/menores.routes.js'
import clases_routes from './routes/clases.routes.js'
import inscripciones_routes from './routes/inscripciones.routes.js'
import permisos_routes from './routes/permisos.routes.js'
import asistencias_routes from './routes/asistencias.routes.js'
import auditoria_routes from './routes/auditoria.routes.js'
import certificados_routes from './routes/certificados.routes.js'
import notificaciones_routes from './routes/notificaciones.routes.js'
import { errors } from './utils/errors.js'
import { success_messages } from './utils/success.js'

if (z.locales?.es) {
    z.config(z.locales.es());
}

if (!process.env.JWT_SECRET) {
    console.warn('ADVERTENCIA: JWT_SECRET no está definido en las variables de entorno.');
}

const app = express();

app.use(helmet());
app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true
}));
app.use(express.json());
app.use(cookieParser());



app.get('/api/health', (req, res) => {
    res.status(success_messages.api_funcionando.status).json({
        success: true,
        message: success_messages.api_funcionando.message
    });
});

app.use('/api',usuarios_routes);
app.use('/api',roles_routes);
app.use('/api',profesiones_routes);
app.use('/api',estados_routes);
app.use('/api',municipios_routes);
app.use('/api',parroquias_routes);
app.use('/api',instituciones_routes);
app.use('/api',cursos_talleres_routes);
app.use('/api',menores_routes);
app.use('/api',clases_routes);
app.use('/api',inscripciones_routes);
app.use('/api',permisos_routes);
app.use('/api',asistencias_routes);
app.use('/api',auditoria_routes);
app.use('/api',certificados_routes);
app.use('/api',notificaciones_routes);



// errores de postgres
const PG_ERRORS = {
    '23505': errors.registro_duplicado,
    '23503': errors.violacion_de_llave_foranea,
    '23502': errors.violacion_de_no_nulo,
    '23514': errors.datos_invalidos,
    '22P02': errors.identificador_invalido,
    '22008': errors.datos_invalidos,
    '22007': errors.datos_invalidos,
    '22001': errors.datos_invalidos,
    '42601': errors.error_de_sintaxis_sql,
    '08006': errors.error_de_conexion_bdd,
    '08001': errors.error_de_conexion_bdd,
};

const PG_UNIQUE_CONSTRAINTS = {
    usuarios_cedula_key: errors.usuario_cedula_duplicada,
    usuarios_correo_key: errors.usuario_correo_duplicado,
    uq_usuarios_correo_lower: errors.usuario_correo_duplicado,
    usuarios_telefono_key: errors.usuario_telefono_duplicado,
    uq_menores_cedula: errors.menor_cedula_duplicada,
    roles_nombre_key: errors.rol_duplicado,
    permisos_nombre_key: errors.permiso_duplicado,
    rol_permiso_unico: errors.permiso_ya_asignado,
    profesiones_nombre_key: errors.profesion_duplicada,
    uq_estados_nombre_lower: errors.estado_duplicado,
    uq_municipios_estado_nombre_lower: errors.municipio_duplicado,
    uq_parroquias_municipio_nombre_lower: errors.parroquia_duplicada,
    uq_instituciones_nombre_lower: errors.institucion_duplicada,
    uq_clase_numero: errors.clase_numero_duplicado,
    uq_clase_facilitador: errors.facilitador_ya_asignado_a_clase,
    uq_inscripcion_adulto: errors.inscripcion_duplicada,
    uq_inscripcion_menor: errors.inscripcion_duplicada,
    uq_asistencia_por_clase: errors.asistencia_duplicada,
    certificados_inscripcion_id_key: errors.certificado_duplicado,
    certificados_codigo_verificacion_key: errors.certificado_codigo_duplicado,
};

app.use((req, res) => {
    return res.status(errors.ruta_no_encontrada.status).json({
        error: errors.ruta_no_encontrada.message,
    });
});

app.use((err, req, res, next) => {
    if (err instanceof ZodError) {
        return res.status(errors.datos_invalidos.status).json({
            error: err.issues[0]?.message || errors.datos_invalidos.message,
            errors: err.issues,
        });
    }

    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        return res.status(errors.json_invalido.status).json({
            error: errors.json_invalido.message,
        });
    }

    if (err.code && PG_ERRORS[err.code]) {
        const error_def =
            err.code === '23505' && err.constraint && PG_UNIQUE_CONSTRAINTS[err.constraint]
                ? PG_UNIQUE_CONSTRAINTS[err.constraint]
                : PG_ERRORS[err.code];
        return res.status(error_def.status).json({
            error: error_def.message,
        });
    }

    const status = err.status || errors.error_interno_servidor.status;
    const mensaje = err.status ? err.message : errors.error_interno_servidor.message;

    if (!err.status) {
        console.error('Error no controlado del servidor:', err);
    }

    return res.status(status).json({
        error: mensaje,
    });
});

export default app;
