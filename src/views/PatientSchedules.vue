<template>
  <AppLayout>
    <div class="page-header">
      <div class="d-flex justify-content-between align-items-center">
        <div>
          <h1>Agendar Consulta</h1>
          <nav aria-label="breadcrumb">
            <ol class="breadcrumb">
              <li class="breadcrumb-item"><router-link to="/dashboard">Dashboard</router-link></li>
              <li class="breadcrumb-item active">Agendar Consulta</li>
            </ol>
          </nav>
        </div>
        <div>
          <router-link to="/my-schedules" class="btn btn-outline-secondary me-2">
            <i class="bi bi-calendar-check me-2"></i>
            Meus Agendamentos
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
            <h6 class="card-title">Especialidade</h6>
            <select class="form-select" v-model="filters.specialty" @change="applyFilters">
              <option value="">Todas</option>
              <option v-for="specialty in specialties" :key="specialty" :value="specialty">
                {{ specialty }}
              </option>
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
        <h5 class="mb-0">Agendamentos Disponíveis</h5>
      </div>
      <div class="card-body">
        <div v-if="patientSchedulesStore.loading" class="text-center py-4">
          <div class="spinner-border text-primary" role="status">
            <span class="visually-hidden">Carregando...</span>
          </div>
        </div>
        <div v-else-if="filteredSchedules.length === 0" class="text-center py-4 text-muted">
          <i class="bi bi-calendar-x" style="font-size: 3rem;"></i>
          <p class="mt-2">Nenhum agendamento disponível encontrado</p>
        </div>
        <div v-else>
          <div class="row">
            <div 
              v-for="schedule in filteredSchedules" 
              :key="schedule.id"
              class="col-md-6 col-lg-4 mb-4"
            >
              <div class="card h-100">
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
                    <div class="d-flex align-items-center">
                      <i class="bi bi-award text-warning me-2"></i>
                      <span class="text-muted">CRM: {{ schedule.doctorCrm }}</span>
                    </div>
                  </div>
                  
                  <div class="d-grid">
                    <button 
                      @click="showBookingModal(schedule)"
                      class="btn btn-primary btn-custom"
                      :disabled="!schedule.isAvailable"
                    >
                      <i class="bi bi-calendar-plus me-2"></i>
                      {{ schedule.isAvailable ? 'Agendar' : 'Indisponível' }}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div 
      v-if="showBookingModalFlag"
      class="modal fade show d-block"
      tabindex="-1"
      style="background-color: rgba(0,0,0,0.5)"
    >
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Agendar Consulta</h5>
            <button 
              type="button" 
              class="btn-close" 
              @click="closeBookingModal"
            ></button>
          </div>
          <div class="modal-body">
            <div v-if="selectedSchedule" class="mb-4">
              <div class="card bg-light">
                <div class="card-body">
                  <h6 class="card-title">{{ selectedSchedule.doctorName }}</h6>
                  <p class="card-text text-muted mb-2">{{ selectedSchedule.doctorSpecialty }}</p>
                  <p class="card-text">
                    <i class="bi bi-calendar-event me-2"></i>
                    {{ formatDate(selectedSchedule.startTime) }}
                  </p>
                  <p class="card-text">
                    <i class="bi bi-clock me-2"></i>
                    {{ formatTime(selectedSchedule.startTime) }} - {{ formatTime(selectedSchedule.endTime) }}
                  </p>
                </div>
              </div>
            </div>
            
          </div>
          <div class="modal-footer">
            <button 
              type="button" 
              class="btn btn-secondary" 
              @click="closeBookingModal"
            >
              Cancelar
            </button>
            <button 
              type="button" 
              class="btn btn-primary"
              @click="handleBooking"
              :disabled="patientSchedulesStore.loading"
            >
              <span v-if="patientSchedulesStore.loading" class="spinner-border spinner-border-sm me-2"></span>
              Confirmar Agendamento
            </button>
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
  name: 'PatientSchedules',
  components: {
    AppLayout
  },
  setup() {
    const patientSchedulesStore = usePatientSchedulesStore()
    
    const showBookingModalFlag = ref(false)
    const selectedSchedule = ref(null)
    
    const filters = reactive({
      date: '',
      specialty: ''
    })
    

    const filteredSchedules = computed(() => {
      let filtered = patientSchedulesStore.availableSchedules

      if (filters.date) {
        const filterDate = new Date(filters.date)
        filtered = filtered.filter(schedule => {
          const scheduleDate = new Date(schedule.startTime)
          return scheduleDate.toDateString() === filterDate.toDateString()
        })
      }

      if (filters.specialty) {
        filtered = filtered.filter(schedule => 
          schedule.doctorSpecialty.toLowerCase().includes(filters.specialty.toLowerCase())
        )
      }

      return filtered
    })

    const specialties = computed(() => {
      const uniqueSpecialties = [...new Set(
        patientSchedulesStore.availableSchedules.map(s => s.doctorSpecialty)
      )]
      return uniqueSpecialties.sort()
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

    const applyFilters = () => {
    }

    const clearFilters = () => {
      filters.date = ''
      filters.specialty = ''
    }

    const showBookingModal = (schedule) => {
      selectedSchedule.value = schedule
      showBookingModalFlag.value = true
    }

    const closeBookingModal = () => {
      showBookingModalFlag.value = false
      selectedSchedule.value = null
    }

    const handleBooking = async () => {
      if (!selectedSchedule.value) return

      const result = await patientSchedulesStore.bookSchedule(
        selectedSchedule.value.id
      )

      if (result.success) {
        alert('Consulta agendada com sucesso!')
        closeBookingModal()
      } else {
        alert(result.message)
      }
    }

    const refreshSchedules = () => {
      patientSchedulesStore.fetchAvailableSchedules()
    }

    onMounted(() => {
      patientSchedulesStore.fetchAvailableSchedules()
    })

    return {
      patientSchedulesStore,
      showBookingModalFlag,
      selectedSchedule,
      filters,
      filteredSchedules,
      specialties,
      formatDate,
      formatTime,
      applyFilters,
      clearFilters,
      showBookingModal,
      closeBookingModal,
      handleBooking,
      refreshSchedules
    }
  }
}
</script>
