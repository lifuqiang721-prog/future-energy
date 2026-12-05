<template>
  <!-- 自封装确认弹窗：不用 ElMessageBox，自己写遮罩 + 对话框，答辩时能讲清实现 -->
  <div v-if="visible" class="confirm-mask" @click.self="cancel">
    <div class="confirm-box" role="dialog" aria-modal="true">
      <h3 class="confirm-title">{{ title }}</h3>
      <!-- 默认 slot：父组件把提示文字放在标签中间传进来 -->
      <div class="confirm-body">
        <slot>确定要执行这个操作吗？</slot>
      </div>
      <div class="confirm-actions">
        <el-button @click="cancel">取消</el-button>
        <el-button type="danger" @click="confirm">确定</el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
// props：visible 控制显隐（配合 v-model:visible 用），title 是弹窗标题
// emits：confirm 点了确定 / cancel 点了取消 / update:visible 同步显隐状态
const props = defineProps({
  visible: { type: Boolean, default: false },
  title: { type: String, default: '确认删除' },
})
const emit = defineEmits(['confirm', 'cancel', 'update:visible'])

const close = () => emit('update:visible', false)
const confirm = () => {
  emit('confirm')
  close()
}
const cancel = () => {
  emit('cancel')
  close()
}
</script>

<style scoped>
.confirm-mask {
  position: fixed;
  inset: 0;
  z-index: 100;
  background: rgba(2, 6, 17, 0.8);
  backdrop-filter: blur(8px);
  display: grid;
  place-items: center;
  padding: 20px;
}
.confirm-box {
  width: min(440px, 100%);
  background: #08142a;
  border: 1px solid rgba(194, 215, 255, 0.24);
  border-radius: 16px;
  padding: 28px;
  color: #eff4ff;
}
.confirm-title {
  margin: 0 0 14px;
  font-size: 20px;
  font-weight: 400;
}
.confirm-body {
  color: #adbbd5;
  line-height: 1.8;
  margin-bottom: 22px;
}
.confirm-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
