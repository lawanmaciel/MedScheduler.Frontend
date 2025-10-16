import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '@/services/api'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const token = ref(localStorage.getItem('token'))
  const loading = ref(false)

  const isAuthenticated = computed(() => !!token.value)
  const isDoctor = computed(() => user.value?.type === 1 || user.value?.type === '1')
  const isPatient = computed(() => user.value?.type === 0 || user.value?.type === '0')

  const login = async (credentials) => {
    loading.value = true
    try {
      const response = await api.post('/v1/users/auth/login', credentials)
      const { id, name, type, token: authToken } = response.data
      
      user.value = { id, name, type }
      token.value = authToken
      localStorage.setItem('token', authToken)
      
      return { success: true }
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'Erro ao fazer login' 
      }
    } finally {
      loading.value = false
    }
  }

  const register = async (userData) => {
    loading.value = true
    try {
      await api.post('/v1/users/create', userData)
      return { success: true }
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'Erro ao criar usuário' 
      }
    } finally {
      loading.value = false
    }
  }

  const logout = () => {
    user.value = null
    token.value = null
    localStorage.removeItem('token')
  }

  const loadUser = async () => {
    if (!token.value) return
    
    try {
      const response = await api.get('/v1/users/profile')
      const { id, name, type } = response.data
      
      user.value = { id, name, type }
      return { success: true }
    } catch (error) {
      logout()
      throw error
    }
  }

  return {
    user,
    token,
    loading,
    isAuthenticated,
    isDoctor,
    isPatient,
    login,
    register,
    logout,
    loadUser
  }
})
