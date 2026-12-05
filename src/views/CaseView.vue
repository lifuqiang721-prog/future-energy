<template>
  <div class="page">
    <h1 class="page-title">应用案例</h1>
    <p class="page-sub">四个场景的真实落地案例，点击卡片查看详情。数据从接口异步加载。</p>

    <MessageTip :type="tipType" :message="tipText" />

    <div v-loading="loading" class="case-grid">
      <article v-for="item in cases" :key="item.id" class="case-card" @click="openCase(item)">
        <small>0{{ item.scene + 1 }} / {{ item.sceneName }}</small>
        <h3>{{ item.title }}</h3>
        <p>{{ item.desc }}</p>
        <div class="case-tags">
          <el-tag v-for="tag in item.tags" :key="tag" size="small">{{ tag }}</el-tag>
        </div>
        <span class="case-more">查看详情 →</span>
      </article>
    </div>

    <el-empty v-if="!loading && cases.length === 0" description="暂无案例数据" />

    <!-- 案例详情弹窗 -->
    <div v-if="selectedCase" class="modal" @click.self="selectedCase = null">
      <div class="modal-body">
        <div class="modal-head">
          <span class="eyebrow">CASE / 00{{ selectedCase.id }}</span>
          <button class="circle-btn" aria-label="关闭" @click="selectedCase = null">×</button>
        </div>
        <h2 class="modal-title">{{ selectedCase.title }}</h2>
        <p class="modal-text">{{ selectedCase.desc }}</p>
        <p class="modal-text">装机功率：{{ selectedCase.stat.powerKw }} kW，效率：{{ selectedCase.stat.efficiency }}%。</p>
        <div class="case-tags">
          <el-tag v-for="tag in selectedCase.tags" :key="tag">{{ tag }}</el-tag>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getCases } from '../api/cases'
import MessageTip from '../components/MessageTip.vue'

const cases = ref([])
const loading = ref(false)
const selectedCase = ref(null)
const tipType = ref('info')
const tipText = ref('')

// async/await：页面打开时调接口拿案例，失败就提示
const loadCases = async () => {
  loading.value = true
  try {
    cases.value = await getCases()
  } catch (e) {
    tipType.value = 'error'
    tipText.value = '案例加载失败，请刷新页面重试。'
  } finally {
    loading.value = false
  }
}

const openCase = (item) => {
  selectedCase.value = item
}

onMounted(loadCases)
</script>

<style scoped>
.case-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}
.case-card {
  padding: 26px;
  border: 1px solid rgba(194, 215, 255, 0.24);
  border-radius: 22px 6px 22px 22px;
  background: linear-gradient(140deg, #264e9230, #030b1d);
  cursor: pointer;
  transition: 0.3s;
}
.case-card:hover {
  transform: translateY(-4px);
  border-color: #94bfff;
}
.case-card small {
  color: #91b5ff;
  letter-spacing: 0.14em;
}
.case-card h3 {
  margin: 16px 0 8px;
  font-size: 22px;
  font-weight: 400;
}
.case-card p {
  font-size: 13px;
  color: #a6b5d0;
  line-height: 1.8;
}
.case-tags {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-top: 14px;
}
.case-more {
  display: inline-block;
  margin-top: 16px;
  font-size: 13px;
  color: #83b4ff;
}
.modal {
  position: fixed;
  inset: 0;
  z-index: 20;
  background: #020611c9;
  backdrop-filter: blur(18px);
  display: grid;
  place-items: center;
  padding: 25px;
}
.modal-body {
  width: min(760px, 100%);
  max-height: 90vh;
  overflow: auto;
  background: #08142a;
  border: 1px solid rgba(194, 215, 255, 0.24);
  padding: 40px;
  border-radius: 25px;
}
.modal-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.modal-title {
  font-size: 32px;
  font-weight: 300;
}
.modal-text {
  line-height: 1.8;
  color: #adbbd5;
}
@media (max-width: 700px) {
  .case-grid {
    grid-template-columns: 1fr;
  }
  .modal-body {
    padding: 22px;
  }
}
</style>
