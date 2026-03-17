<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="100px"
    >
      <el-form-item label="员工" prop="userId">
        <el-select
          v-model="formData.userId"
          placeholder="请选择员工"
          filterable
          style="width: 100%"
          :disabled="formType === 'update'"
        >
          <el-option
            v-for="u in userList"
            :key="u.id"
            :label="u.nickname"
            :value="u.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="基本工资(元)" prop="baseSalary">
        <el-input-number v-model="formData.baseSalary" :min="0" :precision="2" style="width: 100%" :disabled="formType === 'update'" />
        <div v-if="formType === 'update'" class="text-12px text-gray-500 mt-1">需通过工作流修改</div>
      </el-form-item>
      <el-form-item label="岗位工资(元)" prop="positionSalary">
        <el-input-number v-model="formData.positionSalary" :min="0" :precision="2" style="width: 100%" :disabled="formType === 'update'" />
        <div v-if="formType === 'update'" class="text-12px text-gray-500 mt-1">需通过工作流修改</div>
      </el-form-item>
      <el-form-item label="补贴(元)" prop="allowance">
        <el-input-number v-model="formData.allowance" :min="0" :precision="2" style="width: 100%" :disabled="formType === 'update'" />
        <div v-if="formType === 'update'" class="text-12px text-gray-500 mt-1">需通过工作流修改</div>
      </el-form-item>
      <el-form-item label="五险(元)" prop="socialInsurance">
        <el-input-number v-model="formData.socialInsurance" :min="0" :precision="2" style="width: 100%" />
      </el-form-item>
      <el-form-item label="公积金(元)" prop="housingFund">
        <el-input-number v-model="formData.housingFund" :min="0" :precision="2" style="width: 100%" />
      </el-form-item>
      <el-form-item label="个税(元)" prop="tax">
        <el-input-number v-model="formData.tax" :min="0" :precision="2" style="width: 100%" />
      </el-form-item>
      <el-form-item label="其他(元)" prop="other">
        <el-input-number v-model="formData.other" :min="0" :precision="2" style="width: 100%" placeholder="杂项扣款" />
      </el-form-item>
      <el-form-item label="其他说明" prop="otherRemark">
        <el-input v-model="formData.otherRemark" placeholder="如：餐补扣除" maxlength="200" show-word-limit />
      </el-form-item>
      <el-form-item label="全勤奖金额(元)" prop="fullAttendanceAmount">
        <el-input-number v-model="formData.fullAttendanceAmount" :min="0" :precision="2" style="width: 100%" placeholder="0 表示使用全局默认" :disabled="formType === 'update'" />
        <div class="text-12px text-gray-500 mt-1">
          <template v-if="formType === 'update'">需通过工作流修改；</template>
          填 0 时使用薪资配置中的默认全勤奖金额
        </div>
      </el-form-item>
      <el-form-item label="生效日期" prop="effectiveDate">
        <el-date-picker
          v-model="formData.effectiveDate"
          type="date"
          value-format="YYYY-MM-DD"
          placeholder="选择生效日期"
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input v-model="formData.remark" type="textarea" placeholder="如调薪原因" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import * as EmployeeSalaryApi from '@/api/hr/salary/employee'
import type { EmployeeSalaryVO } from '@/api/hr/salary/employee'
import * as UserApi from '@/api/system/user'

defineOptions({ name: 'EmployeeSalaryForm' })

const { t } = useI18n()
const message = useMessage()
const emit = defineEmits(['success'])

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const userList = ref<any[]>([])
const formData = ref<EmployeeSalaryVO>({
  userId: 0,
  baseSalary: 0,
  positionSalary: 0,
  allowance: 0,
  socialInsurance: 0,
  housingFund: 0,
  tax: 0,
  other: 0,
  otherRemark: '',
  fullAttendanceAmount: 0,
  effectiveDate: '',
  remark: ''
})
const formRules = reactive({
  userId: [{ required: true, message: '请选择员工', trigger: 'change' }],
  effectiveDate: [{ required: true, message: '请选择生效日期', trigger: 'change' }]
})
const formRef = ref()

const open = async (type: string, id?: number, row?: any) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? '新增员工薪资档案' : '修改员工薪资档案'
  formType.value = type
  resetForm()
  userList.value = await UserApi.getSimpleUserList() ?? []
  if (row) {
    formData.value = {
      id: row.id,
      userId: row.userId,
      baseSalary: row.baseSalary ?? 0,
      positionSalary: row.positionSalary ?? 0,
      allowance: row.allowance ?? 0,
      socialInsurance: row.socialInsurance ?? row.social_insurance ?? 0,
      housingFund: row.housingFund ?? row.housing_fund ?? 0,
      tax: row.tax ?? 0,
      other: row.other ?? 0,
      otherRemark: row.otherRemark ?? row.other_remark ?? '',
      fullAttendanceAmount: row.fullAttendanceAmount ?? row.full_attendance_amount ?? 0,
      effectiveDate: row.effectiveDate ?? row.effective_date,
      remark: row.remark
    }
  }
}

const resetForm = () => {
  formData.value = {
    userId: 0,
    baseSalary: 0,
    positionSalary: 0,
    allowance: 0,
    socialInsurance: 0,
    housingFund: 0,
    tax: 0,
    other: 0,
    otherRemark: '',
    fullAttendanceAmount: 0,
    effectiveDate: '',
    remark: ''
  }
  formRef.value?.resetFields()
}

const submitForm = async () => {
  await formRef.value?.validate()
  formLoading.value = true
  try {
    if (formType.value === 'create') {
      await EmployeeSalaryApi.createEmployeeSalary(formData.value)
      message.success(t('common.createSuccess'))
    } else {
      await EmployeeSalaryApi.updateEmployeeSalary(formData.value)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}

defineExpose({ open })
</script>
