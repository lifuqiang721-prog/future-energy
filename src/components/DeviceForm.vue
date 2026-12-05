<template>
  <!-- 设备表单：新增和编辑共用，Element Plus 的 el-form + 校验规则 -->
  <el-form ref="formRef" :model="form" :rules="rules" label-width="100px" class="device-form">
    <el-form-item label="设备名称" prop="name">
      <el-input v-model="form.name" placeholder="如：光伏电站-青海格尔木" maxlength="20" show-word-limit />
    </el-form-item>
    <el-form-item label="设备编号" prop="code">
      <el-input v-model="form.code" placeholder="格式：EN-001" />
    </el-form-item>
    <el-form-item label="类型" prop="type">
      <el-select v-model="form.type" placeholder="请选择类型" style="width: 100%">
        <el-option label="光伏" value="光伏" />
        <el-option label="风电" value="风电" />
        <el-option label="储能" value="储能" />
        <el-option label="氢能" value="氢能" />
      </el-select>
    </el-form-item>
    <el-form-item label="运行状态" prop="status">
      <el-select v-model="form.status" placeholder="请选择状态" style="width: 100%">
        <el-option label="运行中" value="运行中" />
        <el-option label="维护中" value="维护中" />
        <el-option label="已停用" value="已停用" />
      </el-select>
    </el-form-item>
    <el-form-item label="功率（kW）" prop="powerKw">
      <el-input-number v-model="form.powerKw" :min="1" :max="100000" :step="100" style="width: 100%" />
    </el-form-item>
    <el-form-item label="效率（%）" prop="efficiency">
      <el-input-number v-model="form.efficiency" :min="0" :max="100" style="width: 100%" />
    </el-form-item>
    <el-form-item label="地点" prop="location">
      <el-input v-model="form.location" placeholder="如：青海格尔木" />
    </el-form-item>
    <el-form-item label="投运日期" prop="installDate">
      <el-date-picker v-model="form.installDate" type="date" value-format="YYYY-MM-DD" placeholder="选择日期" style="width: 100%" />
    </el-form-item>
    <el-form-item label="简介" prop="description">
      <el-input v-model="form.description" type="textarea" :rows="3" placeholder="简单介绍这台设备" maxlength="120" show-word-limit />
    </el-form-item>
    <el-form-item>
      <el-button type="primary" @click="submitForm">提交</el-button>
      <el-button @click="emit('cancel')">取消</el-button>
    </el-form-item>
  </el-form>
</template>

<script setup>
import { reactive, ref, watch } from 'vue'

// props：modelValue 是父组件传进来的设备对象（v-model 的固定写法）
// emits：submit 提交（校验通过后才发）/ cancel 取消
const props = defineProps({
  modelValue: { type: Object, required: true },
})
const emit = defineEmits(['submit', 'cancel'])

const formRef = ref(null)

// 表单内部用一份拷贝，不直接改 props（Vue 不允许子组件直接改 props）
// 对象扩展运算符 {...}：复制对象
const form = reactive({ ...props.modelValue })

// 父组件换了设备（比如从新增切到编辑）时，表单跟着换
watch(
  () => props.modelValue,
  (val) => Object.assign(form, { ...val }),
)

// 校验规则：每条对应任务书“表单录入与校验”的要求
const rules = {
  name: [
    { required: true, message: '请输入设备名称', trigger: 'blur' },
    { min: 2, max: 20, message: '名称为 2 到 20 个字', trigger: 'blur' },
  ],
  code: [
    { required: true, message: '请输入设备编号', trigger: 'blur' },
    // 正则：EN- 开头，后面跟数字，如 EN-001
    { pattern: /^EN-\d+$/, message: '编号格式为 EN-数字，如 EN-001', trigger: 'blur' },
  ],
  type: [{ required: true, message: '请选择类型', trigger: 'change' }],
  status: [{ required: true, message: '请选择运行状态', trigger: 'change' }],
  powerKw: [{ required: true, type: 'number', min: 1, max: 100000, message: '功率为 1 到 100000 kW', trigger: 'blur' }],
  efficiency: [{ required: true, type: 'number', min: 0, max: 100, message: '效率为 0 到 100', trigger: 'blur' }],
  location: [{ required: true, message: '请输入地点', trigger: 'blur' }],
  installDate: [
    { required: true, message: '请选择投运日期', trigger: 'change' },
    // 自定义校验：投运日期不能是未来日期
    {
      validator: (rule, value, callback) => {
        if (value && new Date(value) > new Date()) {
          callback(new Error('投运日期不能是未来日期'))
        } else {
          callback()
        }
      },
      trigger: 'change',
    },
  ],
}

// 提交：先 validate() 校验，全部通过才把数据发给父组件
const submitForm = () => {
  formRef.value.validate((valid) => {
    if (valid) {
      emit('submit', { ...form })
    }
  })
}

// 重置：恢复成父组件最初传进来的样子，父组件的重置按钮调这个
const resetForm = () => {
  Object.assign(form, { ...props.modelValue })
  formRef.value?.clearValidate()
}
defineExpose({ resetForm })
</script>

<style scoped>
.device-form {
  max-width: 640px;
}
</style>
