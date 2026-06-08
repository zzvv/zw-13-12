<template>
  <div class="hotel-card">
    <div class="hotel-image">
      <el-carousel height="180px" indicator-position="none">
        <el-carousel-item v-for="(img, idx) in hotel.images" :key="idx">
          <img :src="img" class="hotel-img" />
        </el-carousel-item>
      </el-carousel>
      <div class="hotel-tags">
        <span v-for="tag in hotel.tags.slice(0, 2)" :key="tag" class="tag">{{ tag }}</span>
      </div>
    </div>
    <div class="hotel-info">
      <div class="info-header">
        <h3 class="name">{{ hotel.name }}</h3>
        <div class="stars">
          <el-icon v-for="i in hotel.star" :key="i" color="#F7BA2A"><StarFilled /></el-icon>
        </div>
      </div>
      <div class="score-row">
        <el-rate :model-value="hotel.score" disabled show-score text-color="#ff9900" />
        <span class="reviews">{{ hotel.reviewCount }} 条评价</span>
        <span class="distance">距市中心 {{ hotel.distance }}</span>
      </div>
      <div class="address">{{ hotel.address }}</div>
      <div class="amenities">
        <span v-for="a in hotel.amenities.slice(0, 5)" :key="a" class="amenity">{{ a }}</span>
      </div>
    </div>
    <div class="hotel-price">
      <PriceCompareBar v-model:selectedPlatform="selectedPlatform" :prices="hotel.prices" @select="onSelect" />
      <div class="actions">
        <el-button :type="isFav ? 'warning' : 'default'" circle @click="toggleFav">
          <el-icon><Star :filled="isFav" /></el-icon>
        </el-button>
        <el-button type="primary" @click="book">预订</el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useFavoritesStore } from '../stores/favorites'
import PriceCompareBar from './PriceCompareBar.vue'

const props = defineProps({ hotel: Object })
const router = useRouter()
const favoritesStore = useFavoritesStore()
const selectedPlatform = ref(props.hotel.prices[0]?.platform)

const isFav = computed(() => favoritesStore.isFavorite(props.hotel.id, 'hotel'))

function toggleFav() {
  favoritesStore.toggleFavorite({ ...props.hotel, type: 'hotel' })
}

function onSelect(platform) {
  selectedPlatform.value = platform
}

function book() {
  const price = props.hotel.prices.find(p => p.platform === selectedPlatform.value)
  router.push({
    path: `/booking/hotel/${props.hotel.id}`,
    query: { platform: selectedPlatform.value, price: price?.price }
  })
}
</script>

<style scoped lang="scss">
.hotel-card {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  display: grid;
  grid-template-columns: 260px 1fr 320px;
  margin-bottom: 16px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
  border: 1px solid #f0f0f0;
  &:hover { box-shadow: 0 4px 16px rgba(0,0,0,0.08); }
  .hotel-image {
    position: relative;
    .hotel-img { width: 100%; height: 100%; object-fit: cover; }
    .hotel-tags {
      position: absolute;
      top: 8px;
      left: 8px;
      display: flex;
      gap: 4px;
      .tag {
        background: rgba(0,0,0,0.6);
        color: #fff;
        font-size: 11px;
        padding: 2px 8px;
        border-radius: 4px;
      }
    }
  }
  .hotel-info {
    padding: 16px 20px;
    .info-header {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 6px;
      .name { font-size: 16px; font-weight: 600; margin: 0; }
    }
    .score-row {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 8px;
      font-size: 12px;
      color: #909399;
    }
    .address {
      font-size: 12px;
      color: #606266;
      margin-bottom: 10px;
    }
    .amenities {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      .amenity {
        font-size: 11px;
        padding: 2px 8px;
        background: #f5f7fa;
        color: #606266;
        border-radius: 4px;
      }
    }
  }
  .hotel-price {
    padding: 16px 20px;
    border-left: 1px solid #f0f0f0;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    .actions {
      display: flex;
      gap: 8px;
      margin-top: 10px;
      justify-content: flex-end;
    }
  }
}
@media (max-width: 1100px) {
  .hotel-card { grid-template-columns: 1fr; }
  .hotel-image { height: 200px; }
}
</style>
