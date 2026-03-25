import { ref, computed } from 'vue'
import { supabase } from '@/lib/supabaseClient'

const _user = ref(null)

export function useAuth() {
  const isAuthenticated = computed(() => !!_user.value)
  const user = computed(() => _user.value)

  async function login(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    })

    if (error) {
      return { ok: false, error: error.message }
    }

    _user.value = data.user
    return { ok: true }
  }

  async function register(name, email, password) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password
  })

  if (error) {
    return { ok: false, error: error.message }
  }

  // ❌ NO guardar usuario aquí
  // _user.value = data.user

  // 🔥 cerrar sesión inmediatamente
  await supabase.auth.signOut()

  return { ok: true }
}

  async function logout() {
    await supabase.auth.signOut()
    _user.value = null
  }

  return {
    user,
    isAuthenticated,
    login,
    logout,
    register
  }
}