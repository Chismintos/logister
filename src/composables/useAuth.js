// src/composables/useAuth.js
import { ref, computed } from 'vue'

const _user  = ref(null)
const _token = ref(localStorage.getItem('auth_token') || null)

// Simulamos una "base de datos" en memoria
const _registeredUsers = ref([
  { name: 'Admin', email: 'admin@vue.com', password: 'vue1234' }
])

export function useAuth() {
  const isAuthenticated = computed(() => !!_token.value)
  const user = computed(() => _user.value)

  function login(userData, token) {
    _user.value  = userData
    _token.value = token
    localStorage.setItem('auth_token', token)
  }

  function logout() {
    _user.value  = null
    _token.value = null
    localStorage.removeItem('auth_token')
  }

  // Verifica credenciales contra la lista de usuarios
  function authenticate(email, password) {
    const found = _registeredUsers.value.find(
      u => u.email === email && u.password === password
    )
    if (!found) return null
    return { name: found.name, email: found.email }
  }

  // Registra un nuevo usuario
  function register(name, email, password) {
    const exists = _registeredUsers.value.some(u => u.email === email)
    if (exists) return { ok: false, error: 'Este correo ya está registrado.' }

    _registeredUsers.value.push({ name, email, password })
    return { ok: true }
  }

  function emailExists(email) {
    return _registeredUsers.value.some(u => u.email === email)
  }

  return {
    user,
    isAuthenticated,
    login,
    logout,
    authenticate,
    register,
    emailExists,
  }
}
