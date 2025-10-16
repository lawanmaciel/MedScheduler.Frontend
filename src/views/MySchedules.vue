<template>
  <AppLayout>
    <div class="page-header">
      <div class="d-flex justify-content-between align-items-center">
        <div>
          <h1>Meus Agendamentos</h1>
          <nav aria-label="breadcrumb">
            <ol class="breadcrumb">
              <li class="breadcrumb-item"><router-link to="/dashboard">Dashboard</router-link></li>
              <li class="breadcrumb-item active">Meus Agendamentos</li>
            </ol>
          </nav>
        </div>
        <div>
          <router-link to="/patient-schedules" class="btn btn-primary me-2">
            <i class="bi bi-calendar-plus me-2"></i>
            Novo Agendamento
          </router-link>
          <button @click="refreshSchedules" class="btn btn-outline-primary">
            <i class="bi bi-arrow-clockwise me-2"></i>
            Atualizar
          </button>
        </div>
      </div>
    </div>

    <div class="row mb-4">
      <div class="col-md-4">
        <div class="card custom-card">
          <div class="card-body">
            <h6 class="card-title">Filtrar por Data</h6>
            <input
              type="date"
              class="form-control"
              v-model="filters.date"
              @change="applyFilters"
            >
          </div>
        </div>
      </div>
      <div class="col-md-4">
        <div class="card custom-card">
          <div class="card-body">
            <h6 class="card-title">Status</h6>
            <select class="form-select" v-model="filters.status" @change="applyFilters">
              <option value="">Todos</option>
              <option value="upcoming">Próximos</option>
              <option value="past">Passados</option>
              <option value="cancelled">Cancelados</option>
            </select>
          </div>
        </div>
      </div>
      <div class="col-md-4">
        <div class="card custom-card">
          <div class="card-body">
            <h6 class="card-title">Ações</h6>
            <button @click="clearFilters" class="btn btn-outline-secondary btn-sm">
              Limpar Filtros
            </button>
          </div>
        </div>
      </div>
    </div>

    <div class="card custom-card">
      <div class="card-header">
        <h5 class="mb-0">Meus Agendamentos</h5>
      </div>
      <div class="card-body">
        <div v-if="patientSchedulesStore.loading" class="text-center py-4">
          <div class="spinner-border text-primary" role="status">
            <span class="visually-hidden">Carregando...</span>
          </div>
        </div>
        <div v-else-if="filteredSchedules.length === 0" class="text-center py-4 text-muted">
          <i class="bi bi-calendar-x" style="font-size: 3rem;"></i>
          <p class="mt-2">Nenhum agendamento encontrado</p>
          <router-link to="/patient-schedules" class="btn btn-primary">
            <i class="bi bi-calendar-plus me-2"></i>
            Agendar Consulta
          </router-link>
        </div>
        <div v-else>
          <div class="row">
            <div 
              v-for="schedule in filteredSchedules" 
              :key="schedule.id"
              class="col-md-6 col-lg-4 mb-4"
            >
              <div class="card h-100" :class="getCardClass(schedule)">
                <div class="card-body">
                  <div class="d-flex align-items-center mb-3">
                    <i class="bi bi-person-badge text-primary me-2" style="font-size: 1.5rem;"></i>
                    <div>
                      <h6 class="mb-0">{{ schedule.doctorName }}</h6>
                      <small class="text-muted">{{ schedule.doctorSpecialty }}</small>
                    </div>
                  </div>
                  
                  <div class="mb-3">
                    <div class="d-flex align-items-center mb-2">
                      <i class="bi bi-calendar-event text-success me-2"></i>
                      <span class="fw-bold">{{ formatDate(schedule.startTime) }}</span>
                    </div>
                    <div class="d-flex align-items-center mb-2">
                      <i class="bi bi-clock text-info me-2"></i>
                      <span>{{ formatTime(schedule.startTime) }} - {{ formatTime(schedule.endTime) }}</span>
                    </div>
                    <div class="d-flex align-items-center mb-2">
                      <i class="bi bi-award text-warning me-2"></i>
                      <span class="text-muted">CRM: {{ schedule.doctorCrm }}</span>
                    </div>
                    <div v-if="schedule.notes" class="d-flex align-items-start">
                      <i class="bi bi-chat-text text-secondary me-2 mt-1"></i>
                      <small class="text-muted">{{ schedule.notes }}</small>
                    </div>
                    <div v-if="schedule.isCancelled" class="d-flex align-items-center">
                      <i class="bi bi-x-circle text-danger me-2"></i>
                      <small class="text-danger">Cancelado em {{ formatDate(schedule.cancelledAt) }}</small>
                    </div>
                  </div>
                  
                  <div class="d-flex gap-2">
                    <button 
                      v-if="canCancel(schedule)"
                      @click="cancelSchedule(schedule.id)"
                      class="btn btn-outline-danger btn-sm flex-grow-1"
                      :disabled="patientSchedulesStore.loading"
                    >
                      <i class="bi bi-x-circle me-1"></i>
                      Cancelar
                    </button>
                    <span 
                      v-else
                      class="badge flex-grow-1"
                      :class="getStatusBadgeClass(schedule)"
                    >
                      {{ getStatusText(schedule) }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </AppLayout>
</template>

<script>
import { ref, reactive, computed, onMounted } from 'vue'
import AppLayout from '@/components/Layout/AppLayout.vue'
import { usePatientSchedulesStore } from '@/stores/patientSchedules'

export default {
  name: 'MySchedules',
  components: {
    AppLayout
  },
  setup() {
    const patientSchedulesStore = usePatientSchedulesStore()
    
    const filters = reactive({
      date: '',
      status: ''
    })

    const filteredSchedules = computed(() => {
      let filtered = patientSchedulesStore.mySchedules

      if (filters.date) {
        const filterDate = new Date(filters.date)
        filtered = filtered.filter(schedule => {
          const scheduleDate = new Date(schedule.startTime)
          return scheduleDate.toDateString() === filterDate.toDateString()
        })
      }

      if (filters.status) {
        const now = new Date()
        if (filters.status === 'upcoming') {
          filtered = filtered.filter(schedule => 
            new Date(schedule.startTime) > now && !schedule.isCancelled
          )
        } else if (filters.status === 'past') {
          filtered = filtered.filter(schedule => 
            new Date(schedule.startTime) <= now && !schedule.isCancelled
          )
        } else if (filters.status === 'cancelled') {
          filtered = filtered.filter(schedule => schedule.isCancelled)
        }
      }

      return filtered.sort((a, b) => new Date(a.startTime) - new Date(b.startTime))
    })

    const formatDate = (dateString) => {
      const date = new Date(dateString)
      return date.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        weekday: 'long'
      })
    }

    const formatTime = (dateString) => {
      const date = new Date(dateString)
      return date.toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit'
      })
    }

    const getCardClass = (schedule) => {
      if (schedule.isCancelled) {
        return 'border-danger'
      }
      
      const now = new Date()
      const scheduleDate = new Date(schedule.startTime)
      
      if (scheduleDate < now) {
        return 'border-secondary'
      } else if (scheduleDate.toDateString() === now.toDateString()) {
        return 'border-warning'
      } else {
        return 'border-success'
      }
    }

    const getStatusBadgeClass = (schedule) => {
      if (schedule.isCancelled) {
        return 'bg-danger'
      }
      
      const now = new Date()
      const scheduleDate = new Date(schedule.startTime)
      
      if (scheduleDate < now) {
        return 'bg-secondary'
      } else if (scheduleDate.toDateString() === now.toDateString()) {
        return 'bg-warning'
      } else {
        return 'bg-success'
      }
    }

    const getStatusText = (schedule) => {
      if (schedule.isCancelled) {
        return 'Cancelado'
      }
      
      const now = new Date()
      const scheduleDate = new Date(schedule.startTime)
      
      if (scheduleDate < now) {
        return 'Realizada'
      } else if (scheduleDate.toDateString() === now.toDateString()) {
        return 'Hoje'
      } else {
        return 'Agendada'
      }
    }

    const canCancel = (schedule) => {
      if (schedule.isCancelled) return false
      
      const now = new Date()
      const scheduleDate = new Date(schedule.startTime)
      const hoursUntilAppointment = (scheduleDate - now) / (1000 * 60 * 60)
      
      return scheduleDate > now && hoursUntilAppointment >= 2
    }

    const applyFilters = () => {
    }

    const clearFilters = () => {
      filters.date = ''
      filters.status = ''
    }

    const cancelSchedule = async (scheduleId) => {
      if (confirm('Tem certeza que deseja cancelar este agendamento?')) {
        const result = await patientSchedulesStore.cancelSchedule(scheduleId)
        if (!result.success) {
          alert(result.message)
        }
      }
    }

    const refreshSchedules = () => {
      patientSchedulesStore.fetchMySchedules()
    }

    onMounted(() => {
      patientSchedulesStore.fetchMySchedules()
    })

    return {
      patientSchedulesStore,
      filters,
      filteredSchedules,
      formatDate,
      formatTime,
      getCardClass,
      getStatusBadgeClass,
      getStatusText,
      canCancel,
      applyFilters,
      clearFilters,
      cancelSchedule,
      refreshSchedules
    }
  }
}
</script>
