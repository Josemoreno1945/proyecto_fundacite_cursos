import PropTypes from 'prop-types'

const RegisterForm = ({ on_ir_a_login }) => {
  // ── Estado ──────────────────────────────────────────────────
  // Sin lógica real aún; solo maquetado visual
  // Los campos alineados con tabla `usuarios` del BDD.sql:
  //   nombre_usuario, cedula, primer_nombre, primer_apellido,
  //   sexo (genero), nivel_instruccion, correo, telefono, contrasena

  // ── Maquetado ───────────────────────────────────────────────
  return (
    <form className="auth_form auth_form--register" onSubmit={(e) => e.preventDefault()} noValidate>
      <h2 className="auth_form__titulo">Crear cuenta</h2>
      <p className="auth_form__subtitulo">Regístrate para acceder a los talleres de FUNDACITE</p>

      <div className="auth_form__fila">
        <div className="auth_form__grupo">
          <label className="auth_form__label" htmlFor="reg_primer_nombre">Primer nombre</label>
          <input id="reg_primer_nombre" className="auth_form__input" type="text" placeholder="María" />
        </div>
        <div className="auth_form__grupo">
          <label className="auth_form__label" htmlFor="reg_primer_apellido">Primer apellido</label>
          <input id="reg_primer_apellido" className="auth_form__input" type="text" placeholder="González" />
        </div>
      </div>

      <div className="auth_form__fila">
        <div className="auth_form__grupo">
          <label className="auth_form__label" htmlFor="reg_cedula">Cédula</label>
          <input id="reg_cedula" className="auth_form__input" type="text" placeholder="V-12345678" />
        </div>
        <div className="auth_form__grupo">
          <label className="auth_form__label" htmlFor="reg_nombre_usuario">Usuario</label>
          <input id="reg_nombre_usuario" className="auth_form__input" type="text" placeholder="mgonzalez" autoComplete="username" />
        </div>
      </div>

      <div className="auth_form__fila">
        <div className="auth_form__grupo">
          <label className="auth_form__label" htmlFor="reg_correo">Correo electrónico</label>
          <input id="reg_correo" className="auth_form__input" type="email" placeholder="correo@ejemplo.com" autoComplete="email" />
        </div>
        <div className="auth_form__grupo">
          <label className="auth_form__label" htmlFor="reg_telefono">Teléfono</label>
          <input id="reg_telefono" className="auth_form__input" type="tel" placeholder="584121234567" />
        </div>
      </div>

      <div className="auth_form__fila">
        <div className="auth_form__grupo">
          <label className="auth_form__label" htmlFor="reg_sexo">Sexo</label>
          <select id="reg_sexo" className="auth_form__input auth_form__select">
            <option value="">— Seleccionar —</option>
            <option value="femenino">Femenino</option>
            <option value="masculino">Masculino</option>
            <option value="otro">Otro</option>
          </select>
        </div>
        <div className="auth_form__grupo">
          <label className="auth_form__label" htmlFor="reg_nivel_instruccion">Nivel de instrucción</label>
          <select id="reg_nivel_instruccion" className="auth_form__input auth_form__select">
            <option value="">— Seleccionar —</option>
            <option value="primaria">Primaria</option>
            <option value="bachiller">Bachiller</option>
            <option value="tsu">TSU</option>
            <option value="universitario">Universitario</option>
            <option value="postgrado">Postgrado</option>
            <option value="otro">Otro</option>
          </select>
        </div>
      </div>

      <div className="auth_form__grupo">
        <label className="auth_form__label" htmlFor="reg_contrasena">Contraseña</label>
        <input id="reg_contrasena" className="auth_form__input" type="password" placeholder="••••••••" autoComplete="new-password" />
      </div>

      <button type="submit" className="auth_form__btn auth_form__btn--primario">
        Crear cuenta
      </button>

      <p className="auth_form__pie">
        ¿Ya tienes cuenta?{' '}
        <button type="button" className="auth_form__enlace" onClick={on_ir_a_login}>
          Inicia sesión
        </button>
      </p>
    </form>
  )
}

RegisterForm.propTypes = {
  on_ir_a_login: PropTypes.func.isRequired,
}

export default RegisterForm
