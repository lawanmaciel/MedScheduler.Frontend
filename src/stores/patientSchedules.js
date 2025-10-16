import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/services/api'
import { useAuthStore } from './auth'

export const usePatientSchedulesStore = defineStore('patientSchedules', () => {
  const availableSchedules = ref([])
  const mySchedules = ref([])
  const loading = ref(false)
  const error = ref(null)

  const fetchAvailableSchedules = async () => {
    loading.value = true
    error.value = null
    try {
      const response = await api.get('/v1/patient/schedules/available')
      availableSchedules.value = response.data
    } catch (err) {
      error.value = err.response?.data?.message || 'Erro ao carregar agendamentos disponíveis'
    } finally {
      loading.value = false
    }
  }

  const bookSchedule = async (scheduleId) => {
    loading.value = true
    error.value = null
    try {
      await api.post('/v1/patient/schedules/create', {
        doctorScheduleId: scheduleId
      })
      
      await fetchAvailableSchedules()
      await fetchMySchedules()
      return { success: true }
    } catch (err) {
      error.value = err.response?.data?.message || 'Erro ao agendar consulta'
      return { success: false, message: error.value }
    } finally {
      loading.value = false
    }
  }

  const fetchMySchedules = async () => {
    loading.value = true
    error.value = null
    try {
      const response = await api.get('/v1/patient/schedules/my')
      mySchedules.value = response.data
    } catch (err) {
      error.value = err.response?.data?.message || 'Erro ao carregar meus agendamentos'
    } finally {
      loading.value = false
    }
  }

  const cancelSchedule = async (scheduleId) => {
    loading.value = true
    error.value = null
    try {
      await api.delete(`/v1/patient/schedules/${scheduleId}`)
      
      await fetchAvailableSchedules()
      await fetchMySchedules()
      return { success: true }
    } catch (err) {
      error.value = err.response?.data?.message || 'Erro ao cancelar agendamento'
      return { success: false, message: error.value }
    } finally {
      loading.value = false
    }
  }

  return {
    availableSchedules,
    mySchedules,
    loading,
    error,
    fetchAvailableSchedules,
    fetchMySchedules,
    bookSchedule,
    cancelSchedule
  }
})
