<template>
  <div v-if="authStore.isAuthenticated" class="app-layout">
    <AppHeader />
    <div class="d-flex">
      <div class="sidebar d-none d-lg-block" style="width: 250px;">
        <AppSidebar />
      </div>
      <div class="main-content flex-grow-1">
        <div class="container-fluid">
          <slot />
        </div>
      </div>
    </div>
  </div>
  <div v-else class="d-flex justify-content-center align-items-center" style="min-height: 100vh;">
    <div class="spinner-border" role="status">
      <span class="visually-hidden">Carregando...</span>
    </div>
  </div>
</template>

<script>
import AppHeader from './AppHeader.vue'
import AppSidebar from './AppSidebar.vue'
import { useAuthStore } from '@/stores/auth'

export default {
  name: 'AppLayout',
  components: {
    AppHeader,
    AppSidebar
  },
  setup() {
    const authStore = useAuthStore()
    return { authStore }
  }
}
</script>

<style scoped>
.app-layout {
  min-height: 100vh;
}
</style>
