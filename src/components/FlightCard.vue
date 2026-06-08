<template>
  <div class="flight-card">
    <div class="card-main">
      <div class="airline-info">
        <img :src="flight.airline.logo" class="airline-logo" />
        <div>
          <div class="airline-name">{{ flight.airline.name }}</div>
          <div class="flight-no">{{ flight.flightNo }} · {{ flight.aircraft }}</div>
        </div>
      </div>

      <div class="time-info">
        <div class="time-block">
          <div class="time">{{ flight.departTime }}</div>
          <div class="airport">{{ flight.from.airport }}</div>
        </div>
        <div class="duration">
          <div class="line">
            <span v-if="flight.stops > 0" class="stop-dot">{{ flight.stops }}经停</span>
          </div>
          <div class="text">{{ flight.duration }}</div>
        </div>
        <div class="time-block">
          <div class="time">{{ flight.arriveTime }}</div>
          <div class="airport">{{ flight.to.airport }}</div>
        </div>
      </div>

      <div class="meta-info">
        <div class="baggage"><el-icon><Suitcase /></el-icon> 托运{{ flight.baggage }}</div>
        <div class="on-time">准点率 {{ flight.onTimeRate }}</div>
      </div>

      <div class="price-section">
        <PriceCompareBar v-model:selectedPlatform="selectedPlatform" :prices="flight.prices" @select="onSelect" />
        <div class="actions">
          <el-button :type="isFav ? 'warning' : 'default'" circle @click="toggleFav">
            <el-icon><Star :filled="isFav" /></el-icon>
          </el-button>
          <el-button type="primary" @click="book">预订</el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useFavoritesStore } from '../stores/favorites'
import PriceCompareBar from './PriceCompareBar.vue'

const props = defineProps({ flight: Object })
const router = useRouter()
const favoritesStore = useFavoritesStore()
const selectedPlatform = ref(props.flight.prices[0]?.platform)

const isFav = computed(() => favoritesStore.isFavorite(props.flight.id, 'flight'))

function toggleFav() {
  favoritesStore.toggleFavorite({ ...props.flight, type: 'flight' })
}

function onSelect(platform) {
  selectedPlatform.value = platform
}

function book() {
  const price = props.flight.prices.find(p => p.platform === selectedPlatform.value)
  router.push({
    path: `/booking/flight/${props.flight.id}`,
    query: { platform: selectedPlatform.value, price: price?.price }
  })
}
</script>

<style scoped lang="scss">
.flight-card {
  background: #fff;
  border-radius: 12px;
  padding: 20px 24px;
  margin-bottom: 16px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
  border: 1px solid #f0f0f0;
  &:hover { box-shadow: 0 4px 16px rgba(0,0,0,0.08); }
  .card-main {
    display: grid;
    grid-template-columns: 180px 1fr 140px 320px;
    gap: 20px;
    align-items: center;
  }
  .airline-info {
    display: flex;
    align-items: center;
    gap: 10px;
    .airline-logo { width: 32px; height: 32px; border-radius: 4px; }
    .airline-name { font-size: 14px; font-weight: 600; }
    .flight-no { font-size: 12px; color: #909399; }
  }
  .time-info {
    display: flex;
    align-items: center;
    gap: 16px;
    .time-block {
      text-align: center;
      .time { font-size: 22px; font-weight: 700; color: #1a1a2e; }
      .airport { font-size: 12px; color: #909399; margin-top: 2px; }
    }
    .duration {
      flex: 1;
      text-align: center;
      .line {
        height: 1px;
        background: #d9d9d9;
        position: relative;
        margin: 8px 0;
        .stop-dot {
          position: absolute;
          left: 50%;
          top: 50%;
          transform: translate(-50%, -50%);
          background: #fff;
          padding: 0 8px;
          font-size: 11px;
          color: #f56c6c;
          white-space: nowrap;
        }
      }
      .text { font-size: 12px; color: #909399; }
    }
  }
  .meta-info {
    font-size: 12px;
    color: #909399;
    line-height: 1.8;
    .el-icon { margin-right: 4px; vertical-align: middle; }
  }
  .price-section {
    .actions {
      display: flex;
      gap: 8px;
      margin-top: 10px;
      justify-content: flex-end;
    }
  }
}
@media (max-width: 1100px) {
  .flight-card .card-main { grid-template-columns: 1fr; gap: 12px; }
}
</style>
