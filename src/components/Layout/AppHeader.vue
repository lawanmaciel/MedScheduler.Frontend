<template>
  <nav class="navbar navbar-expand-lg navbar-dark navbar-custom">
    <div class="container-fluid">
      <router-link to="/dashboard" class="navbar-brand fw-bold">
        <i class="bi bi-calendar-check me-2"></i>
        MedScheduler
      </router-link>
      
      <button 
        class="navbar-toggler" 
        type="button" 
        data-bs-toggle="collapse" 
        data-bs-target="#navbarNav"
      >
        <span class="navbar-toggler-icon"></span>
      </button>
      
      <div class="collapse navbar-collapse" id="navbarNav">
        <ul class="navbar-nav me-auto">
          <li class="nav-item">
            <router-link to="/dashboard" class="nav-link">
              <i class="bi bi-house me-1"></i>
              Dashboard
            </router-link>
          </li>
          <li v-if="authStore.isDoctor" class="nav-item">
            <router-link to="/schedules" class="nav-link">
              <i class="bi bi-calendar3 me-1"></i>
              Meus Agendamentos
            </router-link>
          </li>
          <li v-if="authStore.isPatient" class="nav-item">
            <router-link to="/patient-schedules" class="nav-link">
              <i class="bi bi-calendar-plus me-1"></i>
              Agendar Consulta
            </router-link>
          </li>
          <li v-if="authStore.isPatient" class="nav-item">
            <router-link to="/my-schedules" class="nav-link">
              <i class="bi bi-calendar-check me-1"></i>
              Meus Agendamentos
            </router-link>
          </li>
        </ul>
        
        <ul class="navbar-nav">
          <li class="nav-item dropdown">
            <a 
              class="nav-link dropdown-toggle d-flex align-items-center" 
              href="#" 
              role="button" 
              data-bs-toggle="dropdown"
            >
              <i class="bi bi-person-circle me-2"></i>
              {{ authStore.user?.name || 'Usuário' }}
            </a>
            <ul class="dropdown-menu dropdown-menu-end">
              <li>
                <router-link to="/profile" class="dropdown-item">
                  <i class="bi bi-person me-2"></i>
                  Perfil
                </router-link>
              </li>
              <li><hr class="dropdown-divider"></li>
              <li>
                <button @click="handleLogout" class="dropdown-item text-danger">
                  <i class="bi bi-box-arrow-right me-2"></i>
                  Sair
                </button>
              </li>
            </ul>
          </li>
        </ul>
      </div>
    </div>
  </nav>
</template>

<script>
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'

export default {
  name: 'AppHeader',
  setup() {
    const authStore = useAuthStore()
    const router = useRouter()

    const handleLogout = () => {
      authStore.logout()
      router.push('/login')
    }

    return {
      authStore,
      handleLogout
    }
  }
}
</script>
