<template>
  <div class="sidebar">
    <div class="p-3">
      <h6 class="text-muted text-uppercase fw-bold mb-3">Menu</h6>
      <nav class="nav flex-column">
        <router-link 
          to="/dashboard" 
          class="nav-link d-flex align-items-center"
          :class="{ active: $route.path === '/dashboard' }"
        >
          <i class="bi bi-house me-2"></i>
          Dashboard
        </router-link>
        
        <router-link 
          v-if="authStore.isDoctor"
          to="/schedules" 
          class="nav-link d-flex align-items-center"
          :class="{ active: $route.path === '/schedules' }"
        >
          <i class="bi bi-calendar3 me-2"></i>
          Meus Agendamentos
        </router-link>
        
        <router-link 
          v-if="authStore.isPatient"
          to="/patient-schedules" 
          class="nav-link d-flex align-items-center"
          :class="{ active: $route.path === '/patient-schedules' }"
        >
          <i class="bi bi-calendar-plus me-2"></i>
          Agendar Consulta
        </router-link>
        
        <router-link 
          v-if="authStore.isPatient"
          to="/my-schedules" 
          class="nav-link d-flex align-items-center"
          :class="{ active: $route.path === '/my-schedules' }"
        >
          <i class="bi bi-calendar-check me-2"></i>
          Meus Agendamentos
        </router-link>
        
        <router-link 
          to="/profile" 
          class="nav-link d-flex align-items-center"
          :class="{ active: $route.path === '/profile' }"
        >
          <i class="bi bi-person me-2"></i>
          Perfil
        </router-link>
      </nav>
    </div>
  </div>
</template>

<script>
import { useAuthStore } from '@/stores/auth'

export default {
  name: 'AppSidebar',
  setup() {
    const authStore = useAuthStore()
    return { authStore }
  }
}
</script>
