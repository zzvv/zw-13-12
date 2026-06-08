import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useOrdersStore = defineStore('orders', () => {
  const orders = ref(JSON.parse(localStorage.getItem('orders') || '[]'))

  const addOrder = (order) => {
    const newOrder = {
      ...order,
      id: 'ORD' + Date.now().toString(36).toUpperCase(),
      status: '待支付',
      createTime: new Date().toISOString()
    }
    orders.value.unshift(newOrder)
    persist()
    return newOrder
  }

  const payOrder = (id) => {
    const order = orders.value.find(o => o.id === id)
    if (order) {
      order.status = '已支付'
      order.payTime = new Date().toISOString()
      persist()
    }
  }

  const cancelOrder = (id) => {
    const order = orders.value.find(o => o.id === id)
    if (order) {
      order.status = '已取消'
      persist()
    }
  }

  const persist = () => {
    localStorage.setItem('orders', JSON.stringify(orders.value))
  }

  return { orders, addOrder, payOrder, cancelOrder }
})
