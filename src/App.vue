<template>
  <div class="app">
    <!-- 顶部导航：router-link 跳页面，active 样式表示当前页 -->
    <header class="top-nav">
      <router-link to="/" class="logo">
        <svg viewBox="0 0 50 50" fill="none" stroke="#f2f7ff" stroke-width="2.5" class="logo-svg">
          <circle cx="25" cy="25" r="20" />
          <path d="M16 13a15 15 0 1 0 18 0M25 8v11m0 12v11" />
          <circle cx="25" cy="25" r="4" fill="#f2f7ff" />
        </svg>
        <span>ENERGY / 未来能源</span>
      </router-link>

      <!-- 手机上点汉堡按钮展开/收起导航 -->
      <button class="nav-toggle" aria-label="展开导航" :aria-expanded="navOpen" @click="navOpen = !navOpen">
        {{ navOpen ? '×' : '☰' }}
      </button>

      <nav class="nav-links" :class="{ open: navOpen }">
        <router-link to="/" exact-active-class="active" @click="navOpen = false">首页</router-link>
        <router-link to="/devices" active-class="active" @click="navOpen = false">设备管理</router-link>
        <router-link to="/cases" active-class="active" @click="navOpen = false">应用案例</router-link>
        <router-link to="/sustainability" active-class="active" @click="navOpen = false">可持续未来</router-link>
      </nav>
    </header>

    <!-- 路由出口：当前路由对应的页面显示在这里 -->
    <main class="main">
      <router-view />
    </main>

    <footer class="app-footer">
      <span>ENERGY / FUTURE LAB</span>
      <span>Concept website · 创意演示</span>
      <router-link to="/">BACK TO TOP ↑</router-link>
    </footer>
  </div>
</template>

<script setup>
import { ref } from 'vue'

// 手机导航是否展开
const navOpen = ref(false)
</script>

<style scoped>
.app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
.top-nav {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 4%;
  background: rgba(3, 4, 11, 0.9);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(194, 215, 255, 0.24);
}
.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 14px;
  letter-spacing: 0.08em;
  color: #eff4ff;
  white-space: nowrap;
}
.logo-svg {
  width: 32px;
  height: 32px;
}
.nav-toggle {
  display: none;
  background: none;
  border: 1px solid rgba(194, 215, 255, 0.24);
  border-radius: 8px;
  color: #eff4ff;
  font-size: 18px;
  width: 38px;
  height: 38px;
  cursor: pointer;
}
.nav-links {
  display: flex;
  gap: 6px;
}
.nav-links a {
  padding: 8px 16px;
  border-radius: 100px;
  font-size: 13px;
  color: #a1afc9;
  border: 1px solid transparent;
}
.nav-links a:hover {
  color: #eff4ff;
  border-color: rgba(194, 215, 255, 0.24);
}
.nav-links a.active {
  color: #eff4ff;
  background: #17366d90;
  border-color: #94bfff;
}
.main {
  flex: 1;
}
.app-footer {
  padding: 24px 7%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  border-top: 1px solid rgba(194, 215, 255, 0.24);
  color: #8d9dbb;
  font-size: 12px;
}
.app-footer a {
  color: #8d9dbb;
}
@media (max-width: 700px) {
  .nav-toggle {
    display: block;
  }
  .nav-links {
    display: none;
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    flex-direction: column;
    background: #050a19;
    padding: 12px 4% 16px;
    border-bottom: 1px solid rgba(194, 215, 255, 0.24);
  }
  .nav-links.open {
    display: flex;
  }
  .app-footer {
    flex-wrap: wrap;
  }
}
</style>
