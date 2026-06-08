<template>
  <div class="search-box">
    <el-tabs v-model="searchType" class="search-tabs">
      <el-tab-pane label="机票" name="flight" />
      <el-tab-pane label="酒店" name="hotel" />
    </el-tabs>

    <div v-if="searchType === 'flight'" class="search-form">
      <div class="form-row">
        <div class="form-group">
          <label>出发地</label>
          <el-select-v2
            v-model="flightForm.from"
            :options="cityOptions"
            placeholder="选择出发城市"
            filterable
            clearable
            style="width: 100%"
          />
        </div>
        <el-button circle class="swap-btn" @click="swapCities">
          <el-icon><Switch /></el-icon>
        </el-button>
        <div class="form-group">
          <label>目的地</label>
          <el-select-v2
            v-model="flightForm.to"
            :options="cityOptions"
            placeholder="选择目的城市"
            filterable
            clearable
            style="width: 100%"
          />
        </div>
        <div class="form-group">
          <label>出发日期</label>
          <el-date-picker
            v-model="flightForm.departDate"
            type="date"
            placeholder="选择日期"
            :disabled-date="disabledDate"
            style="width: 100%"
            value-format="YYYY-MM-DD"
          />
        </div>
        <div class="form-group">
          <label>返程日期</label>
          <el-date-picker
            v-model="flightForm.returnDate"
            type="date"
            placeholder="可选"
            :disabled-date="disabledDate"
            style="width: 100%"
            value-format="YYYY-MM-DD"
          />
        </div>
        <div class="form-group passengers">
          <label>乘机人</label>
          <el-popover trigger="click" width="280">
            <template #reference>
              <el-button style="width: 100%; justify-content: space-between">
                <span>{{ passengerText }}</span>
                <el-icon><ArrowDown /></el-icon>
              </el-button>
            </template>
            <div class="passenger-selector">
              <div class="passenger-row">
                <div>
                  <div class="label">成人</div>
                  <div class="sub">12岁及以上</div>
                </div>
                <el-input-number v-model="flightForm.adults" :min="1" :max="9" />
              </div>
              <div class="passenger-row">
                <div>
                  <div class="label">儿童</div>
                  <div class="sub">2-11岁</div>
                </div>
                <el-input-number v-model="flightForm.children" :min="0" :max="8" />
              </div>
              <div class="passenger-row">
                <div>
                  <div class="label">婴儿</div>
                  <div class="sub">2岁以下</div>
                </div>
                <el-input-number v-model="flightForm.infants" :min="0" :max="flightForm.adults" />
              </div>
            </div>
          </el-popover>
        </div>
        <div class="form-group search-btn-wrap">
          <label>&nbsp;</label>
          <el-button type="primary" size="large" class="search-btn" @click="searchFlights">
            <el-icon><Search /></el-icon>
            搜索机票
          </el-button>
        </div>
      </div>
    </div>

    <div v-else class="search-form">
      <div class="form-row">
        <div class="form-group city-wide">
          <label>目的地</label>
          <el-select-v2
            v-model="hotelForm.city"
            :options="cityOptions"
            placeholder="选择城市"
            filterable
            clearable
            style="width: 100%"
          />
        </div>
        <div class="form-group">
          <label>入住</label>
          <el-date-picker
            v-model="hotelForm.checkIn"
            type="date"
            placeholder="入住日期"
            :disabled-date="disabledDate"
            style="width: 100%"
            value-format="YYYY-MM-DD"
          />
        </div>
        <div class="form-group">
          <label>退房</label>
          <el-date-picker
            v-model="hotelForm.checkOut"
            type="date"
            placeholder="退房日期"
            :disabled-date="disabledDateAfterCheckIn"
            style="width: 100%"
            value-format="YYYY-MM-DD"
          />
        </div>
        <div class="form-group">
          <label>房间数</label>
          <el-input-number v-model="hotelForm.rooms" :min="1" :max="8" style="width: 100%" />
        </div>
        <div class="form-group search-btn-wrap">
          <label>&nbsp;</label>
          <el-button type="primary" size="large" class="search-btn" @click="searchHotels">
            <el-icon><Search /></el-icon>
            搜索酒店
          </el-button>
        </div>
      </div>
    </div>

    <div v-if="searchStore.recentSearches.length" class="recent-searches">
      <span class="label">最近搜索：</span>
      <span
        v-for="(item, idx) in searchStore.recentSearches.slice(0, 5)"
        :key="idx"
        class="tag"
        @click="applyRecent(item)"
      >
        {{ item.type === 'flight' ? item.from + '→' + item.to : item.hotelCity }} {{ item.departDate || item.checkIn }}
      </span>
      <span class="clear" @click="searchStore.clearRecentSearches">清除</span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useSearchStore } from '../stores/search'
import { airports } from '../data/mockFlights'

const router = useRouter()
const searchStore = useSearchStore()
const searchType = ref('flight')

const cityOptions = airports.map(a => ({ value: a.city, label: `${a.city} (${a.code})` }))

const flightForm = ref({
  from: '北京',
  to: '上海',
  departDate: formatDate(1),
  returnDate: '',
  adults: 1,
  children: 0,
  infants: 0
})

const hotelForm = ref({
  city: '上海',
  checkIn: formatDate(1),
  checkOut: formatDate(3),
  rooms: 1
})

const passengerText = computed(() => {
  const f = flightForm.value
  return `${f.adults}成人${f.children ? ' ' + f.children + '儿童' : ''}${f.infants ? ' ' + f.infants + '婴儿' : ''}`
})

function formatDate(offsetDays) {
  const d = new Date()
  d.setDate(d.getDate() + offsetDays)
  return d.toISOString().split('T')[0]
}

function disabledDate(date) {
  return date < new Date(new Date().setHours(0, 0, 0, 0))
}

function disabledDateAfterCheckIn(date) {
  if (!hotelForm.value.checkIn) return disabledDate(date)
  return date <= new Date(hotelForm.value.checkIn)
}

function swapCities() {
  const temp = flightForm.value.from
  flightForm.value.from = flightForm.value.to
  flightForm.value.to = temp
}

function searchFlights() {
  if (!flightForm.value.from || !flightForm.value.to || !flightForm.value.departDate) {
    ElMessage.warning('请填写完整的搜索信息')
    return
  }
  searchStore.setSearchParams({
    type: 'flight',
    ...flightForm.value
  })
  router.push('/flights')
}

function searchHotels() {
  if (!hotelForm.value.city || !hotelForm.value.checkIn || !hotelForm.value.checkOut) {
    ElMessage.warning('请填写完整的搜索信息')
    return
  }
  searchStore.setSearchParams({
    type: 'hotel',
    ...hotelForm.value
  })
  router.push('/hotels')
}

function applyRecent(item) {
  if (item.type === 'flight') {
    searchType.value = 'flight'
    Object.assign(flightForm.value, item)
    searchFlights()
  } else {
    searchType.value = 'hotel'
    Object.assign(hotelForm.value, item)
    searchHotels()
  }
}
</script>

<style scoped lang="scss">
.search-box {
  background: #fff;
  border-radius: 16px;
  padding: 24px 32px 16px;
  box-shadow: 0 4px 24px rgba(0,0,0,0.08);
  :deep(.search-tabs .el-tabs__header) { margin-bottom: 20px; }
}
.search-form {
  .form-row {
    display: flex;
    align-items: flex-end;
    gap: 12px;
    flex-wrap: wrap;
  }
  .form-group {
    flex: 1;
    min-width: 140px;
    label {
      display: block;
      font-size: 12px;
      color: #909399;
      margin-bottom: 6px;
    }
    &.city-wide { flex: 1.5; }
    &.passengers { min-width: 160px; }
    &.search-btn-wrap {
      flex: 0 0 auto;
      .search-btn {
        width: 140px;
        height: 40px;
        font-size: 15px;
        font-weight: 600;
        border-radius: 8px;
      }
    }
  }
  .swap-btn {
    margin-bottom: 2px;
    color: #909399;
    &:hover { color: #0066FF; }
  }
}
.passenger-selector {
  .passenger-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8px 0;
    border-bottom: 1px solid #f0f0f0;
    &:last-child { border-bottom: none; }
    .label { font-size: 14px; font-weight: 500; }
    .sub { font-size: 12px; color: #999; margin-top: 2px; }
  }
}
.recent-searches {
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px dashed #e4e7ed;
  font-size: 13px;
  .label { color: #909399; }
  .tag {
    display: inline-block;
    padding: 2px 10px;
    margin: 0 6px;
    background: #f0f5ff;
    color: #0066FF;
    border-radius: 12px;
    cursor: pointer;
    font-size: 12px;
    &:hover { background: #e0ebff; }
  }
  .clear {
    color: #909399;
    cursor: pointer;
    margin-left: 8px;
    font-size: 12px;
    &:hover { color: #f56c6c; }
  }
}
</style>
