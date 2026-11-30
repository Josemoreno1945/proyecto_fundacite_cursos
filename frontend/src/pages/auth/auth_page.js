import { useState } from 'react'
import LoginForm from './login_form.js'
import RegisterForm from './register_form.js'
import './auth_page.css'

const AuthPage = () => {
  // ── Estado ──────────────────────────────────────────────────
  const [modo_activo, set_modo_activo] = useState('login') // 'login' | 'register'

  // ── Handlers ────────────────────────────────────────────────
  const ir_a_registro  = () => set_modo_activo('register')
  const ir_a_login     = () => set_modo_activo('login')

  // ── Maquetado ───────────────────────────────────────────────
  return (
    <div className="auth_page">

      {/* Fondo decorativo: red/nodos */}
      <div className="auth_page__fondo" aria-hidden="true">
        <svg className="auth_page__nodos" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice">
          <circle cx="120" cy="80"  r="4" fill="rgba(255,255,255,0.25)" />
          <circle cx="320" cy="160" r="3" fill="rgba(255,255,255,0.18)" />
          <circle cx="600" cy="90"  r="5" fill="rgba(255,255,255,0.22)" />
          <circle cx="700" cy="300" r="3" fill="rgba(255,255,255,0.15)" />
          <circle cx="480" cy="420" r="4" fill="rgba(255,255,255,0.20)" />
          <circle cx="80"  cy="380" r="3" fill="rgba(255,255,255,0.18)" />
          <circle cx="200" cy="520" r="4" fill="rgba(255,255,255,0.14)" />
          <circle cx="650" cy="510" r="3" fill="rgba(255,255,255,0.16)" />
          <line x1="120" y1="80"  x2="320" y2="160" stroke="rgba(255,255,255,0.10)" strokeWidth="1" />
          <line x1="320" y1="160" x2="600" y2="90"  stroke="rgba(255,255,255,0.10)" strokeWidth="1" />
          <line x1="600" y1="90"  x2="700" y2="300" stroke="rgba(255,255,255,0.10)" strokeWidth="1" />
          <line x1="700" y1="300" x2="480" y2="420" stroke="rgba(255,255,255,0.10)" strokeWidth="1" />
          <line x1="480" y1="420" x2="200" y2="520" stroke="rgba(255,255,255,0.10)" strokeWidth="1" />
          <line x1="80"  y1="380" x2="480" y2="420" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
          <line x1="80"  y1="380" x2="120" y2="80"  stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
          <line x1="200" y1="520" x2="650" y2="510" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
        </svg>
      </div>

      {/* Contenedor deslizante */}
      <div className={`auth_page__slider ${modo_activo === 'register' ? 'auth_page__slider--register' : ''}`}>

        {/* Panel Login */}
        <div className="auth_page__panel auth_page__panel--login">
          <div className="auth_page__panel_inner">
            <div className="auth_page__logo">
              <span className="auth_page__logo_icon" aria-hidden="true">⬡</span>
              <span className="auth_page__logo_texto">FUNDACITE</span>
            </div>
            <LoginForm on_ir_a_registro={ir_a_registro} />
          </div>
        </div>

        {/* Panel Register */}
        <div className="auth_page__panel auth_page__panel--register">
          <div className="auth_page__panel_inner">
            <div className="auth_page__logo">
              <span className="auth_page__logo_icon" aria-hidden="true">⬡</span>
              <span className="auth_page__logo_texto">FUNDACITE</span>
            </div>
            <RegisterForm on_ir_a_login={ir_a_login} />
          </div>
        </div>

      </div>
    </div>
  )
}

export default AuthPage
