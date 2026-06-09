import { defineStore } from 'pinia'
import { ref } from 'vue'

export const ORDER_STATUS = {
  PENDING_PAY: '待支付',
  PAID: '已支付',
  TICKETED: '已出票',
  CHECKED_IN: '已入住',
  REFUNDING: '退款中',
  REFUNDED: '已退款',
  CANCELLED: '已取消'
}

const STATUS_TRANSITIONS = {
  flight: {
    [ORDER_STATUS.PENDING_PAY]: [ORDER_STATUS.PAID, ORDER_STATUS.CANCELLED],
    [ORDER_STATUS.PAID]: [ORDER_STATUS.TICKETED, ORDER_STATUS.REFUNDING],
    [ORDER_STATUS.TICKETED]: [ORDER_STATUS.REFUNDING],
    [ORDER_STATUS.REFUNDING]: [ORDER_STATUS.REFUNDED],
    [ORDER_STATUS.CANCELLED]: [],
    [ORDER_STATUS.REFUNDED]: [],
    [ORDER_STATUS.CHECKED_IN]: []
  },
  hotel: {
    [ORDER_STATUS.PENDING_PAY]: [ORDER_STATUS.PAID, ORDER_STATUS.CANCELLED],
    [ORDER_STATUS.PAID]: [ORDER_STATUS.CHECKED_IN, ORDER_STATUS.REFUNDING],
    [ORDER_STATUS.CHECKED_IN]: [ORDER_STATUS.REFUNDING],
    [ORDER_STATUS.REFUNDING]: [ORDER_STATUS.REFUNDED],
    [ORDER_STATUS.CANCELLED]: [],
    [ORDER_STATUS.REFUNDED]: [],
    [ORDER_STATUS.TICKETED]: []
  }
}

const STATUS_HINTS = {
  flight: {
    [ORDER_STATUS.PENDING_PAY]: '请在30分钟内完成支付，超时订单将自动取消',
    [ORDER_STATUS.PAID]: '支付成功，预计30分钟内出票，请耐心等待',
    [ORDER_STATUS.TICKETED]: '出票成功，请在航班起飞前2小时到达机场办理值机',
    [ORDER_STATUS.REFUNDING]: '退款申请已提交，预计1-3个工作日内原路退回',
    [ORDER_STATUS.REFUNDED]: '退款已完成，请注意查收',
    [ORDER_STATUS.CANCELLED]: '订单已取消',
    [ORDER_STATUS.CHECKED_IN]: ''
  },
  hotel: {
    [ORDER_STATUS.PENDING_PAY]: '请在30分钟内完成支付，超时订单将自动取消',
    [ORDER_STATUS.PAID]: '支付成功，预计1小时内确认入住信息，请耐心等待',
    [ORDER_STATUS.CHECKED_IN]: '入住成功，祝您入住愉快',
    [ORDER_STATUS.REFUNDING]: '退款申请已提交，预计3-7个工作日内原路退回',
    [ORDER_STATUS.REFUNDED]: '退款已完成，请注意查收',
    [ORDER_STATUS.CANCELLED]: '订单已取消',
    [ORDER_STATUS.TICKETED]: ''
  }
}

export const getStatusHint = (type, status) => {
  return STATUS_HINTS[type]?.[status] || ''
}

export const canTransition = (type, currentStatus, targetStatus) => {
  const valid = STATUS_TRANSITIONS[type]?.[currentStatus] || []
  return valid.includes(targetStatus)
}

export const getTerminalStatus = (type) => {
  return type === 'flight'
    ? [ORDER_STATUS.TICKETED, ORDER_STATUS.REFUNDED, ORDER_STATUS.CANCELLED]
    : [ORDER_STATUS.CHECKED_IN, ORDER_STATUS.REFUNDED, ORDER_STATUS.CANCELLED]
}

export const isTerminalStatus = (type, status) => {
  return getTerminalStatus(type).includes(status)
}

export const useOrdersStore = defineStore('orders', () => {
  const orders = ref(JSON.parse(localStorage.getItem('orders') || '[]'))

  const addOrder = (order) => {
    const newOrder = {
      ...order,
      id: 'ORD' + Date.now().toString(36).toUpperCase(),
      status: ORDER_STATUS.PENDING_PAY,
      createTime: new Date().toISOString(),
      statusHistory: [
        { status: ORDER_STATUS.PENDING_PAY, time: new Date().toISOString() }
      ]
    }
    orders.value.unshift(newOrder)
    persist()
    return newOrder
  }

  const payOrder = (id) => {
    const order = orders.value.find(o => o.id === id)
    if (order && canTransition(order.type, order.status, ORDER_STATUS.PAID)) {
      order.status = ORDER_STATUS.PAID
      order.payTime = new Date().toISOString()
      order.statusHistory.push({ status: ORDER_STATUS.PAID, time: order.payTime })
      persist()
      return true
    }
    return false
  }

  const cancelOrder = (id) => {
    const order = orders.value.find(o => o.id === id)
    if (order && canTransition(order.type, order.status, ORDER_STATUS.CANCELLED)) {
      order.status = ORDER_STATUS.CANCELLED
      order.cancelTime = new Date().toISOString()
      order.statusHistory.push({ status: ORDER_STATUS.CANCELLED, time: order.cancelTime })
      persist()
      return true
    }
    return false
  }

  const confirmFlightTicket = (id) => {
    const order = orders.value.find(o => o.id === id)
    if (order && order.type === 'flight' && canTransition(order.type, order.status, ORDER_STATUS.TICKETED)) {
      order.status = ORDER_STATUS.TICKETED
      order.ticketTime = new Date().toISOString()
      order.ticketNo = 'TK' + Date.now().toString(36).toUpperCase()
      order.statusHistory.push({ status: ORDER_STATUS.TICKETED, time: order.ticketTime })
      persist()
      return true
    }
    return false
  }

  const confirmHotelCheckIn = (id) => {
    const order = orders.value.find(o => o.id === id)
    if (order && order.type === 'hotel' && canTransition(order.type, order.status, ORDER_STATUS.CHECKED_IN)) {
      order.status = ORDER_STATUS.CHECKED_IN
      order.checkInTime = new Date().toISOString()
      order.statusHistory.push({ status: ORDER_STATUS.CHECKED_IN, time: order.checkInTime })
      persist()
      return true
    }
    return false
  }

  const applyRefund = (id) => {
    const order = orders.value.find(o => o.id === id)
    if (order && canTransition(order.type, order.status, ORDER_STATUS.REFUNDING)) {
      order.status = ORDER_STATUS.REFUNDING
      order.refundApplyTime = new Date().toISOString()
      order.statusHistory.push({ status: ORDER_STATUS.REFUNDING, time: order.refundApplyTime })
      persist()
      return true
    }
    return false
  }

  const confirmRefund = (id) => {
    const order = orders.value.find(o => o.id === id)
    if (order && canTransition(order.type, order.status, ORDER_STATUS.REFUNDED)) {
      order.status = ORDER_STATUS.REFUNDED
      order.refundTime = new Date().toISOString()
      order.statusHistory.push({ status: ORDER_STATUS.REFUNDED, time: order.refundTime })
      persist()
      return true
    }
    return false
  }

  const advanceOrderStatus = (id) => {
    const order = orders.value.find(o => o.id === id)
    if (!order) return false
    if (order.type === 'flight') {
      if (order.status === ORDER_STATUS.PAID) return confirmFlightTicket(id)
      if (order.status === ORDER_STATUS.TICKETED) return applyRefund(id)
      if (order.status === ORDER_STATUS.REFUNDING) return confirmRefund(id)
    } else {
      if (order.status === ORDER_STATUS.PAID) return confirmHotelCheckIn(id)
      if (order.status === ORDER_STATUS.CHECKED_IN) return applyRefund(id)
      if (order.status === ORDER_STATUS.REFUNDING) return confirmRefund(id)
    }
    return false
  }

  const persist = () => {
    localStorage.setItem('orders', JSON.stringify(orders.value))
  }

  return {
    orders,
    addOrder,
    payOrder,
    cancelOrder,
    confirmFlightTicket,
    confirmHotelCheckIn,
    applyRefund,
    confirmRefund,
    advanceOrderStatus
  }
})
