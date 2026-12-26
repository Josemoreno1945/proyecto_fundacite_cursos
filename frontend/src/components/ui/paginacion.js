import { useMemo } from 'react'
import PropTypes from 'prop-types'
import { CContainer, CFormLabel, CFormSelect, CPagination, CPaginationItem } from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilChevronLeft, cilChevronRight } from '@coreui/icons'
import '../css/paginacion.css'

const construir_rango_paginas = (pagina_actual, total_paginas, hermanos = 1) => {
  if (total_paginas <= 1) return [1]

  const total_visibles = hermanos * 2 + 5
  if (total_paginas <= total_visibles) {
    return Array.from({ length: total_paginas }, (_, i) => i + 1)
  }

  const inicio_ventana = Math.max(2, pagina_actual - hermanos)
  const fin_ventana = Math.min(total_paginas - 1, pagina_actual + hermanos)
  const mostrar_izq = inicio_ventana > 2
  const mostrar_der = fin_ventana < total_paginas - 1

  const paginas = [1]

  if (mostrar_izq) {
    paginas.push('elipsis_izq')
  } else {
    for (let p = 2; p < inicio_ventana; p += 1) paginas.push(p)
  }

  for (let p = inicio_ventana; p <= fin_ventana; p += 1) {
    paginas.push(p)
  }

  if (mostrar_der) {
    paginas.push('elipsis_der')
  } else {
    for (let p = fin_ventana + 1; p < total_paginas; p += 1) paginas.push(p)
  }

  paginas.push(total_paginas)
  return paginas
}

const Paginacion = ({
  pagina_actual,
  total_registros,
  total_paginas,
  por_pagina = 10,
  opciones_por_pagina,
  on_cambiar_pagina,
  on_cambiar_por_pagina,
  mostrar_resumen = true,
  mostrar_siempre = false,
  etiqueta_registros = 'registros',
  deshabilitado = false,
  className = '',
}) => {
  const por_pagina_seguro = Math.max(1, Number(por_pagina) || 10)
  const total_registros_seguro =
    typeof total_registros === 'number' && total_registros >= 0 ? total_registros : null

  const total_paginas_efectivo = useMemo(() => {
    if (typeof total_paginas === 'number' && total_paginas >= 1) {
      return Math.floor(total_paginas)
    }
    if (total_registros_seguro !== null) {
      return Math.max(1, Math.ceil(total_registros_seguro / por_pagina_seguro))
    }
    return 1
  }, [total_paginas, total_registros_seguro, por_pagina_seguro])

  const pagina_segura = Math.min(Math.max(1, Number(pagina_actual) || 1), total_paginas_efectivo)

  const paginas = useMemo(
    () => construir_rango_paginas(pagina_segura, total_paginas_efectivo),
    [pagina_segura, total_paginas_efectivo],
  )

  const ir_a_pagina = (nueva_pagina, evento) => {
    if (evento && evento.preventDefault) {
      evento.preventDefault()
    }
    if (deshabilitado) return
    if (nueva_pagina < 1 || nueva_pagina > total_paginas_efectivo) return
    if (nueva_pagina === pagina_segura) return
    on_cambiar_pagina(nueva_pagina)
  }

  const manejar_tecla_pagina = (nueva_pagina) => (evento) => {
    if (evento.key === 'Enter' || evento.key === ' ') {
      ir_a_pagina(nueva_pagina, evento)
    }
  }

  const manejar_cambio_por_pagina = (e) => {
    const nuevo_valor = Number(e.target.value)
    if (!Number.isFinite(nuevo_valor) || nuevo_valor < 1) return
    on_cambiar_por_pagina?.(nuevo_valor)
  }

  const rango_desde =
    total_registros_seguro === 0 ? 0 : (pagina_segura - 1) * por_pagina_seguro + 1
  const rango_hasta =
    total_registros_seguro !== null
      ? Math.min(pagina_segura * por_pagina_seguro, total_registros_seguro)
      : null

  const mostrar_selector =
    Array.isArray(opciones_por_pagina) &&
    opciones_por_pagina.length > 0 &&
    typeof on_cambiar_por_pagina === 'function'

  if (total_registros_seguro === 0 && !mostrar_resumen && !mostrar_selector) {
    return null
  }

  return (
    <CContainer fluid className={`ui_paginacion p-0 ${className}`.trim()}>
      {(mostrar_resumen || mostrar_selector) && (
        <CContainer fluid className="ui_paginacion_info p-0 m-0 w-auto">
          {mostrar_resumen && (
            <p className="ui_paginacion_resumen">
              {total_registros_seguro !== null ? (
                total_registros_seguro === 0 ? (
                  <>Sin {etiqueta_registros} para mostrar</>
                ) : (
                  <>
                    Mostrando <strong>{rango_desde}–{rango_hasta}</strong> de{' '}
                    <strong>{total_registros_seguro}</strong> {etiqueta_registros}
                  </>
                )
              ) : (
                <>
                  Página <strong>{pagina_segura}</strong> de <strong>{total_paginas_efectivo}</strong>
                </>
              )}
            </p>
          )}

          {mostrar_selector && (
            <CFormLabel className="ui_paginacion_selector_wrap">
              <span className="ui_paginacion_selector_label">Por página</span>
              <CFormSelect
                size="sm"
                className="ui_paginacion_selector"
                value={por_pagina_seguro}
                onChange={manejar_cambio_por_pagina}
                disabled={deshabilitado}
                aria-label="Cantidad de registros por página"
              >
                {opciones_por_pagina.map((cantidad) => (
                  <option key={cantidad} value={cantidad}>
                    {cantidad}
                  </option>
                ))}
              </CFormSelect>
            </CFormLabel>
          )}
        </CContainer>
      )}

      {(mostrar_siempre || total_paginas_efectivo > 1) && (
        <CPagination
          className="ui_paginacion_lista m-0"
          aria-label="Navegación de páginas"
        >
          <CPaginationItem
            className="ui_paginacion_item"
            disabled={deshabilitado || pagina_segura <= 1}
            role="button"
            tabIndex={deshabilitado || pagina_segura <= 1 ? -1 : 0}
            onClick={(e) => ir_a_pagina(pagina_segura - 1, e)}
            onKeyDown={manejar_tecla_pagina(pagina_segura - 1)}
            aria-label="Página anterior"
          >
            <CIcon icon={cilChevronLeft} size="sm" aria-hidden="true" />
          </CPaginationItem>

          {paginas.map((item) => {
            if (typeof item === 'string') {
              return (
                <CPaginationItem
                  key={item}
                  className="ui_paginacion_item ui_paginacion_elipsis"
                  disabled
                  aria-hidden="true"
                >
                  …
                </CPaginationItem>
              )
            }

            const es_actual = item === pagina_segura
            return (
              <CPaginationItem
                key={item}
                className={`ui_paginacion_item ${es_actual ? 'ui_paginacion_item--activa' : ''}`}
                active={es_actual}
                disabled={deshabilitado}
                role={es_actual ? undefined : 'button'}
                tabIndex={deshabilitado || es_actual ? -1 : 0}
                onClick={es_actual ? undefined : (e) => ir_a_pagina(item, e)}
                onKeyDown={es_actual ? undefined : manejar_tecla_pagina(item)}
                aria-label={`Ir a la página ${item}`}
                aria-current={es_actual ? 'page' : undefined}
              >
                {item}
              </CPaginationItem>
            )
          })}

          <CPaginationItem
            className="ui_paginacion_item"
            disabled={deshabilitado || pagina_segura >= total_paginas_efectivo}
            role="button"
            tabIndex={deshabilitado || pagina_segura >= total_paginas_efectivo ? -1 : 0}
            onClick={(e) => ir_a_pagina(pagina_segura + 1, e)}
            onKeyDown={manejar_tecla_pagina(pagina_segura + 1)}
            aria-label="Página siguiente"
          >
            <CIcon icon={cilChevronRight} size="sm" aria-hidden="true" />
          </CPaginationItem>
        </CPagination>
      )}
    </CContainer>
  )
}

Paginacion.propTypes = {
  pagina_actual: PropTypes.number.isRequired,
  total_registros: PropTypes.number,
  total_paginas: PropTypes.number,
  por_pagina: PropTypes.number,
  opciones_por_pagina: PropTypes.arrayOf(PropTypes.number),
  on_cambiar_pagina: PropTypes.func.isRequired,
  on_cambiar_por_pagina: PropTypes.func,
  mostrar_resumen: PropTypes.bool,
  mostrar_siempre: PropTypes.bool,
  etiqueta_registros: PropTypes.string,
  deshabilitado: PropTypes.bool,
  className: PropTypes.string,
}

export default Paginacion
