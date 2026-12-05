<template>
  <div class="page">
    <h1 class="page-title">{{ isEdit ? '编辑设备' : '新增设备' }}</h1>
    <p class="page-sub">{{ isEdit ? `正在编辑：${formData.name}` : '填写设备信息，提交前会做格式校验。' }}</p>

    <MessageTip :type="tipType" :message="tipText" />

    <!-- 新增和编辑共用一个表单组件 -->
    <DeviceForm ref="formRef" :model-value="formData" @submit="onSubmit" @cancel="goBack" />

    <div class="form-extra">
      <el-button @click="onReset">重置</el-button>
      <el-button @click="goBack">返回列表</el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useDeviceStore } from '../stores/deviceStore'
import DeviceForm from '../components/DeviceForm.vue'
import MessageTip from '../components/MessageTip.vue'

const route = useRoute()
const router = useRouter()
const store = useDeviceStore()

// 是不是编辑页：路由带了 id 就是编辑，没带就是新增
const isEdit = computed(() => route.name === 'DeviceEdit')
const formRef = ref(null)

// 空表单：新增时用这份默认值
const blankForm = () => ({
  code: '',
  name: '',
  type: '',
  status: '运行中',
  powerKw: 1000,
  efficiency: 80,
  location: '',
  installDate: '',
  description: '',
})

const formData = ref(blankForm())
const tipType = ref('info')
const tipText = ref('')

// 按路由 id 取设备：编辑时从 store 里找，找不到就提示并回列表
const loadFormData = async () => {
  if (store.devices.length === 0) {
    await store.fetchDevices()
  }
  if (isEdit.value) {
    const device = store.getById(Number(route.params.id))
    if (device) {
      // 对象扩展运算符 {...}：复制一份给表单，改表单不直接动 store 里的数据
      formData.value = { ...device }
    } else {
      ElMessage.warning('设备不存在，已返回设备列表')
      router.push('/devices')
    }
  } else {
    formData.value = blankForm()
  }
}

// watch 路由参数：从编辑 A 设备直接跳到编辑 B 设备时，表单跟着换
watch(
  () => route.params.id,
  () => loadFormData(),
)

onMounted(loadFormData)

// 提交：表单校验通过后才到这里
const onSubmit = async (payload) => {
  if (isEdit.value) {
    await store.updateDevice(Number(route.params.id), payload)
    ElMessage.success('设备已更新')
    tipText.value = '设备已更新。'
  } else {
    await store.createDevice(payload)
    ElMessage.success('设备已新增')
    tipText.value = '设备已新增。'
  }
  tipType.value = 'success'
  router.push('/devices')
}

const onReset = () => {
  formRef.value?.resetForm()
}

const goBack = () => router.push('/devices')
</script>

<style scoped>
.form-extra {
  display: flex;
  gap: 10px;
  margin-top: 8px;
  margin-left: 100px;
}
</style>
