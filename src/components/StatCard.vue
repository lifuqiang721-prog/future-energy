<template>
  <!-- 统计卡片：标题和数值都用 slot 传，首页和列表页都能复用 -->
  <div class="stat-card">
    <div class="stat-title">
      <!-- 具名 slot：title，放卡片标题 -->
      <slot name="title"></slot>
    </div>
    <div class="stat-value">
      <!-- 具名 slot：value，放卡片数值 -->
      <slot name="value"></slot>
    </div>
    <!-- 默认 slot：有额外内容时放在这里，没有就空着 -->
    <div class="stat-extra"><slot></slot></div>
  </div>
</template>

<script setup>
// 这个组件没有 props，全靠 slot 传内容，父组件想放什么就放什么
</script>

<style scoped>
.stat-card {
  padding: 22px;
  border: 1px solid rgba(194, 215, 255, 0.24);
  border-radius: 16px;
  background: linear-gradient(140deg, #264e9230, #030b1d);
}
.stat-title {
  font-size: 12px;
  letter-spacing: 0.14em;
  color: #91b5ff;
  margin-bottom: 10px;
}
.stat-value {
  font-size: 32px;
  font-weight: 300;
  color: #f1f5ff;
}
.stat-extra {
  margin-top: 8px;
  font-size: 12px;
  color: #a6b5d0;
}
</style>
