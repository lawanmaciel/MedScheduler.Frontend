import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'
import './assets/styles/bootstrap-icons.css'
import './assets/styles/main.scss'

import Login from './views/Login.vue'
import Register from './views/Register.vue'
import Dashboard from './views/Dashboard.vue'
import Schedules from './views/Schedules.vue'
import PatientSchedules from './views/PatientSchedules.vue'
import MySchedules from './views/MySchedules.vue'
import Profile from './views/Profile.vue'
import { useAuthStore } from './stores/auth'

const routes = [
  { path: '/', redirect: '/login' },
  { path: '/login', component: Login },
  { path: '/register', component: Register },
  { path: '/dashboard', component: Dashboard, meta: { requiresAuth: true } },
  { path: '/schedules', component: Schedules, meta: { requiresAuth: true, requiresDoctor: true } },
  { path: '/patient-schedules', component: PatientSchedules, meta: { requiresAuth: true } },
  { path: '/my-schedules', component: MySchedules, meta: { requiresAuth: true } },
  { path: '/profile', component: Profile, meta: { requiresAuth: true } }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore()
  const token = localStorage.getItem('token')
  
  if (to.meta.requiresAuth) {
    if (!token) {
      next('/login')
      return
    }
    
    if (!authStore.user && token) {
      try {
        await authStore.loadUser()
      } catch (error) {
        authStore.logout()
        next('/login')
        return
      }
    }
    
    if (to.meta.requiresDoctor && !authStore.isDoctor) {
      next('/dashboard')
      return
    }
  }
  
  if ((to.path === '/login' || to.path === '/register') && authStore.isAuthenticated) {
    next('/dashboard')
    return
  }
  
  next()
})

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)

const initializeAuth = async () => {
  const authStore = useAuthStore()
  const token = localStorage.getItem('token')
  
  if (token) {
    try {
      await authStore.loadUser()
    } catch (error) {
      authStore.logout()
    }
  }
}

initializeAuth().then(() => {
  app.mount('#app')
})
