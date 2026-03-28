<!-- src/views/ResetPasswordView.vue -->
<template>
  <div class="reset-page">
    <!-- Fondo decorativo -->
    <div class="bg-grid" aria-hidden="true"></div>
    <div class="bg-glow" aria-hidden="true"></div>

    <div class="reset-card">
      <!-- Mostrar loading mientras verificamos el token -->
      <div v-if="verifying" class="loading-state">
        <div class="spinner-large"></div>
        <p>Verificando acceso...</p>
      </div>

      <!-- Mostrar error si no hay token válido -->
      <div v-else-if="invalidToken" class="error-state">
        <span class="error-icon">⚠️</span>
        <h2 class="error-title">Enlace inválido o expirado</h2>
        <p class="error-message">
          Este enlace de recuperación no es válido o ya ha sido utilizado.
          Por favor, solicita un nuevo restablecimiento de contraseña.
        </p>
        <RouterLink to="/forgot-password" class="btn-submit" style="text-decoration: none; text-align: center;">
          Solicitar nuevo enlace →
        </RouterLink>
      </div>

      <!-- Mostrar formulario solo si hay token válido -->
      <template v-else>
        <!-- Encabezado -->
        <div class="card-header">
          <span class="card-icon">🔑</span>
          <h1 class="card-title">Nueva contraseña</h1>
          <p class="card-subtitle">Ingresa tu nueva contraseña</p>
        </div>

        <!-- Alerta de éxito -->
        <Transition name="alert">
          <div v-if="message" class="alert-success" role="alert">
            <span>✓</span> {{ message }}
          </div>
        </Transition>

        <!-- Alerta de error -->
        <Transition name="alert">
          <div v-if="error" class="alert-error" role="alert">
            <span>⚠</span> {{ error }}
          </div>
        </Transition>

        <!-- Formulario -->
        <form class="reset-form" @submit.prevent="handleUpdatePassword" novalidate>
          <!-- Campo nueva contraseña -->
          <div class="field" :class="{ 'field--error': errors.password }">
            <label for="password" class="field-label">Nueva contraseña</label>
            <div class="field-input-wrap">
              <span class="field-icon">🔑</span>
              <input
                id="password"
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                class="field-input"
                placeholder="Mínimo 6 caracteres"
                autocomplete="new-password"
                @blur="validatePassword"
                @input="validatePassword"
              />
              <button 
                type="button"
                class="field-toggle"
                @click="showPassword = !showPassword"
                :aria-label="showPassword ? 'Ocultar contraseña' : 'Ver contraseña'"
              >
                {{ showPassword ? '🙈' : '👁' }}
              </button>
            </div>
            
            <!-- Indicador de fuerza -->
            <div v-if="password" class="strength-bar">
              <div
                v-for="n in 4"
                :key="n"
                class="strength-segment"
                :class="{ active: n <= passwordStrength.score }"
                :style="n <= passwordStrength.score ? { background: passwordStrength.color } : {}"
              ></div>
              <span class="strength-label" :style="{ color: passwordStrength.color }">
                {{ passwordStrength.label }}
              </span>
            </div>
            
            <span v-if="errors.password" class="field-error">{{ errors.password }}</span>
          </div>

          <!-- Campo confirmar contraseña -->
          <div class="field" :class="{ 'field--error': errors.confirm }">
            <label for="confirm" class="field-label">Confirmar contraseña</label>
            <div class="field-input-wrap">
              <span class="field-icon">🔒</span>
              <input
                id="confirm"
                v-model="confirmPassword"
                :type="showConfirm ? 'text' : 'password'"
                class="field-input"
                placeholder="Repite tu nueva contraseña"
                autocomplete="new-password"
                @blur="validateConfirm"
                @input="validateConfirm"
              />
              <button
                type="button"
                class="field-toggle"
                @click="showConfirm = !showConfirm"
                :aria-label="showConfirm ? 'Ocultar contraseña' : 'Ver contraseña'"
              >
                {{ showConfirm ? '🙈' : '👁' }}
              </button>
            </div>
            <span v-if="errors.confirm" class="field-error">{{ errors.confirm }}</span>
          </div>

          <!-- Botón submit -->
          <button
            type="submit"
            class="btn-submit"
            :disabled="loading"
            :class="{ 'btn-submit--loading': loading }"
          >
            <span v-if="!loading">Actualizar contraseña →</span>
            <span v-else class="spinner"></span>
          </button>

          <!-- Link a login -->
          <p class="login-link">
            <RouterLink to="/login" class="link">← Volver al inicio de sesión</RouterLink>
          </p>
        </form>
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { supabase } from '@/lib/supabaseClient'
import { useRouter } from 'vue-router'

const router = useRouter()

const password = ref('')
const confirmPassword = ref('')
const loading = ref(false)
const message = ref('')
const error = ref('')
const showPassword = ref(false)
const showConfirm = ref(false)
const verifying = ref(true)  // Estado de verificación
const invalidToken = ref(false)  // Token inválido o expirado

const errors = ref({
  password: '',
  confirm: ''
})

// ── Fuerza de contraseña ──
const passwordStrength = computed(() => {
  const p = password.value
  let score = 0
  if (p.length >= 6) score++
  if (p.length >= 10) score++
  if (/[A-Z]/.test(p) && /[0-9]/.test(p)) score++
  if (/[^A-Za-z0-9]/.test(p)) score++

  const levels = [
    { score: 0, label: '', color: '#3a3530' },
    { score: 1, label: 'Débil', color: '#e07070' },
    { score: 2, label: 'Regular', color: '#e8c46e' },
    { score: 3, label: 'Buena', color: '#6eb4e8' },
    { score: 4, label: 'Fuerte', color: '#6fcf97' },
  ]
  return levels[score]
})

function validatePassword() {
  if (!password.value) {
    errors.value.password = 'La contraseña es obligatoria.'
  } else if (password.value.length < 6) {
    errors.value.password = 'Mínimo 6 caracteres.'
  } else {
    errors.value.password = ''
  }
}

function validateConfirm() {
  if (!confirmPassword.value) {
    errors.value.confirm = 'Confirma tu contraseña.'
  } else if (confirmPassword.value !== password.value) {
    errors.value.confirm = 'Las contraseñas no coinciden.'
  } else {
    errors.value.confirm = ''
  }
}

function isFormValid() {
  validatePassword()
  validateConfirm()
  return !errors.value.password && !errors.value.confirm
}

async function handleUpdatePassword() {
  error.value = ''
  message.value = ''

  if (!isFormValid()) return

  loading.value = true

  const { error: err } = await supabase.auth.updateUser({
    password: password.value
  })

  if (err) {
    error.value = err.message
  } else {
    message.value = '✅ Contraseña actualizada correctamente'
    
    // Limpiar campos
    password.value = ''
    confirmPassword.value = ''
    
    // Redirigir después de 2 segundos
    setTimeout(() => {
      router.push('/login')
    }, 2000)
  }

  loading.value = false
}

// ── VERIFICAR TOKEN VÁLIDO AL CARGAR ──
async function verifyResetToken() {
  verifying.value = true
  
  try {
    // Obtener la sesión actual
    const { data: { session }, error: sessionError } = await supabase.auth.getSession()
    
    // Verificar si hay un token en la URL (formato de Supabase)
    const hashParams = new URLSearchParams(window.location.hash.substring(1))
    const accessToken = hashParams.get('access_token')
    const refreshToken = hashParams.get('refresh_token')
    const type = hashParams.get('type')
    
    console.log('Verificando token:', { hasSession: !!session, hasAccessToken: !!accessToken, type })
    
    // Caso 1: Ya hay una sesión activa (válida)
    if (session) {
      // Verificar si es una sesión de recuperación
      if (type === 'recovery' || session.user?.email_confirmed_at) {
        verifying.value = false
        return
      }
    }
    
    // Caso 2: Hay un token en la URL (recién llegado del correo)
    if (accessToken) {
      // Intentar establecer la sesión con el token
      const { error: setSessionError } = await supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken || ''
      })
      
      if (!setSessionError) {
        // Token válido, podemos mostrar el formulario
        verifying.value = false
        return
      }
    }
    
    // Caso 3: No hay sesión ni token válido
    // Verificar si es un intento de acceso directo sin token
    const isDirectAccess = !accessToken && !session
    
    if (isDirectAccess) {
      // Usuario escribió la URL directamente sin token
      invalidToken.value = true
      
      // Opcional: Redirigir después de 3 segundos
      setTimeout(() => {
        router.push('/forgot-password')
      }, 5000)
    } else {
      // Token inválido o expirado
      invalidToken.value = true
    }
    
  } catch (err) {
    console.error('Error verificando token:', err)
    invalidToken.value = true
  } finally {
    verifying.value = false
  }
}

// Verificar al montar el componente
onMounted(() => {
  verifyResetToken()
})
</script>

<style scoped>
/* ── PÁGINA ── */
.reset-page {
  min-height: calc(100vh - 65px);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  padding: 2rem 1rem;
}

/* Fondo decorativo */
.bg-grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(200, 169, 110, 0.04) 1px, transparent 1px),
    linear-gradient(90deg, rgba(200, 169, 110, 0.04) 1px, transparent 1px);
  background-size: 48px 48px;
  pointer-events: none;
}

.bg-glow {
  position: absolute;
  width: 500px;
  height: 500px;
  background: radial-gradient(circle, rgba(200, 169, 110, 0.08) 0%, transparent 70%);
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  pointer-events: none;
}

/* ── CARD ── */
.reset-card {
  position: relative;
  width: 100%;
  max-width: 440px;
  background: rgba(22, 22, 26, 0.95);
  border: 1px solid rgba(200, 169, 110, 0.15);
  border-radius: 16px;
  padding: 2.5rem 2rem;
  box-shadow:
    0 0 0 1px rgba(255,255,255,0.03),
    0 24px 48px rgba(0, 0, 0, 0.5);
  animation: cardIn 0.4s ease both;
}

@keyframes cardIn {
  from { opacity: 0; transform: translateY(20px) scale(0.98); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}

/* ── LOADING STATE ── */
.loading-state {
  text-align: center;
  padding: 2rem;
}

.spinner-large {
  display: inline-block;
  width: 40px;
  height: 40px;
  border: 3px solid rgba(200, 169, 110, 0.3);
  border-top-color: #c8a96e;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin-bottom: 1rem;
}

.loading-state p {
  color: #9a938c;
  font-size: 0.9rem;
}

/* ── ERROR STATE ── */
.error-state {
  text-align: center;
  padding: 1rem 0;
}

.error-icon {
  font-size: 3rem;
  display: block;
  margin-bottom: 1rem;
  animation: shake 0.5s ease-in-out;
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-5px); }
  75% { transform: translateX(5px); }
}

.error-title {
  font-size: 1.3rem;
  font-weight: 700;
  color: #e07070;
  margin: 0 0 0.75rem;
}

.error-message {
  color: #9a938c;
  font-size: 0.9rem;
  line-height: 1.5;
  margin-bottom: 1.5rem;
}

/* ── HEADER ── */
.card-header {
  text-align: center;
  margin-bottom: 1.75rem;
}

.card-icon {
  display: block;
  font-size: 2rem;
  color: #c8a96e;
  margin-bottom: 0.75rem;
  animation: shake 3s ease-in-out infinite;
}

@keyframes shake {
  0%, 100% { transform: rotate(0deg); }
  25% { transform: rotate(-5deg); }
  75% { transform: rotate(5deg); }
}

.card-title {
  font-size: 1.6rem;
  font-weight: 700;
  letter-spacing: -0.03em;
  background: linear-gradient(135deg, #e8e4dc, #c8a96e);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  margin: 0 0 0.4rem;
}

.card-subtitle {
  color: #6b6560;
  font-size: 0.88rem;
  margin: 0;
}

/* ── ALERTAS ── */
.alert-success {
  background: rgba(111, 207, 151, 0.1);
  border: 1px solid rgba(111, 207, 151, 0.3);
  color: #6fcf97;
  border-radius: 8px;
  padding: 0.65rem 1rem;
  font-size: 0.88rem;
  margin-bottom: 1.25rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.alert-error {
  background: rgba(224, 112, 112, 0.1);
  border: 1px solid rgba(224, 112, 112, 0.3);
  color: #e07070;
  border-radius: 8px;
  padding: 0.65rem 1rem;
  font-size: 0.88rem;
  margin-bottom: 1.25rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.alert-enter-active, .alert-leave-active { transition: all 0.3s ease; }
.alert-enter-from, .alert-leave-to { opacity: 0; transform: translateY(-8px); }

/* ── FORMULARIO ── */
.reset-form {
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.field-label {
  font-size: 0.82rem;
  font-weight: 600;
  color: #9a938c;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.field-input-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.field-icon {
  position: absolute;
  left: 0.85rem;
  font-size: 0.9rem;
  pointer-events: none;
  opacity: 0.5;
}

.field-input {
  width: 100%;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 8px;
  padding: 0.65rem 2.75rem 0.65rem 2.5rem;
  color: #e8e4dc;
  font-size: 0.95rem;
  font-family: inherit;
  transition: border-color 0.2s, background 0.2s;
  outline: none;
  box-sizing: border-box;
}

.field-input::placeholder {
  color: #3e3a36;
}

.field-input:focus {
  border-color: rgba(200, 169, 110, 0.5);
  background: rgba(200, 169, 110, 0.04);
}

.field--error .field-input {
  border-color: rgba(224, 112, 112, 0.5);
}

.field-error {
  font-size: 0.8rem;
  color: #e07070;
}

.field-toggle {
  position: absolute;
  right: 0.75rem;
  background: none;
  border: none;
  cursor: pointer;
  font-size: 0.95rem;
  opacity: 0.6;
  transition: opacity 0.2s;
  padding: 0;
}

.field-toggle:hover {
  opacity: 1;
}

/* ── STRENGTH BAR ── */
.strength-bar {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  margin-top: 0.4rem;
}

.strength-segment {
  flex: 1;
  height: 3px;
  background: rgba(255, 255, 255, 0.06);
  border-radius: 999px;
  transition: background 0.3s;
}

.strength-segment.active {
  background: #6fcf97;
}

.strength-label {
  font-size: 0.75rem;
  color: #4a4540;
  white-space: nowrap;
}

/* ── BOTÓN SUBMIT ── */
.btn-submit {
  margin-top: 0.5rem;
  padding: 0.8rem;
  background: linear-gradient(135deg, #c8a96e, #a0834e);
  color: #0d0d0f;
  border: none;
  border-radius: 10px;
  font-size: 0.95rem;
  font-weight: 700;
  font-family: inherit;
  cursor: pointer;
  transition: opacity 0.2s, transform 0.15s;
  letter-spacing: 0.01em;
  text-decoration: none;
  display: inline-block;
}

.btn-submit:hover:not(:disabled) {
  opacity: 0.9;
  transform: translateY(-1px);
}

.btn-submit:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Spinner */
.spinner {
  display: inline-block;
  width: 18px;
  height: 18px;
  border: 2px solid rgba(13, 13, 15, 0.3);
  border-top-color: #0d0d0f;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
  vertical-align: middle;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* ── LINK ── */
.login-link {
  font-size: 0.85rem;
  color: #5a5550;
  text-align: center;
  margin: 0;
  padding-top: 0.5rem;
}

.link {
  color: #c8a96e;
  text-decoration: none;
  font-weight: 600;
  transition: color 0.2s;
}

.link:hover {
  text-decoration: underline;
  color: #e0b87a;
}

/* ── RESPONSIVE ── */
@media (max-width: 768px) {
  .reset-card {
    max-width: 90%;
    padding: 1.75rem 1.5rem;
  }
  
  .card-title {
    font-size: 1.4rem;
  }
}

@media (max-width: 480px) {
  .reset-card {
    max-width: 95%;
    padding: 1.5rem 1.25rem;
  }
  
  .card-title {
    font-size: 1.2rem;
  }
  
  .error-title {
    font-size: 1.1rem;
  }
  
  .error-message {
    font-size: 0.85rem;
  }
}
</style>