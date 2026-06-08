<template>
  <div class="price-compare-bar">
    <div class="bar-header">
      <span class="lowest">
        <span class="currency">¥</span>
        <span class="amount">{{ lowest }}</span>
      </span>
      <span class="platform-count">{{ prices.length }} 个平台报价</span>
    </div>
    <div class="bar-body">
      <div
        v-for="p in sortedPrices"
        :key="p.platform"
        class="price-item"
        :class="{ lowest: p.price === lowest, selected: selectedPlatform === p.platform }"
        @click="select(p.platform)"
      >
        <div class="platform">{{ p.platform }}</div>
        <div class="price-row">
          <span class="price">¥{{ p.price }}</span>
          <span v-if="p.originalPrice > p.price" class="original">¥{{ p.originalPrice }}</span>
          <span v-if="p.tag" class="tag">{{ p.tag }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  prices: { type: Array, required: true }
})
const emit = defineEmits(['select'])

const sortedPrices = computed(() => [...props.prices].sort((a, b) => a.price - b.price))
const lowest = computed(() => sortedPrices.value[0]?.price || 0)
const selectedPlatform = defineModel('selectedPlatform')

function select(platform) {
  selectedPlatform.value = platform
  emit('select', platform)
}
</script>

<style scoped lang="scss">
.price-compare-bar {
  .bar-header {
    display: flex;
    align-items: baseline;
    gap: 8px;
    margin-bottom: 10px;
    .lowest {
      color: #f56c6c;
      font-weight: 700;
      .currency { font-size: 14px; }
      .amount { font-size: 28px; }
    }
    .platform-count { font-size: 12px; color: #909399; }
  }
  .bar-body {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .price-item {
    padding: 8px 12px;
    border: 1px solid #e4e7ed;
    border-radius: 8px;
    cursor: pointer;
    min-width: 100px;
    transition: all 0.2s;
    &.lowest { border-color: #f56c6c; background: #fff5f5; }
    &.selected { border-color: #0066FF; background: #f0f5ff; box-shadow: 0 0 0 2px rgba(0,102,255,0.1); }
    &:hover { border-color: #0066FF; }
    .platform { font-size: 12px; color: #606266; margin-bottom: 2px; }
    .price-row {
      display: flex;
      align-items: center;
      gap: 6px;
      .price { font-size: 16px; font-weight: 700; color: #f56c6c; }
      .original { font-size: 12px; color: #c0c4cc; text-decoration: line-through; }
      .tag { font-size: 10px; padding: 0 4px; background: #ff4d4f; color: #fff; border-radius: 4px; }
    }
  }
}
</style>
