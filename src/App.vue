<template>
  <div class="app">
    <el-header class="main-header" height="60px">
      <div class="header-inner">
        <router-link to="/" class="logo">
          <el-icon size="28" color="#0066FF"><Compass /></el-icon>
          <span>旅途比价</span>
        </router-link>
        <nav class="nav-links">
          <router-link to="/" :class="{ active: $route.path === '/' }">首页</router-link>
          <router-link to="/compare" :class="{ active: $route.path === '/compare' }">
            收藏对比
            <el-badge v-if="favoritesStore.favorites.length" :value="favoritesStore.favorites.length" class="nav-badge" />
          </router-link>
          <router-link to="/orders" :class="{ active: $route.path === '/orders' }">订单中心</router-link>
        </nav>
      </div>
    </el-header>
    <main class="main-content">
      <router-view />
    </main>
    <footer class="main-footer">
      <div class="footer-inner">
        <p>旅途比价 - 机票酒店一站式聚合比价平台</p>
        <p class="footer-links">
          <a href="#">关于我们</a>
          <a href="#">联系方式</a>
          <a href="#">隐私政策</a>
          <a href="#">用户协议</a>
        </p>
        <p class="copyright"> 2024 旅途比价 版权所有</p>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { useFavoritesStore } from './stores/favorites'
const favoritesStore = useFavoritesStore()
</script>

<style scoped lang="scss">
.app { min-height: 100vh; display: flex; flex-direction: column; background: #f5f7fa; }
.main-header {
  background: #fff;
  border-bottom: 1px solid #e4e7ed;
  position: sticky;
  top: 0;
  z-index: 100;
  .header-inner {
    max-width: 1200px;
    margin: 0 auto;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 20px;
  }
  .logo {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 20px;
    font-weight: 700;
    color: #0066FF;
    text-decoration: none;
  }
  .nav-links {
    display: flex;
    gap: 32px;
    a {
      color: #606266;
      text-decoration: none;
      font-size: 14px;
      font-weight: 500;
      position: relative;
      &.active { color: #0066FF; }
      &:hover { color: #0066FF; }
    }
    .nav-badge { margin-left: 4px; }
  }
}
.main-content { flex: 1; }
.main-footer {
  background: #1a1a2e;
  color: #a0aec0;
  padding: 40px 20px 20px;
  .footer-inner {
    max-width: 1200px;
    margin: 0 auto;
    text-align: center;
  }
  .footer-links {
    margin: 16px 0;
    a {
      color: #a0aec0;
      text-decoration: none;
      margin: 0 16px;
      font-size: 13px;
      &:hover { color: #fff; }
    }
  }
  .copyright { font-size: 12px; color: #718096; margin-top: 12px; }
}
</style>
