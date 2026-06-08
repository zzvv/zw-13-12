import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('../views/HomeView.vue')
  },
  {
    path: '/flights',
    name: 'Flights',
    component: () => import('../views/FlightResultView.vue')
  },
  {
    path: '/hotels',
    name: 'Hotels',
    component: () => import('../views/HotelResultView.vue')
  },
  {
    path: '/compare',
    name: 'Compare',
    component: () => import('../views/CompareView.vue')
  },
  {
    path: '/booking/:type/:id',
    name: 'Booking',
    component: () => import('../views/BookingView.vue')
  },
  {
    path: '/orders',
    name: 'Orders',
    component: () => import('../views/OrderView.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
