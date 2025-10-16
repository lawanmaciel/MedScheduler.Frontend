import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/services/api'

export const useSchedulesStore = defineStore('schedules', () => {
  const schedules = ref([])
  const loading = ref(false)
  const error = ref(null)

  const fetchSchedules = async () => {
    loading.value = true
    error.value = null
    try {
      const response = await api.get('/v1/doctor/schedule/all')
      schedules.value = response.data
    } catch (err) {
      error.value = err.response?.data?.message || 'Erro ao carregar agendamentos'
    } finally {
      loading.value = false
    }
  }

  const createSchedule = async (scheduleData) => {
    loading.value = true
    error.value = null
    try {
      await api.post('/v1/doctor/schedule/create', scheduleData)
      await fetchSchedules()
      return { success: true }
    } catch (err) {
      error.value = err.response?.data?.message || 'Erro ao criar agendamento'
      return { success: false, message: error.value }
    } finally {
      loading.value = false
    }
  }

  const updateSchedule = async (scheduleData) => {
    loading.value = true
    error.value = null
    try {
      await api.put('/v1/doctor/schedule/update', scheduleData)
      await fetchSchedules()
      return { success: true }
    } catch (err) {
      error.value = err.response?.data?.message || 'Erro ao atualizar agendamento'
      return { success: false, message: error.value }
    } finally {
      loading.value = false
    }
  }

  const deleteSchedule = async (id) => {
    loading.value = true
    error.value = null
    try {
      await api.delete(`/v1/doctor/schedule/${id}`)
      await fetchSchedules()
      return { success: true }
    } catch (err) {
      error.value = err.response?.data?.message || 'Erro ao excluir agendamento'
      return { success: false, message: error.value }
    } finally {
      loading.value = false
    }
  }

  const getScheduleById = async (id) => {
    try {
      const response = await api.get(`/v1/doctor/schedule/${id}`)
      return response.data
    } catch (err) {
      return null
    }
  }

  return {
    schedules,
    loading,
    error,
    fetchSchedules,
    createSchedule,
    updateSchedule,
    deleteSchedule,
    getScheduleById
  }
})
