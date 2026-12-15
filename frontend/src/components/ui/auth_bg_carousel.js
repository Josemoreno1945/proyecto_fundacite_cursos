import PropTypes from 'prop-types'
import { CCard, CContainer, CImage } from '@coreui/react'
import aula_clases from '../../assets/img/auth/carrusel/aula_clases.jpg'
import laboratorio_robotica from '../../assets/img/auth/carrusel/laboratorio_robotica.jpg'
import sala_computacion from '../../assets/img/auth/carrusel/sala_computacion.jpg'
import edificio_institucion from '../../assets/img/auth/carrusel/edificio_institucion.jpg'
import trabajo_equipo from '../../assets/img/auth/carrusel/trabajo_equipo.jpg'
import laboratorio_ciencia from '../../assets/img/auth/carrusel/laboratorio_ciencia.jpg'
import curso_taller_programacion from '../../assets/img/auth/carrusel/curso_taller_programacion.jpg'
import campus_tecnologico from '../../assets/img/auth/carrusel/campus_tecnologico.jpg'
import '../css/auth_bg_carousel.css'

const FILAS_CARRUSEL = [
  {
    id: 'fila_superior',
    direccion: 'izquierda',
    duracion: '54s',
    imagenes: [
      { id: 'aula_1', src: aula_clases },
      { id: 'lab_ciencia_1', src: laboratorio_ciencia },
      { id: 'lab_robotica_1', src: laboratorio_robotica },
      { id: 'edificio_1', src: edificio_institucion },
      { id: 'equipo_1', src: trabajo_equipo },
      { id: 'curso_taller_1', src: curso_taller_programacion },
    ],
  },
  {
    id: 'fila_media',
    direccion: 'derecha',
    duracion: '62s',
    imagenes: [
      { id: 'sala_comp_2', src: sala_computacion },
      { id: 'campus_2', src: campus_tecnologico },
      { id: 'curso_taller_2', src: curso_taller_programacion },
      { id: 'equipo_2', src: trabajo_equipo },
      { id: 'aula_2', src: aula_clases },
      { id: 'lab_robotica_2', src: laboratorio_robotica },
    ],
  },
  {
    id: 'fila_inferior',
    direccion: 'izquierda',
    duracion: '58s',
    imagenes: [
      { id: 'curso_taller_3', src: curso_taller_programacion },
      { id: 'campus_3', src: campus_tecnologico },
      { id: 'lab_ciencia_3', src: laboratorio_ciencia },
      { id: 'edificio_3', src: edificio_institucion },
      { id: 'sala_comp_3', src: sala_computacion },
      { id: 'equipo_3', src: trabajo_equipo },
    ],
  },
]

const Auth_bg_carousel = ({ className = '' }) => {
  return (
    <CContainer
      fluid
      className={`auth_bg_carousel p-0 ${className}`.trim()}
      aria-hidden="true"
    >
      <section className="auth_bg_carousel_filas">
        {FILAS_CARRUSEL.map((fila) => (
          <article key={fila.id} className="auth_bg_carousel_fila">
            <ul
              className={`auth_bg_carousel_pista auth_bg_carousel_pista--${fila.direccion}`}
              style={{ '--carrusel-duracion': fila.duracion }}
            >
              {[0, 1].map((copia) =>
                fila.imagenes.map((imagen) => (
                  <li key={`${fila.id}_${copia}_${imagen.id}`} className="auth_bg_carousel_item">
                    <CCard className="auth_bg_carousel_tarjeta border-0">
                      <CImage
                        src={imagen.src}
                        alt=""
                        loading="eager"
                        decoding="async"
                        className="auth_bg_carousel_img"
                      />
                    </CCard>
                  </li>
                )),
              )}
            </ul>
          </article>
        ))}
      </section>

      <span className="auth_bg_carousel_velo" />
    </CContainer>
  )
}

Auth_bg_carousel.propTypes = {
  className: PropTypes.string,
}

export default Auth_bg_carousel
