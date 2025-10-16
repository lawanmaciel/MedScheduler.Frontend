<template>
  <div class="login-page">
    <div class="container">
      <div class="row justify-content-center min-vh-100 align-items-center">
        <div class="col-md-6 col-lg-4">
          <div class="card custom-card">
            <div class="card-body p-5">
              <div class="text-center mb-4">
                <i class="bi bi-calendar-check text-primary" style="font-size: 3rem;"></i>
                <h2 class="mt-3 mb-1">MedScheduler</h2>
                <p class="text-muted">Sistema de Agendamento Médico</p>
              </div>

              <form @submit.prevent="handleLogin">
                <div class="mb-3">
                  <label for="email" class="form-label">Email</label>
                  <input
                    type="email"
                    class="form-control form-control-custom"
                    id="email"
                    v-model="form.email"
                    :class="{ 'is-invalid': errors.email }"
                    required
                  >
                  <div v-if="errors.email" class="invalid-feedback">
                    {{ errors.email }}
                  </div>
                </div>

                <div class="mb-4">
                  <label for="password" class="form-label">Senha</label>
                  <input
                    type="password"
                    class="form-control form-control-custom"
                    id="password"
                    v-model="form.password"
                    :class="{ 'is-invalid': errors.password }"
                    required
                  >
                  <div v-if="errors.password" class="invalid-feedback">
                    {{ errors.password }}
                  </div>
                </div>

                <button 
                  type="submit" 
                  class="btn btn-primary btn-custom w-100"
                  :disabled="authStore.loading"
                >
                  <span v-if="authStore.loading" class="spinner-border spinner-border-sm me-2"></span>
                  Entrar
                </button>
              </form>

              <div class="text-center mt-4">
                <p class="mb-0">
                  Não tem uma conta? 
                  <router-link to="/register" class="text-decoration-none">
                    Cadastre-se aqui
                  </router-link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

export default {
  name: 'Login',
  setup() {
    const router = useRouter()
    const authStore = useAuthStore()
    
    const form = reactive({
      email: '',
      password: ''
    })
    
    const errors = ref({})

    const validateForm = () => {
      errors.value = {}
      
      if (!form.email) {
        errors.value.email = 'Email é obrigatório'
      } else if (!/\S+@\S+\.\S+/.test(form.email)) {
        errors.value.email = 'Email deve ter um formato válido'
      }
      
      if (!form.password) {
        errors.value.password = 'Senha é obrigatória'
      } else if (form.password.length < 6) {
        errors.value.password = 'Senha deve ter pelo menos 6 caracteres'
      }
      
      return Object.keys(errors.value).length === 0
    }

    const handleLogin = async () => {
      if (!validateForm()) return
      
      const result = await authStore.login(form)
      
      if (result.success) {
        router.push('/dashboard')
      } else {
        alert(result.message)
      }
    }

    return {
      form,
      errors,
      authStore,
      handleLogin
    }
  }
}
</script>

<style scoped>
.login-page {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh;
}

.min-vh-100 {
  min-height: 100vh;
}
</style>
