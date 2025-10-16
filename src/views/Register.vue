<template>
  <div class="register-page">
    <div class="container">
      <div class="row justify-content-center min-vh-100 align-items-center">
        <div class="col-md-8 col-lg-6">
          <div class="card custom-card">
            <div class="card-body p-5">
              <div class="text-center mb-4">
                <i class="bi bi-person-plus text-primary" style="font-size: 3rem;"></i>
                <h2 class="mt-3 mb-1">Criar Conta</h2>
                <p class="text-muted">Cadastre-se no MedScheduler</p>
              </div>

              <form @submit.prevent="handleRegister">
                <div class="row">
                  <div class="col-md-6 mb-3">
                    <label for="name" class="form-label">Nome Completo</label>
                    <input
                      type="text"
                      class="form-control form-control-custom"
                      id="name"
                      v-model="form.name"
                      :class="{ 'is-invalid': errors.name }"
                      required
                    >
                    <div v-if="errors.name" class="invalid-feedback">
                      {{ errors.name }}
                    </div>
                  </div>

                  <div class="col-md-6 mb-3">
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
                </div>

                <div class="row">
                  <div class="col-md-6 mb-3">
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

                  <div class="col-md-6 mb-3">
                    <label for="confirmPassword" class="form-label">Confirmar Senha</label>
                    <input
                      type="password"
                      class="form-control form-control-custom"
                      id="confirmPassword"
                      v-model="form.confirmPassword"
                      :class="{ 'is-invalid': errors.confirmPassword }"
                      required
                    >
                    <div v-if="errors.confirmPassword" class="invalid-feedback">
                      {{ errors.confirmPassword }}
                    </div>
                  </div>
                </div>

                <div class="mb-3">
                  <label for="type" class="form-label">Tipo de Usuário</label>
                  <select
                    class="form-select form-control-custom"
                    id="type"
                    v-model="form.type"
                    :class="{ 'is-invalid': errors.type }"
                    required
                  >
                    <option value="">Selecione o tipo</option>
                    <option value="0">Paciente</option>
                    <option value="1">Médico</option>
                  </select>
                  <div v-if="errors.type" class="invalid-feedback">
                    {{ errors.type }}
                  </div>
                </div>

                <div v-if="form.type === '1'" class="row">
                  <div class="col-md-6 mb-3">
                    <label for="specialty" class="form-label">Especialidade</label>
                    <input
                      type="text"
                      class="form-control form-control-custom"
                      id="specialty"
                      v-model="form.specialty"
                      :class="{ 'is-invalid': errors.specialty }"
                    >
                    <div v-if="errors.specialty" class="invalid-feedback">
                      {{ errors.specialty }}
                    </div>
                  </div>

                  <div class="col-md-6 mb-3">
                    <label for="crm" class="form-label">CRM</label>
                    <input
                      type="text"
                      class="form-control form-control-custom"
                      id="crm"
                      v-model="form.crm"
                      :class="{ 'is-invalid': errors.crm }"
                    >
                    <div v-if="errors.crm" class="invalid-feedback">
                      {{ errors.crm }}
                    </div>
                  </div>
                </div>

                <button 
                  type="submit" 
                  class="btn btn-primary btn-custom w-100"
                  :disabled="authStore.loading"
                >
                  <span v-if="authStore.loading" class="spinner-border spinner-border-sm me-2"></span>
                  Criar Conta
                </button>
              </form>

              <div class="text-center mt-4">
                <p class="mb-0">
                  Já tem uma conta? 
                  <router-link to="/login" class="text-decoration-none">
                    Faça login aqui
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
  name: 'Register',
  setup() {
    const router = useRouter()
    const authStore = useAuthStore()
    
    const form = reactive({
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      type: '',
      specialty: '',
      crm: ''
    })
    
    const errors = ref({})

    const validateForm = () => {
      errors.value = {}
      
      if (!form.name) {
        errors.value.name = 'Nome é obrigatório'
      }
      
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
      
      if (!form.confirmPassword) {
        errors.value.confirmPassword = 'Confirmação de senha é obrigatória'
      } else if (form.password !== form.confirmPassword) {
        errors.value.confirmPassword = 'Senhas não coincidem'
      }
      
      if (!form.type) {
        errors.value.type = 'Tipo de usuário é obrigatório'
      }
      
      if (form.type === '1') {
        if (!form.specialty) {
          errors.value.specialty = 'Especialidade é obrigatória para médicos'
        }
        if (!form.crm) {
          errors.value.crm = 'CRM é obrigatório para médicos'
        }
      }
      
      return Object.keys(errors.value).length === 0
    }

    const handleRegister = async () => {
      if (!validateForm()) return
      
      const userData = {
        name: form.name,
        email: form.email,
        password: form.password,
        type: parseInt(form.type),
        specialty: form.type === '1' ? form.specialty : null,
        crm: form.type === '1' ? form.crm : null
      }
      
      const result = await authStore.register(userData)
      
      if (result.success) {
        alert('Conta criada com sucesso! Faça login para continuar.')
        router.push('/login')
      } else {
        alert(result.message)
      }
    }

    return {
      form,
      errors,
      authStore,
      handleRegister
    }
  }
}
</script>

<style scoped>
.register-page {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh;
}

.min-vh-100 {
  min-height: 100vh;
}
</style>
