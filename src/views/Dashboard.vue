<template>
  <AppLayout>
    <div class="page-header">
      <h1>Dashboard</h1>
      <nav aria-label="breadcrumb">
        <ol class="breadcrumb">
          <li class="breadcrumb-item active">Dashboard</li>
        </ol>
      </nav>
    </div>


    <div class="row">
      <div class="col-lg-8 mb-4">
        <div class="card custom-card">
          <div class="card-header d-flex justify-content-between align-items-center">
            <h5 class="mb-0">Próximos Agendamentos</h5>
            <router-link to="/schedules" class="btn btn-outline-primary btn-sm">
              Ver Todos
            </router-link>
          </div>
          <div class="card-body">
            <div v-if="schedulesStore.loading" class="text-center py-4">
              <div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Carregando...</span>
              </div>
            </div>
            <div v-else-if="recentSchedules.length === 0" class="text-center py-4 text-muted">
              <i class="bi bi-calendar-x" style="font-size: 3rem;"></i>
              <p class="mt-2">Nenhum agendamento encontrado</p>
            </div>
            <div v-else>
              <div 
                v-for="schedule in recentSchedules" 
                :key="schedule.id"
                class="d-flex align-items-center p-3 border rounded mb-2"
              >
                <div class="flex-shrink-0">
                  <i class="bi bi-calendar-event text-primary"></i>
                </div>
                <div class="flex-grow-1 ms-3">
                  <h6 class="mb-1">{{ formatDate(schedule.startTime) }}</h6>
                  <small class="text-muted">
                    {{ formatTime(schedule.startTime) }} - {{ formatTime(schedule.endTime) }}
                  </small>
                </div>
                <div class="flex-shrink-0">
                  <span 
                    class="badge"
                    :class="schedule.isAvailable ? 'bg-success' : 'bg-secondary'"
                  >
                    {{ schedule.isAvailable ? 'Disponível' : 'Ocupado' }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="col-lg-4 mb-4">
        <div class="card custom-card">
          <div class="card-header">
            <h5 class="mb-0">Ações Rápidas</h5>
          </div>
          <div class="card-body">
            <div class="d-grid gap-2">
              <router-link to="/schedules" class="btn btn-primary btn-custom">
                <i class="bi bi-calendar-plus me-2"></i>
                Gerenciar Agendamentos
              </router-link>
              
              <router-link to="/profile" class="btn btn-outline-secondary btn-custom">
                <i class="bi bi-person me-2"></i>
                Meu Perfil
              </router-link>
              
              <button 
                v-if="authStore.isDoctor"
                @click="showCreateScheduleModal = true"
                class="btn btn-success btn-custom"
              >
                <i class="bi bi-plus-circle me-2"></i>
                Novo Agendamento
              </button>
              
              <router-link 
                v-if="authStore.isPatient"
                to="/patient-schedules"
                class="btn btn-primary btn-custom me-2"
              >
                <i class="bi bi-calendar-plus me-2"></i>
                Agendar Consulta
              </router-link>
              
              <router-link 
                v-if="authStore.isPatient"
                to="/my-schedules"
                class="btn btn-outline-primary btn-custom"
              >
                <i class="bi bi-calendar-check me-2"></i>
                Meus Agendamentos
              </router-link>
              
            </div>
          </div>
        </div>
      </div>
    </div>

    <div 
      v-if="showCreateScheduleModal"
      class="modal fade show d-block"
      tabindex="-1"
      style="background-color: rgba(0,0,0,0.5)"
    >
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Novo Agendamento</h5>
            <button 
              type="button" 
              class="btn-close" 
              @click="showCreateScheduleModal = false"
            ></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="handleCreateSchedule">
              <div class="mb-3">
                <label for="startTime" class="form-label">Data e Hora de Início</label>
                <input
                  type="datetime-local"
                  class="form-control"
                  id="startTime"
                  v-model="newSchedule.startTime"
                  required
                >
              </div>
              <div class="mb-3">
                <label for="endTime" class="form-label">Data e Hora de Fim</label>
                <input
                  type="datetime-local"
                  class="form-control"
                  id="endTime"
                  v-model="newSchedule.endTime"
                  required
                >
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button 
              type="button" 
              class="btn btn-secondary" 
              @click="showCreateScheduleModal = false"
            >
              Cancelar
            </button>
            <button 
              type="button" 
              class="btn btn-primary"
              @click="handleCreateSchedule"
              :disabled="schedulesStore.loading"
            >
              <span v-if="schedulesStore.loading" class="spinner-border spinner-border-sm me-2"></span>
              Criar
            </button>
          </div>
        </div>
      </div>
    </div>
  </AppLayout>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import AppLayout from '@/components/Layout/AppLayout.vue'
import { useAuthStore } from '@/stores/auth'
import { useSchedulesStore } from '@/stores/schedules'
import { usePatientSchedulesStore } from '@/stores/patientSchedules'

export default {
  name: 'Dashboard',
  components: {
    AppLayout
  },
  setup() {
    const authStore = useAuthStore()
    const schedulesStore = useSchedulesStore()
    const patientSchedulesStore = usePatientSchedulesStore()
    
    const showCreateScheduleModal = ref(false)
    const newSchedule = ref({
      startTime: '',
      endTime: ''
    })


    const recentSchedules = computed(() => {
      if (authStore.isDoctor) {
        return schedulesStore.schedules.slice(0, 5)
      } else {
        return patientSchedulesStore.mySchedules.slice(0, 5)
      }
    })

    const formatDate = (dateString) => {
      const date = new Date(dateString)
      return date.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      })
    }

    const formatTime = (dateString) => {
      const date = new Date(dateString)
      return date.toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit'
      })
    }

    const handleCreateSchedule = async () => {
      if (!newSchedule.value.startTime || !newSchedule.value.endTime) {
        alert('Preencha todos os campos')
        return
      }

      const result = await schedulesStore.createSchedule({
        startTime: new Date(newSchedule.value.startTime),
        endTime: new Date(newSchedule.value.endTime)
      })

      if (result.success) {
        showCreateScheduleModal.value = false
        newSchedule.value = { startTime: '', endTime: '' }
        alert('Agendamento criado com sucesso!')
      } else {
        alert(result.message)
      }
    }

    onMounted(() => {
      if (authStore.isDoctor) {
        schedulesStore.fetchSchedules()
      } else {
        patientSchedulesStore.fetchMySchedules()
      }
    })

    return {
      authStore,
      schedulesStore,
      patientSchedulesStore,
      showCreateScheduleModal,
      newSchedule,
      recentSchedules,
      formatDate,
      formatTime,
      handleCreateSchedule
    }
  }
}
</script>
