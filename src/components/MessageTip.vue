<template>
  <!-- 提示条：成功绿色、失败红色、普通蓝色，v-if 控制显示 -->
  <div v-if="message" class="message-tip" :class="`message-tip-${type}`" role="status">
    {{ message }}
  </div>
</template>

<script setup>
// props：type 提示类型（success 成功 / error 失败 / info 普通），message 提示文字
const props = defineProps({
  type: { type: String, default: 'info' },
  message: { type: String, default: '' },
})
</script>

<style scoped>
.message-tip {
  padding: 10px 14px;
  border-radius: 8px;
  font-size: 13px;
  margin-bottom: 16px;
}
.message-tip-success {
  background: #1d3a24;
  color: #8ee6a0;
  border: 1px solid #2f6b3d;
}
.message-tip-error {
  background: #3d1d20;
  color: #f3a3a3;
  border: 1px solid #6b2f35;
}
.message-tip-info {
  background: #12294f;
  color: #a9c2f0;
  border: 1px solid #2c4d85;
}
</style>
