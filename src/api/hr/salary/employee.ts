import request from '@/config/axios'

export interface EmployeeSalaryVO {
  id?: number
  userId: number
  baseSalary: number
  positionSalary: number
  allowance: number
  /** 五险（元） */
  socialInsurance?: number
  /** 公积金（元） */
  housingFund?: number
  /** 个税（元） */
  tax?: number
  /** 其他（元，杂项扣款） */
  other?: number
  /** 其他扣款说明（如：餐补扣除） */
  otherRemark?: string
  /** 个人全勤奖金额（元），0=使用全局配置 */
  fullAttendanceAmount?: number
  effectiveDate: string
  remark?: string
}

// 创建员工薪资档案
export const createEmployeeSalary = (data: EmployeeSalaryVO) => {
  return request.post({ url: '/system/salary/employee/create', data })
}

// 修改员工薪资档案
export const updateEmployeeSalary = (data: EmployeeSalaryVO) => {
  return request.put({ url: '/system/salary/employee/update', data })
}

// 员工薪资档案分页列表
export const getEmployeeSalaryPage = (params: any) => {
  return request.get({ url: '/system/salary/employee/page', params })
}
