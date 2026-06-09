<template>
  <div class="order-view">
    <h1 class="page-title">订单中心</h1>

    <div v-if="!ordersStore.orders.length" class="empty">
      <el-empty description="暂无订单">
        <el-button type="primary" @click="$router.push('/')">去预订</el-button>
      </el-empty>
    </div>

    <div v-else class="order-list">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="全部订单" name="all" />
        <el-tab-pane label="待支付" name="pending" />
        <el-tab-pane label="已支付" name="paid" />
        <el-tab-pane label="处理中" name="processing" />
        <el-tab-pane label="退款中" name="refunding" />
        <el-tab-pane label="已完成" name="done" />
        <el-tab-pane label="已取消/已退款" name="cancelled" />
      </el-tabs>

      <div v-for="order in filteredOrders" :key="order.id" class="order-card">
        <div class="order-header">
          <div class="order-meta">
            <span class="order-id">{{ order.id }}</span>
            <span class="order-time">{{ formatTime(order.createTime) }}</span>
          </div>
          <el-tag :type="statusType(order.status)">{{ order.status }}</el-tag>
        </div>

        <div v-if="getStatusHint(order)" class="order-hint">
          <el-icon color="#0066FF" class="hint-icon"><InfoFilled /></el-icon>
          <span>{{ getStatusHint(order) }}</span>
        </div>

        <div class="order-body">
          <div class="order-icon">
            <el-icon size="28" color="#0066FF"><Tickets v-if="order.type === 'flight'" /><OfficeBuilding v-else /></el-icon>
          </div>
          <div class="order-info">
            <div class="order-name">{{ order.itemName }}</div>
            <div class="order-detail">预订平台: {{ order.platform }}</div>
            <div class="order-detail" v-if="order.passenger">{{ order.type === 'flight' ? '乘机人' : '入住人' }}: {{ order.passenger.name }}</div>
            <div class="order-detail" v-if="order.ticketNo">票号: {{ order.ticketNo }}</div>
          </div>
          <div class="order-price">
            <span class="amount">¥{{ order.price }}</span>
          </div>
        </div>

        <div class="order-actions">
          <el-button v-if="order.status === '待支付'" type="primary" size="small" @click="pay(order.id)">立即支付</el-button>
          <el-button v-if="order.status === '待支付'" size="small" @click="cancel(order.id)">取消订单</el-button>

          <el-button v-if="order.type === 'flight' && order.status === '已支付'" type="success" size="small" @click="advance(order.id)">模拟出票</el-button>
          <el-button v-if="order.type === 'hotel' && order.status === '已支付'" type="success" size="small" @click="advance(order.id)">模拟确认入住</el-button>

          <el-button v-if="['已支付', '已出票', '已入住'].includes(order.status)" type="danger" size="small" @click="applyRefund(order.id)">申请退款</el-button>

          <el-button v-if="order.status === '退款中'" type="warning" size="small" @click="confirmRefund(order.id)">模拟退款完成</el-button>

          <el-button v-if="isTerminal(order)" size="small" disabled>已完成</el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useOrdersStore, ORDER_STATUS, getStatusHint as getHint, isTerminalStatus } from '../stores/orders'

const ordersStore = useOrdersStore()
const activeTab = ref('all')

const filteredOrders = computed(() => {
  if (activeTab.value === 'all') return ordersStore.orders
  if (activeTab.value === 'pending') return ordersStore.orders.filter(o => o.status === ORDER_STATUS.PENDING_PAY)
  if (activeTab.value === 'paid') return ordersStore.orders.filter(o => o.status === ORDER_STATUS.PAID)
  if (activeTab.value === 'processing') return ordersStore.orders.filter(o => o.status === ORDER_STATUS.TICKETED || o.status === ORDER_STATUS.CHECKED_IN)
  if (activeTab.value === 'refunding') return ordersStore.orders.filter(o => o.status === ORDER_STATUS.REFUNDING)
  if (activeTab.value === 'done') return ordersStore.orders.filter(o =>
    (o.type === 'flight' && o.status === ORDER_STATUS.TICKETED) ||
    (o.type === 'hotel' && o.status === ORDER_STATUS.CHECKED_IN)
  )
  if (activeTab.value === 'cancelled') return ordersStore.orders.filter(o =>
    o.status === ORDER_STATUS.CANCELLED || o.status === ORDER_STATUS.REFUNDED
  )
  return ordersStore.orders
})

function statusType(status) {
  if (status === ORDER_STATUS.PENDING_PAY) return 'warning'
  if (status === ORDER_STATUS.PAID) return 'primary'
  if (status === ORDER_STATUS.TICKETED || status === ORDER_STATUS.CHECKED_IN) return 'success'
  if (status === ORDER_STATUS.REFUNDING) return 'warning'
  if (status === ORDER_STATUS.REFUNDED || status === ORDER_STATUS.CANCELLED) return 'info'
  return ''
}

function getStatusHint(order) {
  return getHint(order.type, order.status)
}

function isTerminal(order) {
  return isTerminalStatus(order.type, order.status)
}

function formatTime(t) {
  if (!t) return ''
  const d = new Date(t)
  return `${d.getFullYear()}-${(d.getMonth()+1).toString().padStart(2,'0')}-${d.getDate().toString().padStart(2,'0')} ${d.getHours().toString().padStart(2,'0')}:${d.getMinutes().toString().padStart(2,'0')}`
}

function pay(id) {
  if (ordersStore.payOrder(id)) {
    ElMessage.success('支付成功')
  }
}

function cancel(id) {
  ElMessageBox.confirm('确定要取消该订单吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '再想想',
    type: 'warning'
  }).then(() => {
    if (ordersStore.cancelOrder(id)) {
      ElMessage.info('订单已取消')
    }
  }).catch(() => {})
}

function advance(id) {
  if (ordersStore.advanceOrderStatus(id)) {
    ElMessage.success('状态已更新')
  }
}

function applyRefund(id) {
  ElMessageBox.confirm('确定要申请退款吗？退款可能会产生一定手续费。', '提示', {
    confirmButtonText: '确定申请',
    cancelButtonText: '再想想',
    type: 'warning'
  }).then(() => {
    if (ordersStore.applyRefund(id)) {
      ElMessage.success('退款申请已提交')
    }
  }).catch(() => {})
}

function confirmRefund(id) {
  if (ordersStore.confirmRefund(id)) {
    ElMessage.success('退款已完成')
  }
}
</script>

<style scoped lang="scss">
.order-view {
  max-width: 900px;
  margin: 0 auto;
  padding: 20px;
}
.page-title { font-size: 24px; font-weight: 700; margin-bottom: 20px; }
.empty { padding: 60px 0; }
.order-list { margin-top: 16px; }
.order-card {
  background: #fff;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 16px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
  .order-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-bottom: 12px;
    border-bottom: 1px solid #f0f0f0;
    margin-bottom: 12px;
    .order-meta {
      display: flex;
      gap: 12px;
      align-items: center;
      .order-id { font-size: 13px; color: #606266; font-weight: 600; }
      .order-time { font-size: 12px; color: #909399; }
    }
  }
  .order-hint {
    display: flex;
    align-items: center;
    gap: 8px;
    background: #ecf5ff;
    color: #0066FF;
    padding: 10px 14px;
    border-radius: 8px;
    font-size: 13px;
    margin-bottom: 14px;
    .hint-icon { flex-shrink: 0; }
  }
  .order-body {
    display: flex;
    gap: 16px;
    align-items: center;
    .order-icon {
      width: 48px; height: 48px;
      background: #f0f5ff;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .order-info {
      flex: 1;
      .order-name { font-size: 16px; font-weight: 600; }
      .order-detail { font-size: 12px; color: #909399; margin-top: 4px; }
    }
    .order-price {
      .amount { font-size: 20px; font-weight: 700; color: #f56c6c; }
    }
  }
  .order-actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 12px;
    padding-top: 12px;
    border-top: 1px solid #f0f0f0;
  }
}
</style>
