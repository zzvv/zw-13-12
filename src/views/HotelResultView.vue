<template>
  <div class="result-view">
    <div class="search-summary">
      <div class="summary-inner">
        <div class="route-info">
          <h2>{{ searchStore.searchParams.city }} 酒店</h2>
          <p>{{ searchStore.searchParams.checkIn }} 至 {{ searchStore.searchParams.checkOut }} · {{ total }} 家酒店</p>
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
          <el-slider v-model="searchStore.hotelFilters.priceRange" range :max="3000" :step="50" />
          <div class="price-label">¥{{ searchStore.hotelFilters.priceRange[0] }} - ¥{{ searchStore.hotelFilters.priceRange[1] }}</div>
        </div>

        <div class="filter-block">
          <h4>星级</h4>
          <el-checkbox-group v-model="searchStore.hotelFilters.starLevels">
            <el-checkbox v-for="s in [5, 4, 3, 2]" :key="s" :label="s">
              <el-rate :model-value="s" disabled />
            </el-checkbox>
          </el-checkbox-group>
        </div>

        <div class="filter-block">
          <h4>设施</h4>
          <el-checkbox-group v-model="searchStore.hotelFilters.amenities">
            <el-checkbox v-for="a in amenityOptions" :key="a" :label="a" />
          </el-checkbox-group>
        </div>

        <div class="filter-block">
          <h4>评分</h4>
          <el-checkbox-group v-model="searchStore.hotelFilters.scores">
            <el-checkbox label="4.5">4.5分以上</el-checkbox>
            <el-checkbox label="4.0">4.0分以上</el-checkbox>
            <el-checkbox label="3.5">3.5分以上</el-checkbox>
          </el-checkbox-group>
        </div>
      </aside>

      <div class="result-list">
        <div class="sort-bar">
          <el-radio-group v-model="searchStore.sortBy" size="small">
            <el-radio-button label="recommend">智能推荐</el-radio-button>
            <el-radio-button label="price_asc">价格从低到高</el-radio-button>
            <el-radio-button label="score_desc">评分从高到低</el-radio-button>
            <el-radio-button label="distance">距离市中心</el-radio-button>
          </el-radio-group>
        </div>

        <div v-if="loading" class="loading">
          <el-skeleton :rows="5" animated />
        </div>

        <HotelCard v-for="hotel in filteredHotels" :key="hotel.id" :hotel="hotel" />

        <el-empty v-if="!loading && filteredHotels.length === 0" description="暂无符合条件的酒店" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useSearchStore } from '../stores/search'
import { generateHotels } from '../data/mockHotels'
import SearchBox from '../components/SearchBox.vue'
import HotelCard from '../components/HotelCard.vue'

const searchStore = useSearchStore()
const loading = ref(false)
const showSearch = ref(false)
const hotels = ref([])
const total = ref(0)

const amenityOptions = ['免费WiFi', '免费停车', '健身房', '游泳池', 'SPA', '餐厅', '接送机']

function loadHotels() {
  loading.value = true
  setTimeout(() => {
    hotels.value = generateHotels(searchStore.searchParams.city)
    total.value = hotels.value.length
    loading.value = false
  }, 600)
}

onMounted(loadHotels)
watch(() => searchStore.searchParams, loadHotels, { deep: true })

const filteredHotels = computed(() => {
  let result = [...hotels.value]
  const f = searchStore.hotelFilters

  if (f.starLevels.length) {
    result = result.filter(item => f.starLevels.includes(item.star))
  }
  result = result.filter(item => {
    const p = item.lowestPrice
    return p >= f.priceRange[0] && p <= f.priceRange[1]
  })
  if (f.amenities.length) {
    result = result.filter(item => f.amenities.every(a => item.amenities.includes(a)))
  }
  if (f.scores.length) {
    const minScore = Math.min(...f.scores.map(Number))
    result = result.filter(item => item.score >= minScore)
  }

  const sort = searchStore.sortBy
  if (sort === 'price_asc') result.sort((a, b) => a.lowestPrice - b.lowestPrice)
  if (sort === 'score_desc') result.sort((a, b) => b.score - a.score)
  if (sort === 'distance') result.sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance))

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
    h2 { font-size: 20px; font-weight: 700; }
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
