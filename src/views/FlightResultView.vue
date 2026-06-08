<template>
  <div class="result-view">
    <div class="search-summary">
      <div class="summary-inner">
        <div class="route-info">
          <h2>{{ searchStore.searchParams.from }} <el-icon><Right /></el-icon> {{ searchStore.searchParams.to }}</h2>
          <p>{{ searchStore.searchParams.departDate }} · {{ total }} 个航班</p>
        </div>
        <el-button @click="showSearch = !showSearch">
          <el-icon><Edit /></el-icon>
          修改搜索
        </el-button>
      </div>
      <SearchBox v-if="showSearch" class="inline-search" />
    </div>

    <div class="result-body">
      <aside class="filter-panel">
        <h3>筛选</h3>

        <div class="filter-block">
          <h4>价格区间</h4>
          <el-slider v-model="searchStore.flightFilters.priceRange" range :max="5000" :step="50" />
          <div class="price-label">¥{{ searchStore.flightFilters.priceRange[0] }} - ¥{{ searchStore.flightFilters.priceRange[1] }}</div>
        </div>

        <div class="filter-block">
          <h4>航司</h4>
          <el-checkbox-group v-model="searchStore.flightFilters.airlines">
            <el-checkbox v-for="a in airlines" :key="a.code" :label="a.name" />
          </el-checkbox-group>
        </div>

        <div class="filter-block">
          <h4>中转次数</h4>
          <el-checkbox-group v-model="searchStore.flightFilters.stops">
            <el-checkbox :label="0">直飞</el-checkbox>
            <el-checkbox :label="1">1次中转</el-checkbox>
            <el-checkbox :label="2">2次中转</el-checkbox>
          </el-checkbox-group>
        </div>

        <div class="filter-block">
          <h4>起飞时间</h4>
          <el-checkbox-group v-model="searchStore.flightFilters.departTimeRanges">
            <el-checkbox label="morning">早晨 06:00-12:00</el-checkbox>
            <el-checkbox label="afternoon">下午 12:00-18:00</el-checkbox>
            <el-checkbox label="evening">晚上 18:00-24:00</el-checkbox>
          </el-checkbox-group>
        </div>
      </aside>

      <div class="result-list">
        <div class="sort-bar">
          <el-radio-group v-model="searchStore.sortBy" size="small">
            <el-radio-button label="recommend">智能推荐</el-radio-button>
            <el-radio-button label="price_asc">价格从低到高</el-radio-button>
            <el-radio-button label="duration">飞行时间</el-radio-button>
            <el-radio-button label="depart_time">起飞时间</el-radio-button>
          </el-radio-group>
        </div>

        <div v-if="loading" class="loading">
          <el-skeleton :rows="5" animated />
        </div>

        <FlightCard v-for="flight in filteredFlights" :key="flight.id" :flight="flight" />

        <el-empty v-if="!loading && filteredFlights.length === 0" description="暂无符合条件的航班" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useSearchStore } from '../stores/search'
import { generateFlights, airlines } from '../data/mockFlights'
import SearchBox from '../components/SearchBox.vue'
import FlightCard from '../components/FlightCard.vue'

const searchStore = useSearchStore()
const loading = ref(false)
const showSearch = ref(false)
const flights = ref([])
const total = ref(0)

function loadFlights() {
  loading.value = true
  setTimeout(() => {
    flights.value = generateFlights(
      searchStore.searchParams.from,
      searchStore.searchParams.to,
      searchStore.searchParams.departDate
    )
    total.value = flights.value.length
    loading.value = false
  }, 600)
}

onMounted(loadFlights)
watch(() => searchStore.searchParams, loadFlights, { deep: true })

const filteredFlights = computed(() => {
  let result = [...flights.value]
  const f = searchStore.flightFilters

  if (f.airlines.length) {
    result = result.filter(item => f.airlines.includes(item.airline.name))
  }
  if (f.stops.length) {
    result = result.filter(item => f.stops.includes(item.stops))
  }
  result = result.filter(item => {
    const p = item.lowestPrice
    return p >= f.priceRange[0] && p <= f.priceRange[1]
  })

  if (f.departTimeRanges.length) {
    result = result.filter(item => {
      const h = parseInt(item.departTime.split(':')[0])
      const inMorning = f.departTimeRanges.includes('morning') && h >= 6 && h < 12
      const inAfternoon = f.departTimeRanges.includes('afternoon') && h >= 12 && h < 18
      const inEvening = f.departTimeRanges.includes('evening') && h >= 18
      return inMorning || inAfternoon || inEvening
    })
  }

  const sort = searchStore.sortBy
  if (sort === 'price_asc') result.sort((a, b) => a.lowestPrice - b.lowestPrice)
  if (sort === 'duration') result.sort((a, b) => a.durationMinutes - b.durationMinutes)
  if (sort === 'depart_time') result.sort((a, b) => a.departTime.localeCompare(b.departTime))

  return result
})
</script>

<style scoped lang="scss">
.result-view { padding: 20px 0; }
.search-summary {
  max-width: 1200px;
  margin: 0 auto 20px;
  padding: 0 20px;
  .summary-inner {
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: #fff;
    border-radius: 12px;
    padding: 16px 24px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.04);
    h2 { font-size: 20px; font-weight: 700; display: flex; align-items: center; gap: 8px; }
    p { color: #909399; font-size: 13px; margin-top: 4px; }
  }
  .inline-search { margin-top: 12px; }
}
.result-body {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  display: grid;
  grid-template-columns: 260px 1fr;
  gap: 20px;
}
.filter-panel {
  background: #fff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
  height: fit-content;
  position: sticky;
  top: 80px;
  h3 { font-size: 16px; font-weight: 700; margin-bottom: 16px; }
  .filter-block {
    margin-bottom: 20px;
    padding-bottom: 16px;
    border-bottom: 1px solid #f0f0f0;
    &:last-child { border-bottom: none; }
    h4 { font-size: 13px; font-weight: 600; margin-bottom: 10px; color: #606266; }
    .price-label { font-size: 12px; color: #909399; margin-top: 4px; }
  }
}
.sort-bar { margin-bottom: 16px; }
.loading { padding: 20px; background: #fff; border-radius: 12px; }
@media (max-width: 900px) {
  .result-body { grid-template-columns: 1fr; }
  .filter-panel { position: static; }
}
</style>
