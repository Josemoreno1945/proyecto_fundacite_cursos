import PropTypes from 'prop-types'

const LoginForm = ({ on_ir_a_registro }) => {
  // ── Estado ──────────────────────────────────────────────────
  // Sin lógica real aún; solo estados locales de los campos
  // (se conectarán al backend en la siguiente fase)

  // ── Maquetado ───────────────────────────────────────────────
  return (
    <form className="auth_form" onSubmit={(e) => e.preventDefault()} noValidate>
      <h2 className="auth_form__titulo">Iniciar sesión</h2>
      <p className="auth_form__subtitulo">Accede a la plataforma de cursos y talleres</p>

      <div className="auth_form__grupo">
        <label className="auth_form__label" htmlFor="login_usuario">
          Usuario o cédula
        </label>
        <input
          id="login_usuario"
          className="auth_form__input"
          type="text"
          placeholder="Ej: jperez o V-12345678"
          autoComplete="username"
        />
      </div>

      <div className="auth_form__grupo">
        <label className="auth_form__label" htmlFor="login_contrasena">
          Contraseña
        </label>
        <input
          id="login_contrasena"
          className="auth_form__input"
          type="password"
          placeholder="••••••••"
          autoComplete="current-password"
        />
      </div>

      <button type="submit" className="auth_form__btn auth_form__btn--primario">
        Entrar
      </button>

      <p className="auth_form__pie">
        ¿No tienes cuenta?{' '}
        <button
          type="button"
          className="auth_form__enlace"
          onClick={on_ir_a_registro}
        >
          Regístrate aquí
        </button>
      </p>
    </form>
  )
}

LoginForm.propTypes = {
  on_ir_a_registro: PropTypes.func.isRequired,
}

export default LoginForm
