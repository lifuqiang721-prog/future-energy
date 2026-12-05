<template>
  <!-- 场景切换 tab：01-04 四个场景，对应首页的四种能量模式 -->
  <div class="scene-tabs" role="tablist" aria-label="场景切换">
    <span class="scene-tabs-label">SCENES</span>
    <button
      v-for="(item, index) in scenes"
      :key="item.name"
      class="scene-tab"
      :class="{ selected: modelValue === index }"
      :aria-pressed="modelValue === index"
      role="tab"
      @click="select(index)"
    >
      {{ item.label }}
    </button>
  </div>
</template>

<script setup>
// props：modelValue 是当前选中的场景编号（v-model 的固定写法）
// emits：update:modelValue 是 v-model 要求发出的事件，父组件的 v-model 靠它更新
const props = defineProps({
  modelValue: { type: Number, default: 0 },
})
const emit = defineEmits(['update:modelValue'])

const scenes = [
  { label: '01', name: 'ENERGY CORE' },
  { label: '02', name: 'MOLECULAR NETWORK' },
  { label: '03', name: 'ENERGY FLOW' },
  { label: '04', name: 'SUSTAINABLE FUTURE' },
]

const select = (index) => {
  emit('update:modelValue', index)
}

// 把场景名也暴露给父组件用（父组件用 scenes[scene].name 显示标题）
defineExpose({ scenes })
</script>

<style scoped>
.scene-tabs {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}
.scene-tabs-label {
  font-size: 9px;
  letter-spacing: 0.1em;
  writing-mode: vertical-rl;
  transform: rotate(180deg);
  color: #8d9cbf;
}
.scene-tab {
  width: 34px;
  height: 34px;
  border: 1px solid rgba(194, 215, 255, 0.24);
  border-radius: 50%;
  background: #08112777;
  color: #b4c8eb;
  font-size: 10px;
  cursor: pointer;
  transition: 0.25s;
}
.scene-tab.selected {
  background: #f0f5ff;
  color: #091429;
  box-shadow: 0 0 25px #70adff60;
  border-color: #fff;
}
@media (max-width: 700px) {
  .scene-tabs {
    flex-direction: row;
  }
  .scene-tabs-label {
    writing-mode: horizontal-tb;
    transform: none;
  }
}
</style>
