<template>
  <AppLayout>
    <div class="page-header">
      <div class="d-flex justify-content-between align-items-center">
        <div>
          <h1>Agendamentos</h1>
          <nav aria-label="breadcrumb">
            <ol class="breadcrumb">
              <li class="breadcrumb-item"><router-link to="/dashboard">Dashboard</router-link></li>
              <li class="breadcrumb-item active">Agendamentos</li>
            </ol>
          </nav>
        </div>
        <button 
          v-if="authStore.isDoctor"
          @click="showCreateModal = true"
          class="btn btn-primary btn-custom"
        >
          <i class="bi bi-plus-circle me-2"></i>
          Novo Agendamento
        </button>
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
              <option value="available">Disponível</option>
              <option value="unavailable">Ocupado</option>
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
        <h5 class="mb-0">Lista de Agendamentos</h5>
      </div>
      <div class="card-body">
        <div v-if="schedulesStore.loading" class="text-center py-4">
          <div class="spinner-border text-primary" role="status">
            <span class="visually-hidden">Carregando...</span>
          </div>
        </div>
        <div v-else-if="filteredSchedules.length === 0" class="text-center py-4 text-muted">
          <i class="bi bi-calendar-x" style="font-size: 3rem;"></i>
          <p class="mt-2">Nenhum agendamento encontrado</p>
        </div>
        <div v-else>
          <div class="table-responsive">
            <table class="table table-hover">
              <thead>
                <tr>
                  <th>Data</th>
                  <th>Horário</th>
                  <th>Status</th>
                  <th v-if="authStore.isDoctor">Ações</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="schedule in filteredSchedules" :key="schedule.id">
                  <td>{{ formatDate(schedule.startTime) }}</td>
                  <td>{{ formatTime(schedule.startTime) }} - {{ formatTime(schedule.endTime) }}</td>
                  <td>
                    <span 
                      class="badge"
                      :class="schedule.isAvailable ? 'bg-success' : 'bg-secondary'"
                    >
                      {{ schedule.isAvailable ? 'Disponível' : 'Ocupado' }}
                    </span>
                  </td>
                  <td v-if="authStore.isDoctor">
                    <div class="btn-group btn-group-sm">
                      <button 
                        @click="editSchedule(schedule)"
                        class="btn btn-outline-primary"
                        title="Editar"
                      >
                        <i class="bi bi-pencil"></i>
                      </button>
                      <button 
                        @click="deleteSchedule(schedule.id)"
                        class="btn btn-outline-danger"
                        title="Excluir"
                      >
                        <i class="bi bi-trash"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <div 
      v-if="showCreateModal || showEditModal"
      class="modal fade show d-block"
      tabindex="-1"
      style="background-color: rgba(0,0,0,0.5)"
    >
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">
              {{ showCreateModal ? 'Novo Agendamento' : 'Editar Agendamento' }}
            </h5>
            <button 
              type="button" 
              class="btn-close" 
              @click="closeModals"
            ></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="handleSubmit">
              <div class="mb-3">
                <label for="startTime" class="form-label">Data e Hora de Início</label>
                <input
                  type="datetime-local"
                  class="form-control"
                  id="startTime"
                  v-model="form.startTime"
                  required
                >
              </div>
              <div class="mb-3">
                <label for="endTime" class="form-label">Data e Hora de Fim</label>
                <input
                  type="datetime-local"
                  class="form-control"
                  id="endTime"
                  v-model="form.endTime"
                  required
                >
              </div>
              <div v-if="showEditModal" class="mb-3">
                <div class="form-check">
                  <input
                    class="form-check-input"
                    type="checkbox"
                    id="isAvailable"
                    v-model="form.isAvailable"
                  >
                  <label class="form-check-label" for="isAvailable">
                    Disponível
                  </label>
                </div>
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button 
              type="button" 
              class="btn btn-secondary" 
              @click="closeModals"
            >
              Cancelar
            </button>
            <button 
              type="button" 
              class="btn btn-primary"
              @click="handleSubmit"
              :disabled="schedulesStore.loading"
            >
              <span v-if="schedulesStore.loading" class="spinner-border spinner-border-sm me-2"></span>
              {{ showCreateModal ? 'Criar' : 'Salvar' }}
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
import { useAuthStore } from '@/stores/auth'
import { useSchedulesStore } from '@/stores/schedules'

export default {
  name: 'Schedules',
  components: {
    AppLayout
  },
  setup() {
    const authStore = useAuthStore()
    const schedulesStore = useSchedulesStore()
    
    const showCreateModal = ref(false)
    const showEditModal = ref(false)
    const editingSchedule = ref(null)
    
    const filters = reactive({
      date: '',
      status: ''
    })
    
    const form = reactive({
      startTime: '',
      endTime: '',
      isAvailable: true
    })

    const filteredSchedules = computed(() => {
      let filtered = schedulesStore.schedules

      if (filters.date) {
        const filterDate = new Date(filters.date)
        filtered = filtered.filter(schedule => {
          const scheduleDate = new Date(schedule.startTime)
          return scheduleDate.toDateString() === filterDate.toDateString()
        })
      }

      if (filters.status) {
        const isAvailable = filters.status === 'available'
        filtered = filtered.filter(schedule => schedule.isAvailable === isAvailable)
      }

      return filtered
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

    const applyFilters = () => {
    }

    const clearFilters = () => {
      filters.date = ''
      filters.status = ''
    }

    const editSchedule = (schedule) => {
      editingSchedule.value = schedule
      form.startTime = new Date(schedule.startTime).toISOString().slice(0, 16)
      form.endTime = new Date(schedule.endTime).toISOString().slice(0, 16)
      form.isAvailable = schedule.isAvailable
      showEditModal.value = true
    }

    const deleteSchedule = async (id) => {
      if (confirm('Tem certeza que deseja excluir este agendamento?')) {
        const result = await schedulesStore.deleteSchedule(id)
        if (!result.success) {
          alert(result.message)
        }
      }
    }

    const handleSubmit = async () => {
      if (!form.startTime || !form.endTime) {
        alert('Preencha todos os campos')
        return
      }

      const scheduleData = {
        startTime: new Date(form.startTime),
        endTime: new Date(form.endTime)
      }

      if (showEditModal.value) {
        scheduleData.id = editingSchedule.value.id
        scheduleData.isAvailable = form.isAvailable
        
        const result = await schedulesStore.updateSchedule(scheduleData)
        if (result.success) {
          closeModals()
        } else {
          alert(result.message)
        }
      } else {
        const result = await schedulesStore.createSchedule(scheduleData)
        if (result.success) {
          closeModals()
        } else {
          alert(result.message)
        }
      }
    }

    const closeModals = () => {
      showCreateModal.value = false
      showEditModal.value = false
      editingSchedule.value = null
      form.startTime = ''
      form.endTime = ''
      form.isAvailable = true
    }

    onMounted(() => {
      schedulesStore.fetchSchedules()
    })

    return {
      authStore,
      schedulesStore,
      showCreateModal,
      showEditModal,
      filters,
      form,
      filteredSchedules,
      formatDate,
      formatTime,
      applyFilters,
      clearFilters,
      editSchedule,
      deleteSchedule,
      handleSubmit,
      closeModals
    }
  }
}
</script>
