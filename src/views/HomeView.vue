<template>
  <div class="home-view">
    <div class="hero-section">
      <div class="hero-bg">
        <div class="hero-content">
          <h1>机票酒店一站式比价</h1>
          <p>聚合全网最优价格，为您省心省钱</p>
          <SearchBox class="home-search" />
        </div>
      </div>
    </div>

    <div class="section popular-routes">
      <h2 class="section-title">
        <el-icon><Ticket /></el-icon>
        热门航线
      </h2>
      <div class="route-cards">
        <div v-for="route in popularRoutes" :key="route.from + route.to" class="route-card" @click="quickSearch(route)">
          <div class="route-cities">
            <span class="city">{{ route.from }}</span>
            <el-icon class="arrow"><Right /></el-icon>
            <span class="city">{{ route.to }}</span>
          </div>
          <div class="route-price">
            <span class="from">起</span>
            <span class="price">¥{{ route.price }}</span>
          </div>
        </div>
      </div>
    </div>

    <div class="section popular-hotels">
      <h2 class="section-title">
        <el-icon><OfficeBuilding /></el-icon>
        热门酒店目的地
      </h2>
      <div class="city-cards">
        <div v-for="city in popularCities" :key="city.name" class="city-card" @click="quickHotel(city)">
          <div class="city-bg" :style="{ background: city.color }">
            <div class="city-name">{{ city.name }}</div>
            <div class="city-count">{{ city.count }} 家酒店</div>
            <div class="city-price">起 ¥{{ city.price }}</div>
          </div>
        </div>
      </div>
    </div>

    <div class="section features">
      <h2 class="section-title">为什么选择我们</h2>
      <div class="feature-grid">
        <div class="feature-item">
          <el-icon size="40" color="#0066FF"><PriceTag /></el-icon>
          <h3>全网比价</h3>
          <p>聚合7+主流平台价格，一目了然</p>
        </div>
        <div class="feature-item">
          <el-icon size="40" color="#0066FF"><Timer /></el-icon>
          <h3>实时更新</h3>
          <p>价格变动秒级同步，不错过优惠</p>
        </div>
        <div class="feature-item">
          <el-icon size="40" color="#0066FF"><Collection /></el-icon>
          <h3>收藏对比</h3>
          <p>多方案并排对比，决策更清晰</p>
        </div>
        <div class="feature-item">
          <el-icon size="40" color="#0066FF"><Lock /></el-icon>
          <h3>安全保障</h3>
          <p>直连官方渠道，预订安全有保障</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useSearchStore } from '../stores/search'
import SearchBox from '../components/SearchBox.vue'

const router = useRouter()
const searchStore = useSearchStore()

const popularRoutes = [
  { from: '北京', to: '上海', price: 380 },
  { from: '上海', to: '成都', price: 520 },
  { from: '广州', to: '北京', price: 450 },
  { from: '深圳', to: '西安', price: 410 },
  { from: '杭州', to: '广州', price: 360 },
  { from: '成都', to: '昆明', price: 280 }
]

const popularCities = [
  { name: '上海', count: 2450, price: 189, color: 'linear-gradient(135deg, #667eea, #764ba2)' },
  { name: '北京', count: 3120, price: 159, color: 'linear-gradient(135deg, #f093fb, #f5576c)' },
  { name: '三亚', count: 890, price: 299, color: 'linear-gradient(135deg, #4facfe, #00f2fe)' },
  { name: '成都', count: 1680, price: 129, color: 'linear-gradient(135deg, #43e97b, #38f9d7)' },
  { name: '杭州', count: 1320, price: 169, color: 'linear-gradient(135deg, #fa709a, #fee140)' },
  { name: '西安', count: 980, price: 139, color: 'linear-gradient(135deg, #a8edea, #fed6e3)' }
]

function quickSearch(route) {
  const d = new Date(); d.setDate(d.getDate() + 3)
  const dateStr = d.toISOString().split('T')[0]
  searchStore.setSearchParams({ type: 'flight', from: route.from, to: route.to, departDate: dateStr, adults: 1, children: 0, infants: 0 })
  router.push('/flights')
}

function quickHotel(city) {
  const d1 = new Date(); d1.setDate(d1.getDate() + 3)
  const d2 = new Date(); d2.setDate(d2.getDate() + 5)
  searchStore.setSearchParams({ type: 'hotel', city: city.name, checkIn: d1.toISOString().split('T')[0], checkOut: d2.toISOString().split('T')[0], rooms: 1 })
  router.push('/hotels')
}
</script>

<style scoped lang="scss">
.home-view { padding-bottom: 40px; }
.hero-section {
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
  padding: 60px 20px 80px;
  .hero-content {
    max-width: 900px;
    margin: 0 auto;
    text-align: center;
    color: #fff;
    h1 { font-size: 40px; font-weight: 700; margin-bottom: 12px; }
    p { font-size: 16px; color: #a0aec0; margin-bottom: 32px; }
  }
  .home-search { max-width: 900px; margin: 0 auto; }
}
.section {
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 20px 0;
}
.section-title {
  font-size: 22px;
  font-weight: 700;
  color: #1a1a2e;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 8px;
  .el-icon { color: #0066FF; }
}
.route-cards {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 16px;
}
.route-card {
  background: #fff;
  border-radius: 12px;
  padding: 16px;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
  border: 1px solid #f0f0f0;
  transition: all 0.2s;
  &:hover { transform: translateY(-4px); box-shadow: 0 8px 24px rgba(0,0,0,0.1); }
  .route-cities {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    margin-bottom: 10px;
    .city { font-size: 15px; font-weight: 600; }
    .arrow { color: #c0c4cc; font-size: 12px; }
  }
  .route-price {
    text-align: center;
    .from { font-size: 12px; color: #909399; }
    .price { font-size: 22px; font-weight: 700; color: #f56c6c; }
  }
}
.city-cards {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 16px;
}
.city-card {
  cursor: pointer;
  border-radius: 12px;
  overflow: hidden;
  transition: transform 0.2s;
  &:hover { transform: translateY(-4px); }
  .city-bg {
    height: 160px;
    padding: 20px;
    color: #fff;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    .city-name { font-size: 20px; font-weight: 700; }
    .city-count { font-size: 12px; opacity: 0.9; margin-top: 4px; }
    .city-price { font-size: 14px; font-weight: 600; margin-top: 4px; }
  }
}
.feature-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
}
.feature-item {
  background: #fff;
  border-radius: 12px;
  padding: 28px;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
  h3 { font-size: 16px; font-weight: 600; margin: 12px 0 6px; }
  p { font-size: 13px; color: #909399; }
}
@media (max-width: 900px) {
  .route-cards, .city-cards, .feature-grid { grid-template-columns: repeat(2, 1fr); }
}
</style>
