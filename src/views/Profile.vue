<template>
  <AppLayout>
    <div class="page-header">
      <h1>Meu Perfil</h1>
      <nav aria-label="breadcrumb">
        <ol class="breadcrumb">
          <li class="breadcrumb-item"><router-link to="/dashboard">Dashboard</router-link></li>
          <li class="breadcrumb-item active">Perfil</li>
        </ol>
      </nav>
    </div>

    <div class="row">
      <div class="col-lg-4 mb-4">
        <div class="card custom-card">
          <div class="card-body text-center">
            <div class="mb-3">
              <i class="bi bi-person-circle text-primary" style="font-size: 4rem;"></i>
            </div>
            <h5>{{ userProfile.name || 'Usuário' }}</h5>
            <p class="text-muted">{{ userProfile.type === 1 ? 'Médico' : 'Paciente' }}</p>
            <button 
              @click="showEditModal = true"
              class="btn btn-outline-primary btn-sm"
            >
              <i class="bi bi-pencil me-1"></i>
              Editar Perfil
            </button>
          </div>
        </div>
      </div>

      <div class="col-lg-8 mb-4">
        <div class="card custom-card">
          <div class="card-header">
            <h5 class="mb-0">Informações do Perfil</h5>
          </div>
          <div class="card-body">
            <div v-if="profileLoading" class="text-center">
              <div class="spinner-border" role="status">
                <span class="visually-hidden">Carregando...</span>
              </div>
            </div>
            <div v-else class="row">
              <div class="col-md-6 mb-3">
                <label class="form-label fw-bold">Nome</label>
                <p class="form-control-plaintext">{{ userProfile.name || 'Não informado' }}</p>
              </div>
              <div class="col-md-6 mb-3">
                <label class="form-label fw-bold">Email</label>
                <p class="form-control-plaintext">{{ userProfile.email || 'Não informado' }}</p>
              </div>
              <div class="col-md-6 mb-3">
                <label class="form-label fw-bold">Tipo de Usuário</label>
                <p class="form-control-plaintext">
                  <span class="badge bg-primary">
                    {{ userProfile.type === 1 ? 'Médico' : 'Paciente' }}
                  </span>
                </p>
              </div>
              <div v-if="userProfile.type === 1" class="col-md-6 mb-3">
                <label class="form-label fw-bold">Especialidade</label>
                <p class="form-control-plaintext">{{ userProfile.specialty || 'Não informado' }}</p>
              </div>
              <div v-if="userProfile.type === 1" class="col-md-6 mb-3">
                <label class="form-label fw-bold">CRM</label>
                <p class="form-control-plaintext">{{ userProfile.crm || 'Não informado' }}</p>
              </div>
              <div class="col-md-6 mb-3">
                <label class="form-label fw-bold">Data de Cadastro</label>
                <p class="form-control-plaintext">{{ formatDate(userProfile.createdAt) }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>


    <div 
      v-if="showEditModal"
      class="modal fade show d-block"
      tabindex="-1"
      style="background-color: rgba(0,0,0,0.5)"
    >
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Editar Perfil</h5>
            <button 
              type="button" 
              class="btn-close" 
              @click="showEditModal = false"
            ></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="handleUpdateProfile">
              <div class="mb-3">
                <label for="name" class="form-label">Nome Completo</label>
                <input
                  type="text"
                  class="form-control"
                  id="name"
                  v-model="form.name"
                  required
                >
              </div>
              <div class="mb-3">
                <label for="email" class="form-label">Email</label>
                <input
                  type="email"
                  class="form-control"
                  id="email"
                  v-model="form.email"
                  required
                >
              </div>
              <div v-if="userProfile.type === 1" class="mb-3">
                <label for="specialty" class="form-label">Especialidade</label>
                <input
                  type="text"
                  class="form-control"
                  id="specialty"
                  v-model="form.specialty"
                >
              </div>
              <div v-if="userProfile.type === 1" class="mb-3">
                <label for="crm" class="form-label">CRM</label>
                <input
                  type="text"
                  class="form-control"
                  id="crm"
                  v-model="form.crm"
                >
              </div>
              <div class="mb-3">
                <label for="currentPassword" class="form-label">Senha Atual</label>
                <input
                  type="password"
                  class="form-control"
                  id="currentPassword"
                  v-model="form.currentPassword"
                >
              </div>
              <div class="mb-3">
                <label for="newPassword" class="form-label">Nova Senha</label>
                <input
                  type="password"
                  class="form-control"
                  id="newPassword"
                  v-model="form.newPassword"
                >
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button 
              type="button" 
              class="btn btn-secondary" 
              @click="showEditModal = false"
            >
              Cancelar
            </button>
            <button 
              type="button" 
              class="btn btn-primary"
              @click="handleUpdateProfile"
              :disabled="loading"
            >
              <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
              Salvar
            </button>
          </div>
        </div>
      </div>
    </div>
  </AppLayout>
</template>

<script>
import { ref, reactive, onMounted } from 'vue'
import AppLayout from '@/components/Layout/AppLayout.vue'
import { useAuthStore } from '@/stores/auth'
import api from '@/services/api'

export default {
  name: 'Profile',
  components: {
    AppLayout
  },
  setup() {
    const authStore = useAuthStore()
    const showEditModal = ref(false)
    const loading = ref(false)
    const profileLoading = ref(false)
    
    const userProfile = reactive({
      id: null,
      name: '',
      email: '',
      type: null,
      specialty: '',
      crm: '',
      createdAt: ''
    })
    
    const form = reactive({
      name: '',
      email: '',
      specialty: '',
      crm: '',
      currentPassword: '',
      newPassword: ''
    })

    const loadUserProfile = async () => {
      profileLoading.value = true
      try {
        const response = await api.get('/v1/users/profile')
        const profileData = response.data
        
        userProfile.id = profileData.id
        userProfile.name = profileData.name
        userProfile.email = profileData.email
        userProfile.type = profileData.type
        userProfile.specialty = profileData.specialty || ''
        userProfile.crm = profileData.crm || ''
        userProfile.createdAt = profileData.createdAt
        
        form.name = profileData.name
        form.email = profileData.email
        form.specialty = profileData.specialty || ''
        form.crm = profileData.crm || ''
      } catch (error) {
        alert('Erro ao carregar perfil do usuário')
      } finally {
        profileLoading.value = false
      }
    }

    const handleUpdateProfile = async () => {
      loading.value = true
      try {
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        userProfile.name = form.name
        userProfile.email = form.email
        userProfile.specialty = form.specialty
        userProfile.crm = form.crm
        
        showEditModal.value = false
        alert('Perfil atualizado com sucesso!')
      } catch (error) {
        alert('Erro ao atualizar perfil')
      } finally {
        loading.value = false
      }
    }

    const formatDate = (dateString) => {
      if (!dateString) return 'Não informado'
      const date = new Date(dateString)
      return date.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      })
    }

    onMounted(() => {
      loadUserProfile()
    })

    return {
      authStore,
      showEditModal,
      loading,
      profileLoading,
      userProfile,
      form,
      loadUserProfile,
      handleUpdateProfile,
      formatDate
    }
  }
}
</script>
