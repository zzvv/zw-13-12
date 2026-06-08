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
        <el-tab-pane label="已取消" name="cancelled" />
      </el-tabs>

      <div v-for="order in filteredOrders" :key="order.id" class="order-card">
        <div class="order-header">
          <div class="order-meta">
            <span class="order-id">{{ order.id }}</span>
            <span class="order-time">{{ formatTime(order.createTime) }}</span>
          </div>
          <el-tag :type="statusType(order.status)">{{ order.status }}</el-tag>
        </div>

        <div class="order-body">
          <div class="order-icon">
            <el-icon size="28" color="#0066FF"><Tickets v-if="order.type === 'flight'" /><OfficeBuilding v-else /></el-icon>
          </div>
          <div class="order-info">
            <div class="order-name">{{ order.itemName }}</div>
            <div class="order-detail">预订平台: {{ order.platform }}</div>
            <div class="order-detail" v-if="order.passenger">乘机人: {{ order.passenger.name }}</div>
          </div>
          <div class="order-price">
            <span class="amount">¥{{ order.price }}</span>
          </div>
        </div>

        <div class="order-actions">
          <el-button v-if="order.status === '待支付'" type="primary" size="small" @click="pay(order.id)">立即支付</el-button>
          <el-button v-if="order.status === '待支付'" size="small" @click="cancel(order.id)">取消订单</el-button>
          <el-button v-if="order.status === '已支付'" size="small" disabled>已完成</el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useOrdersStore } from '../stores/orders'

const ordersStore = useOrdersStore()
const activeTab = ref('all')

const filteredOrders = computed(() => {
  if (activeTab.value === 'all') return ordersStore.orders
  if (activeTab.value === 'pending') return ordersStore.orders.filter(o => o.status === '待支付')
  if (activeTab.value === 'paid') return ordersStore.orders.filter(o => o.status === '已支付')
  if (activeTab.value === 'cancelled') return ordersStore.orders.filter(o => o.status === '已取消')
  return ordersStore.orders
})

function statusType(status) {
  if (status === '待支付') return 'warning'
  if (status === '已支付') return 'success'
  if (status === '已取消') return 'info'
  return ''
}

function formatTime(t) {
  if (!t) return ''
  const d = new Date(t)
  return `${d.getFullYear()}-${(d.getMonth()+1).toString().padStart(2,'0')}-${d.getDate().toString().padStart(2,'0')} ${d.getHours().toString().padStart(2,'0')}:${d.getMinutes().toString().padStart(2,'0')}`
}

function pay(id) {
  ordersStore.payOrder(id)
  ElMessage.success('支付成功')
}

function cancel(id) {
  ordersStore.cancelOrder(id)
  ElMessage.info('订单已取消')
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
