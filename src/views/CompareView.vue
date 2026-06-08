<template>
  <div class="compare-view">
    <h1 class="page-title">收藏对比</h1>

    <div v-if="!flightFavorites.length && !hotelFavorites.length" class="empty">
      <el-empty description="暂无收藏，去搜索结果页添加心仪方案吧">
        <el-button type="primary" @click="$router.push('/')">去搜索</el-button>
      </el-empty>
    </div>

    <template v-if="flightFavorites.length">
      <h2 class="section-title">机票方案对比</h2>
      <div class="compare-table-wrapper">
        <table class="compare-table">
          <thead>
            <tr>
              <th style="width: 120px">对比项</th>
              <th v-for="f in flightFavorites" :key="f.id">
                <div class="item-header">
                  <span>{{ f.airline.name }}</span>
                  <el-button text size="small" @click="favoritesStore.removeFavorite(f.id, 'flight')">
                    <el-icon><Close /></el-icon>
                  </el-button>
                </div>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="label">航班号</td>
              <td v-for="f in flightFavorites" :key="f.id">{{ f.flightNo }}</td>
            </tr>
            <tr>
              <td class="label">出发</td>
              <td v-for="f in flightFavorites" :key="f.id">
                <div>{{ f.departTime }}</div>
                <div class="sub">{{ f.from.airport }}</div>
              </td>
            </tr>
            <tr>
              <td class="label">到达</td>
              <td v-for="f in flightFavorites" :key="f.id">
                <div>{{ f.arriveTime }}</div>
                <div class="sub">{{ f.to.airport }}</div>
              </td>
            </tr>
            <tr>
              <td class="label">飞行时长</td>
              <td v-for="f in flightFavorites" :key="f.id">{{ f.duration }}</td>
            </tr>
            <tr>
              <td class="label">经停</td>
              <td v-for="f in flightFavorites" :key="f.id">
                {{ f.stops === 0 ? '直飞' : f.stops + '次经停' }}
              </td>
            </tr>
            <tr>
              <td class="label">最低价</td>
              <td v-for="f in flightFavorites" :key="f.id" class="price">
                ¥{{ f.lowestPrice }}
              </td>
            </tr>
            <tr>
              <td class="label">各平台报价</td>
              <td v-for="f in flightFavorites" :key="f.id">
                <div v-for="p in f.prices.slice(0, 3)" :key="p.platform" class="price-row">
                  <span>{{ p.platform }}</span>
                  <span :class="{ best: p.price === f.lowestPrice }">¥{{ p.price }}</span>
                </div>
              </td>
            </tr>
            <tr>
              <td class="label">操作</td>
              <td v-for="f in flightFavorites" :key="f.id">
                <el-button type="primary" size="small" @click="bookFlight(f)">预订</el-button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>

    <template v-if="hotelFavorites.length">
      <h2 class="section-title" style="margin-top: 40px">酒店方案对比</h2>
      <div class="compare-table-wrapper">
        <table class="compare-table">
          <thead>
            <tr>
              <th style="width: 120px">对比项</th>
              <th v-for="h in hotelFavorites" :key="h.id">
                <div class="item-header">
                  <span>{{ h.name }}</span>
                  <el-button text size="small" @click="favoritesStore.removeFavorite(h.id, 'hotel')">
                    <el-icon><Close /></el-icon>
                  </el-button>
                </div>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="label">星级</td>
              <td v-for="h in hotelFavorites" :key="h.id">
                <el-rate :model-value="h.star" disabled />
              </td>
            </tr>
            <tr>
              <td class="label">评分</td>
              <td v-for="h in hotelFavorites" :key="h.id">{{ h.score }}分</td>
            </tr>
            <tr>
              <td class="label">距离</td>
              <td v-for="h in hotelFavorites" :key="h.id">距市中心 {{ h.distance }}</td>
            </tr>
            <tr>
              <td class="label">设施</td>
              <td v-for="h in hotelFavorites" :key="h.id">
                <el-tag v-for="a in h.amenities.slice(0, 4)" :key="a" size="small" class="amenity-tag">{{ a }}</el-tag>
              </td>
            </tr>
            <tr>
              <td class="label">最低价</td>
              <td v-for="h in hotelFavorites" :key="h.id" class="price">
                ¥{{ h.lowestPrice }}
              </td>
            </tr>
            <tr>
              <td class="label">操作</td>
              <td v-for="h in hotelFavorites" :key="h.id">
                <el-button type="primary" size="small" @click="bookHotel(h)">预订</el-button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useFavoritesStore } from '../stores/favorites'

const router = useRouter()
const favoritesStore = useFavoritesStore()

const flightFavorites = computed(() => favoritesStore.flightFavorites)
const hotelFavorites = computed(() => favoritesStore.hotelFavorites)

function bookFlight(f) {
  router.push({ path: `/booking/flight/${f.id}`, query: { platform: f.prices[0].platform, price: f.lowestPrice } })
}

function bookHotel(h) {
  router.push({ path: `/booking/hotel/${h.id}`, query: { platform: h.prices[0].platform, price: h.lowestPrice } })
}
</script>

<style scoped lang="scss">
.compare-view {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}
.page-title { font-size: 24px; font-weight: 700; margin-bottom: 20px; }
.section-title { font-size: 18px; font-weight: 600; margin-bottom: 16px; }
.empty { padding: 60px 0; }
.compare-table-wrapper { overflow-x: auto; }
.compare-table {
  width: 100%;
  border-collapse: collapse;
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
  th, td {
    padding: 12px 16px;
    border: 1px solid #f0f0f0;
    text-align: center;
    min-width: 160px;
  }
  th {
    background: #f8f9fa;
    font-size: 13px;
    font-weight: 600;
    .item-header {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
    }
  }
  td {
    font-size: 13px;
    .sub { color: #909399; font-size: 11px; margin-top: 2px; }
    &.label {
      background: #fafafa;
      font-weight: 600;
      color: #606266;
      text-align: left;
    }
    &.price {
      font-size: 18px;
      font-weight: 700;
      color: #f56c6c;
    }
    .price-row {
      display: flex;
      justify-content: space-between;
      padding: 2px 0;
      .best { color: #f56c6c; font-weight: 700; }
    }
    .amenity-tag { margin: 2px; }
  }
}
</style>
