<template>
  <div class="home-container">
    <!-- 顶部欢迎区 -->
    <el-card shadow="never" class="welcome-card">
      <el-skeleton :loading="loading" animated>
        <div class="welcome-inner">
          <!-- 左侧：头像 + 信息 -->
          <div class="welcome-left">
            <div class="avatar-wrap">
              <el-avatar :src="avatar" :size="72">
                <img src="@/assets/imgs/avatar.gif" alt="" />
              </el-avatar>
              <div class="online-dot"></div>
            </div>
            <div class="user-info">
              <div class="greeting">
                {{ t('workplace.welcome') }} {{ username }}
                <span class="day-emoji">{{ dayEmoji }}</span>
              </div>
              <div class="meta-row">
                <span class="meta-item">
                  <Icon icon="ep:office-building" class="meta-icon" />
                  {{ userDept || '未分配部门' }}
                </span>
                <span class="meta-sep">·</span>
                <span class="meta-item">
                  <Icon icon="ep:briefcase" class="meta-icon" />
                  {{ userPost || '未分配岗位' }}
                </span>
              </div>
              <div class="time-row">
                <span class="time-text">{{ currentTime }}</span>
                <span class="date-text">{{ weekDay }} {{ solarDate }}</span>
                <span v-if="lunarDate" class="lunar-text">{{ lunarDate }}</span>
                <span v-if="weather" class="weather-text">
                  <Icon icon="ep:sunny" class="weather-icon" />
                  {{ weather.text }} {{ weather.temp }}°
                </span>
              </div>
            </div>
          </div>

          <!-- 右侧：打卡 + 任务统计 -->
          <div class="welcome-right">
            <!-- 打卡区 -->
            <div class="clock-zone">
              <el-button
                :type="todayClockIn ? 'success' : 'primary'"
                :disabled="todayClockIn"
                :loading="clockLoading"
                class="clock-btn"
                @click="handleClockIn"
              >
                <Icon icon="ep:check" class="btn-icon" />
                {{ todayClockIn ? '已签到' : '签到' }}
              </el-button>
              <el-button
                :type="todayClockOut ? 'info' : 'warning'"
                :disabled="todayClockOut || !todayClockIn"
                :loading="clockLoading"
                class="clock-btn"
                @click="handleClockOut"
              >
                <Icon icon="ep:close" class="btn-icon" />
                {{ todayClockOut ? '已签退' : '签退' }}
              </el-button>
            </div>
            <el-divider direction="vertical" class="clock-divider" />
            <!-- 任务统计 -->
            <div class="task-stats">
              <div class="stat-item">
                <span class="stat-num text-warning">{{ totalState.todo }}</span>
                <span class="stat-label">待办</span>
              </div>
              <div class="stat-item">
                <span class="stat-num text-success">{{ totalState.done }}</span>
                <span class="stat-label">已办</span>
              </div>
              <div class="stat-item">
                <span class="stat-num text-primary">{{ totalState.running }}</span>
                <span class="stat-label">进行中</span>
              </div>
            </div>
          </div>
        </div>
      </el-skeleton>
    </el-card>

    <!-- 人事核心指标卡 -->
    <el-row :gutter="16" class="kpi-row">
      <!-- 考勤 -->
      <el-col :xs="24" :sm="12" :lg="6">
        <el-card shadow="hover" class="kpi-card kpi-attendance">
          <div class="kpi-inner">
            <div class="kpi-icon-wrap" style="background: linear-gradient(135deg, #e8f4fd, #d0e8fc)">
              <Icon icon="ep:calendar-check" :size="28" style="color: #409eff" />
            </div>
            <div class="kpi-body">
              <div class="kpi-label">本月考勤</div>
              <div v-if="panel?.attendance" class="kpi-detail">
                <span class="kpi-main">{{ panel.attendance.actualAttendDays }}<span class="kpi-unit">天</span></span>
                <span class="kpi-sub">应出勤 {{ panel.attendance.shouldAttendDays }} 天</span>
              </div>
              <div v-else class="kpi-empty">暂无数据</div>
            </div>
            <div v-if="panel?.attendance && panel.attendance.lateCount > 0" class="kpi-badge danger">
              迟到 {{ panel.attendance.lateCount }}次
            </div>
          </div>
        </el-card>
      </el-col>

      <!-- 最新薪资 -->
      <el-col :xs="24" :sm="12" :lg="6">
        <el-card shadow="hover" class="kpi-card kpi-salary">
          <div class="kpi-inner">
            <div class="kpi-icon-wrap" style="background: linear-gradient(135deg, #fef0e8, #fde0cc)">
              <Icon icon="ep:money" :size="28" style="color: #e6a23c" />
            </div>
            <div class="kpi-body">
              <div class="kpi-label">最新薪资</div>
              <div v-if="latestSalary" class="kpi-detail">
                <span class="kpi-main">¥{{ (latestSalary.totalSalary ?? 0).toLocaleString() }}</span>
                <span class="kpi-sub">{{ formatYearMonth(latestSalary.yearMonth) }}</span>
              </div>
              <div v-else class="kpi-empty">暂无薪资记录</div>
            </div>
            <div v-if="confirmCount > 0" class="kpi-badge warning">
              {{ confirmCount }}条待确认
            </div>
          </div>
        </el-card>
      </el-col>

      <!-- 我的绩效 -->
      <el-col :xs="24" :sm="12" :lg="6">
        <el-card shadow="hover" class="kpi-card kpi-performance">
          <div class="kpi-inner">
            <div class="kpi-icon-wrap" style="background: linear-gradient(135deg, #e8f8f0, #c8f4e4)">
              <Icon icon="ep:data-line" :size="28" style="color: #67c23a" />
            </div>
            <div class="kpi-body">
              <div class="kpi-label">我的绩效</div>
              <div v-if="myScore" class="kpi-detail">
                <span class="kpi-main">{{ (myScore.finalScore ?? 0).toFixed(1) }}<span class="kpi-unit">分</span></span>
                <el-tag :type="myScoreStatusTag(myScore.status)" size="small">{{ myScoreStatusLabel(myScore.status) }}</el-tag>
              </div>
              <div v-else class="kpi-empty">暂无绩效记录</div>
            </div>
          </div>
        </el-card>
      </el-col>

      <!-- 合同信息 -->
      <el-col :xs="24" :sm="12" :lg="6">
        <el-card shadow="hover" class="kpi-card kpi-contract">
          <div class="kpi-inner">
            <div class="kpi-icon-wrap" style="background: linear-gradient(135deg, #f5e8ff, #ead6fd)">
              <Icon icon="ep:document" :size="28" style="color: #9c27b0" />
            </div>
            <div class="kpi-body">
              <div class="kpi-label">我的合同</div>
              <div v-if="panel?.contracts?.length" class="kpi-detail">
                <span class="kpi-main">{{ panel.contracts.length }}<span class="kpi-unit">份</span></span>
                <span class="kpi-sub">最近到期: {{ nearestEndDate }}</span>
              </div>
              <div v-else class="kpi-empty">暂无合同</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 主内容区：待办 + 快捷入口 | 公告 + 统计 -->
    <el-row :gutter="16" class="main-row">
      <!-- 左列 -->
      <el-col :xs="24" :lg="14">
        <!-- 我的待办 -->
        <el-card shadow="hover" class="content-card">
          <template #header>
            <div class="card-header">
              <div class="card-title">
                <Icon icon="ep:list" class="title-icon" />
                我的待办
              </div>
              <el-link type="primary" :underline="false" @click="goToTodo">查看全部</el-link>
            </div>
          </template>
          <el-skeleton :loading="loading" animated>
            <div v-if="todoList.length === 0" class="empty-state">
              <Icon icon="ep:circle-check" :size="40" class="empty-icon" />
              <span>暂无待办任务</span>
            </div>
            <ul v-else class="todo-list">
              <li
                v-for="item in todoList"
                :key="item.id"
                class="todo-item"
                @click="handleTodoClick(item)"
              >
                <div class="todo-left">
                  <div class="todo-name">{{ item.processInstance?.name || item.name }}</div>
                  <div class="todo-meta">
                    <Icon icon="ep:user" :size="12" />
                    {{ item.processInstance?.startUser?.nickname || '-' }}
                    <span class="meta-dot">·</span>
                    <Icon icon="ep:clock" :size="12" />
                    {{ formatTime(item.createTime, 'MM-dd HH:mm') }}
                  </div>
                </div>
                <el-tag size="small" type="info" effect="light">{{ item.name }}</el-tag>
              </li>
            </ul>
          </el-skeleton>
        </el-card>

        <!-- 快捷入口 -->
        <el-card shadow="hover" class="content-card shortcut-card">
          <template #header>
            <div class="card-header">
              <div class="card-title">
                <Icon icon="ep:grid" class="title-icon" />
                快捷入口
              </div>
            </div>
          </template>
          <el-skeleton :loading="loading" animated>
            <el-row :gutter="12">
              <el-col
                v-for="item in shortcutList"
                :key="item.name"
                :xs="12"
                :sm="8"
                :md="6"
                :lg="6"
              >
                <div
                  class="shortcut-item"
                  :style="{ '--accent': item.color }"
                  @click="handleShortcutClick(item)"
                >
                  <div class="shortcut-icon-wrap">
                    <Icon :icon="item.icon" :size="22" />
                  </div>
                  <span class="shortcut-label">{{ item.name }}</span>
                </div>
              </el-col>
            </el-row>
          </el-skeleton>
        </el-card>
      </el-col>

      <!-- 右列 -->
      <el-col :xs="24" :lg="10">
        <!-- 最新公告 -->
        <el-card shadow="hover" class="content-card">
          <template #header>
            <div class="card-header">
              <div class="card-title">
                <Icon icon="ep:bell" class="title-icon" />
                最新公告
              </div>
              <el-link type="primary" :underline="false" @click="goToNotice">更多</el-link>
            </div>
          </template>
          <el-skeleton :loading="loading" animated>
            <div v-if="noticeList.length === 0" class="empty-state">
              <Icon icon="ep:chat-line-square" :size="40" class="empty-icon" />
              <span>暂无公告</span>
            </div>
            <ul v-else class="notice-list">
              <li
                v-for="item in noticeList"
                :key="item.id"
                class="notice-item"
                @click="handleNoticeClick(item)"
              >
                <dict-tag :type="DICT_TYPE.SYSTEM_NOTICE_TYPE" :value="item.type" size="small" class="notice-type" />
                <span class="notice-title">{{ item.title }}</span>
                <span class="notice-date">{{ formatTime(item.createTime, 'MM-dd') }}</span>
              </li>
            </ul>
          </el-skeleton>
        </el-card>

        <!-- 流程统计 -->
        <el-card shadow="hover" class="content-card">
          <template #header>
            <div class="card-header">
              <div class="card-title">
                <Icon icon="ep:data-analysis" class="title-icon" />
                近7天流程办理
              </div>
            </div>
          </template>
          <el-skeleton :loading="loading" animated>
            <Echart :options="processChartOptions" :height="200" />
          </el-skeleton>
        </el-card>

        <!-- 最新消息 -->
        <el-card shadow="hover" class="content-card">
          <template #header>
            <div class="card-header">
              <div class="card-title">
                <Icon icon="ep:message" class="title-icon" />
                我的消息
              </div>
              <el-link type="primary" :underline="false" @click="goToMessage">查看全部</el-link>
            </div>
          </template>
          <div v-if="unreadCount === 0" class="empty-state">
            <Icon icon="ep:chat-dot-round" :size="40" class="empty-icon" />
            <span>暂无未读消息</span>
          </div>
          <ul v-else class="message-list">
            <li
              v-for="msg in recentMessages"
              :key="msg.id"
              class="message-item"
              @click="goToMessage"
            >
              <div class="msg-icon">
                <Icon icon="ep:message" :size="16" />
              </div>
              <div class="msg-body">
                <div class="msg-title">{{ msg.templateNickname || '系统通知' }}</div>
                <div class="msg-content">{{ msg.templateContent }}</div>
              </div>
            </li>
          </ul>
        </el-card>
      </el-col>
    </el-row>

    <!-- 公告详情弹窗 -->
    <el-dialog v-model="noticeDetailVisible" title="公告详情" width="600px" class="notice-dialog">
      <el-descriptions v-if="noticeDetail" :column="1" border size="small">
        <el-descriptions-item label="公告标题">{{ noticeDetail.title }}</el-descriptions-item>
        <el-descriptions-item label="公告类型">
          <dict-tag :type="DICT_TYPE.SYSTEM_NOTICE_TYPE" :value="noticeDetail.type" />
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <dict-tag :type="DICT_TYPE.COMMON_STATUS" :value="noticeDetail.status" />
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">
          {{ formatTime(noticeDetail.createTime, 'yyyy-MM-dd HH:mm:ss') }}
        </el-descriptions-item>
        <el-descriptions-item label="公告内容">
          <div class="notice-content" v-html="noticeDetail.content"></div>
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
import { set } from 'lodash-es'
import { EChartsOption } from 'echarts'
import { formatTime } from '@/utils'
import { useUserStore } from '@/store/modules/user'
import { DICT_TYPE } from '@/utils/dict'
import { checkPermi } from '@/utils/permission'
import { useRouter } from 'vue-router'
import * as TaskApi from '@/api/bpm/task'
import * as ProcessInstanceApi from '@/api/bpm/processInstance'
import * as NoticeApi from '@/api/system/notice'
import * as PersonalCenterApi from '@/api/system/personalCenter'
import * as SalaryMonthlyApi from '@/api/hr/salary/monthly'
import * as PerformanceScoreApi from '@/api/hr/performance/score'
import * as NotifyMessageApi from '@/api/system/notify/message'
import { useDateTime } from './useDateTime'
import { useMenuPath } from '@/hooks/web/useMenuPath'
import { getWuxiWeather } from '@/api/infra/weather'
import type { PersonalCenterPanelVO } from '@/api/system/personalCenter'

defineOptions({ name: 'Index' })

const { t } = useI18n()
const router = useRouter()
const userStore = useUserStore()
const { resolveShortcutPath } = useMenuPath()
const loading = ref(true)

const avatar = userStore.getUser.avatar
const username = userStore.getUser.nickname
const userDept = userStore.getUser.depts?.[0]?.name || ''
const userPost = '' // 用户岗位暂从 panel 中取

// 实时日期时间
const { currentTime, weekDay, solarDate, lunarDate } = useDateTime()
const weather = ref<{ temp: string; text: string } | null>(null)
getWuxiWeather().then((w) => {
  weather.value = w
})

// 表情
const dayEmoji = computed(() => {
  const h = new Date().getHours()
  if (h < 12) return '☀️'
  if (h < 18) return '🌤️'
  return '🌙'
})

// Panel 数据（考勤、合同）
const panel = ref<PersonalCenterPanelVO | null>(null)
const selectedYearMonth = ref('')

// 薪资
const latestSalary = ref<any>(null)
const confirmCount = ref(0)
const confirmLoading = ref<number | null>(null)

// 绩效
const myScore = ref<any>(null)
const myScoreLoading = ref(false)

// 消息
const unreadCount = ref(0)
const recentMessages = ref<any[]>([])

// 任务统计
const totalState = reactive({ todo: 0, done: 0, running: 0 })

// 待办列表
const todoList = ref<any[]>([])
const TODO_PAGE_SIZE = 6

// 公告列表
const noticeList = ref<any[]>([])
const NOTICE_PAGE_SIZE = 5

// 合同最近到期
const nearestEndDate = computed(() => {
  if (!panel.value?.contracts?.length) return ''
  const sorted = [...panel.value.contracts].filter((c) => c.endDate).sort((a, b) => a.endDate.localeCompare(b.endDate))
  return sorted[0]?.endDate?.slice(5) || ''
})

// 快捷入口
const shortcutList = computed(() => {
  const all: { name: string; icon: string; url: string; color: string; perm?: string[] }[] = [
    { name: '发起流程', icon: 'ep:plus', url: resolveShortcutPath('processInstanceCreate'), color: '#4f6ef7' },
    { name: '待办任务', icon: 'ep:clock', url: resolveShortcutPath('taskTodo'), color: '#e6a23c' },
    { name: '已办任务', icon: 'ep:circle-check', url: resolveShortcutPath('taskDone'), color: '#909399' },
    { name: '抄送我的', icon: 'ep:document-copy', url: resolveShortcutPath('taskCopy'), color: '#909399' },
    { name: '我的流程', icon: 'ep:list', url: resolveShortcutPath('processInstanceMy'), color: '#4f6ef7' },
    { name: '我的薪资', icon: 'ep:money', url: resolveShortcutPath('salaryMonthly'), color: '#e6a23c' },
    { name: '我的绩效', icon: 'ep:data-line', url: resolveShortcutPath('performanceMy'), color: '#67c23a' },
    { name: '合同管理', icon: 'ep:document', url: resolveShortcutPath('contractInfo'), color: '#9c27b0' }
  ]
  return all.filter((item) => {
    if (!item.perm) return true
    return checkPermi(item.perm)
  })
})

// 今日打卡
const todayClockIn = computed(() => panel.value?.todayClockIn ?? false)
const todayClockOut = computed(() => panel.value?.todayClockOut ?? false)
const clockLoading = ref(false)

// 流程统计图
const processChartOptions = reactive<EChartsOption>({
  tooltip: { trigger: 'axis' },
  grid: { left: 40, right: 20, bottom: 24, top: 16 },
  xAxis: {
    type: 'category',
    data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
    axisTick: { alignWithLabel: true },
    axisLine: { lineStyle: { color: '#e4e7ed' } },
    axisLabel: { color: '#606266' }
  },
  yAxis: {
    type: 'value',
    name: '数量',
    axisLine: { show: false },
    splitLine: { lineStyle: { color: '#f0f2f5', type: 'dashed' } },
    axisLabel: { color: '#909399' }
  },
  series: [
    {
      name: '已办任务',
      type: 'bar',
      data: [0, 0, 0, 0, 0, 0, 0],
      itemStyle: {
        color: {
          type: 'linear',
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: '#4f6ef7' },
            { offset: 1, color: '#7c93f9' }
          ]
        },
        borderRadius: [4, 4, 0, 0]
      },
      barMaxWidth: 32
    }
  ]
})

// ===== 数据获取 =====

const fetchPanel = async () => {
  const now = new Date()
  const yearMonth = now.getFullYear() * 100 + now.getMonth() + 1
  selectedYearMonth.value = String(yearMonth)
  try {
    const data = await PersonalCenterApi.getPersonalCenterPanel(yearMonth)
    panel.value = normalizePanel(data)
    // 最新薪资
    if (panel.value?.latestSalary) {
      latestSalary.value = panel.value.latestSalary
    } else {
      try {
        const sal = await SalaryMonthlyApi.getMyLatestSalary()
        latestSalary.value = sal ?? null
      } catch {
        latestSalary.value = null
      }
    }
    // 待确认薪资
    try {
      const notices = await SalaryMonthlyApi.getMyConfirmNotices()
      const items = Array.isArray(notices) ? notices : (notices?.list ?? [])
      confirmCount.value = (items ?? []).filter((n: any) => (n.status ?? 0) === 0).length
    } catch {
      confirmCount.value = 0
    }
    // 绩效
    await fetchMyScore()
  } catch {
    panel.value = null
  }
}

const fetchMyScore = async () => {
  if (!selectedYearMonth.value) return
  myScoreLoading.value = true
  try {
    myScore.value = await PerformanceScoreApi.getMyPerformanceScore(Number(selectedYearMonth.value))
  } catch {
    myScore.value = null
  } finally {
    myScoreLoading.value = false
  }
}

const fetchCounts = async () => {
  try {
    const [todoRes, doneRes, runningRes] = await Promise.all([
      TaskApi.getTaskTodoPage({ pageNo: 1, pageSize: 1 }),
      TaskApi.getTaskDonePage({ pageNo: 1, pageSize: 1 }),
      ProcessInstanceApi.getProcessInstanceMyPage({ pageNo: 1, pageSize: 1, status: 1 })
    ])
    totalState.todo = todoRes.total ?? 0
    totalState.done = doneRes.total ?? 0
    totalState.running = runningRes.total ?? 0
  } catch {
    totalState.todo = 0
    totalState.done = 0
    totalState.running = 0
  }
}

const fetchTodoList = async () => {
  try {
    const res = await TaskApi.getTaskTodoPage({ pageNo: 1, pageSize: TODO_PAGE_SIZE })
    todoList.value = res.list ?? []
  } catch {
    todoList.value = []
  }
}

const fetchNoticeList = async () => {
  try {
    const res = await NoticeApi.getNoticePage({ pageNo: 1, pageSize: NOTICE_PAGE_SIZE })
    noticeList.value = res.list ?? []
  } catch {
    noticeList.value = []
  }
}

const fetchMessages = async () => {
  try {
    const [countRes, listRes] = await Promise.all([
      NotifyMessageApi.getUnreadNotifyMessageCount(),
      NotifyMessageApi.getUnreadNotifyMessageList()
    ])
    unreadCount.value = (countRes as any) ?? 0
    recentMessages.value = (Array.isArray(listRes) ? listRes : (listRes as any)?.list ?? []).slice(0, 3)
  } catch {
    unreadCount.value = 0
    recentMessages.value = []
  }
}

const initProcessChart = async () => {
  try {
    const res = await TaskApi.getTaskDonePage({ pageNo: 1, pageSize: 100 })
    const list = res.list ?? []
    const dayCounts = [0, 0, 0, 0, 0, 0, 0]
    const now = new Date()
    list.forEach((item: any) => {
      const ct = item.endTime || item.createTime
      if (!ct) return
      const d = new Date(ct)
      const diff = Math.floor((now.getTime() - d.getTime()) / (24 * 60 * 60 * 1000))
      if (diff >= 0 && diff < 7) {
        const idx = 6 - diff
        if (idx >= 0) dayCounts[idx] = (dayCounts[idx] || 0) + 1
      }
    })
    set(processChartOptions, 'series', [{
      name: '已办任务',
      type: 'bar',
      data: dayCounts,
      itemStyle: {
        color: {
          type: 'linear',
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: '#4f6ef7' },
            { offset: 1, color: '#7c93f9' }
          ]
        },
        borderRadius: [4, 4, 0, 0]
      },
      barMaxWidth: 32
    }])
  } catch {}
}

const normalizePanel = (raw: any): PersonalCenterApi.PersonalCenterPanelVO | null => {
  if (!raw) return null
  return {
    ...raw,
    todayClockIn: raw.todayClockIn ?? raw.today_clock_in ?? false,
    todayClockOut: raw.todayClockOut ?? raw.today_clock_out ?? false,
    employee: raw.employee ?? raw.employee_,
    attendance: raw.attendance ?? raw.attendance_,
    latestSalary: raw.latestSalary ?? raw.latest_salary,
    contracts: raw.contracts ?? []
  }
}

// ===== 操作 =====

const handleClockIn = async () => {
  clockLoading.value = true
  try {
    await PersonalCenterApi.personalCenterClockIn()
    useMessage().success('签到成功')
    await fetchPanel()
  } catch (e: any) {
    useMessage().error(e?.message || '签到失败')
  } finally {
    clockLoading.value = false
  }
}

const handleClockOut = async () => {
  clockLoading.value = true
  try {
    await PersonalCenterApi.personalCenterClockOut()
    useMessage().success('签退成功')
    await fetchPanel()
  } catch (e: any) {
    useMessage().error(e?.message || '签退失败')
  } finally {
    clockLoading.value = false
  }
}

const handleConfirmSalary = async (row: any) => {
  if (!row.id) return
  confirmLoading.value = row.id
  try {
    await SalaryMonthlyApi.myConfirmSalary(row.id)
    useMessage().success('薪资确认成功')
    confirmCount.value = Math.max(0, confirmCount.value - 1)
    await fetchPanel()
  } catch {
  } finally {
    confirmLoading.value = null
  }
}

const goToTodo = () => router.push(resolveShortcutPath('taskTodo'))
const goToNotice = () => router.push(resolveShortcutPath('systemNotice'))
const goToMessage = () => router.push(resolveShortcutPath('myNotifyMessage'))

const handleTodoClick = (item: any) => {
  router.push({
    name: 'BpmProcessInstanceDetail',
    query: { id: item.processInstance?.id, taskId: item.id }
  })
}

const noticeDetailVisible = ref(false)
const noticeDetail = ref<NoticeApi.NoticeVO | null>(null)

const handleNoticeClick = async (item: NoticeApi.NoticeVO) => {
  try {
    const data = await NoticeApi.getNotice(item.id as number)
    noticeDetail.value = data
    noticeDetailVisible.value = true
  } catch {}
}

const handleShortcutClick = (item: { url: string }) => {
  if (item.url.startsWith('/') || !item.url.includes('.')) {
    router.push(item.url)
  } else {
    router.push(item.url)
  }
}

// 绩效状态
const myScoreStatusLabel = (v: number) => {
  const map: Record<number, string> = { 0: '草稿', 1: '已提交', 2: '审核通过', 3: '已驳回' }
  return map[v] ?? '-'
}
const myScoreStatusTag = (v: number) => {
  const map: Record<number, string> = { 0: 'info', 1: 'warning', 2: 'success', 3: 'danger' }
  return map[v] ?? 'info'
}

// 格式化年月
const formatYearMonth = (ym: number | string | undefined) => {
  if (!ym) return ''
  const s = String(ym)
  if (s.length >= 6) return `${s.slice(0, 4)}年${parseInt(s.slice(4, 6), 10)}月`
  return `${ym}`
}

const getAllData = async () => {
  loading.value = true
  try {
    await Promise.all([
      fetchPanel(),
      fetchCounts(),
      fetchTodoList(),
      fetchNoticeList(),
      fetchMessages(),
      initProcessChart()
    ])
  } finally {
    loading.value = false
  }
}

getAllData()
</script>

<style lang="scss" scoped>
.home-container {
  padding: 16px 20px 24px;
  max-width: 1400px;
  margin: 0 auto;
}

// ===== 欢迎区 =====
.welcome-card {
  margin-bottom: 16px;
  border-radius: 12px;
  border: none;

  :deep(.el-card__body) {
    padding: 20px 24px;
  }
}

.welcome-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
}

.welcome-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.avatar-wrap {
  position: relative;
  flex-shrink: 0;
}

.online-dot {
  position: absolute;
  bottom: 2px;
  right: 2px;
  width: 12px;
  height: 12px;
  background: #67c23a;
  border: 2px solid #fff;
  border-radius: 50%;
}

.user-info {
  .greeting {
    font-size: 20px;
    font-weight: 600;
    color: #1d2129;
    margin-bottom: 6px;
    line-height: 1.4;

    .day-emoji {
      margin-left: 6px;
    }
  }

  .meta-row {
    display: flex;
    align-items: center;
    gap: 4px;
    margin-bottom: 4px;
    color: #5c6b7a;
    font-size: 13px;
  }

  .meta-item {
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .meta-icon {
    font-size: 13px;
  }

  .meta-sep {
    color: #d0d5dd;
    margin: 0 2px;
  }

  .time-row {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 12px;
    color: #8f9db5;
  }

  .time-text {
    font-family: 'SF Mono', 'Cascadia Code', monospace;
    font-size: 13px;
    font-weight: 500;
    color: #5c6b7a;
  }

  .weather-text {
    display: flex;
    align-items: center;
    gap: 2px;
  }

  .weather-icon {
    font-size: 12px;
  }
}

.welcome-right {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}

.clock-zone {
  display: flex;
  gap: 8px;
}

.clock-btn {
  font-weight: 500;
  border-radius: 8px;
  padding: 8px 16px;
  transition: all 0.2s;

  .btn-icon {
    margin-right: 4px;
  }
}

.clock-divider {
  height: 32px;
  margin: 0;
  border-color: #e4e7ed;
}

.task-stats {
  display: flex;
  gap: 20px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  min-width: 48px;

  .stat-num {
    font-size: 22px;
    font-weight: 700;
    font-family: 'SF Mono', 'Cascadia Code', monospace;
    line-height: 1;
  }

  .stat-label {
    font-size: 11px;
    color: #8f9db5;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
}

// ===== KPI 卡片 =====
.kpi-row {
  margin-bottom: 16px;
}

.kpi-card {
  border-radius: 12px;
  border: none;
  margin-bottom: 12px;
  transition: all 0.25s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1) !important;
  }

  :deep(.el-card__body) {
    padding: 16px 20px;
  }
}

.kpi-inner {
  display: flex;
  align-items: center;
  gap: 14px;
}

.kpi-icon-wrap {
  width: 52px;
  height: 52px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.kpi-body {
  flex: 1;
  min-width: 0;
}

.kpi-label {
  font-size: 12px;
  color: #8f9db5;
  margin-bottom: 4px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.kpi-detail {
  display: flex;
  align-items: baseline;
  gap: 8px;
  flex-wrap: wrap;
}

.kpi-main {
  font-size: 22px;
  font-weight: 700;
  color: #1d2129;
  font-family: 'SF Mono', 'Cascadia Code', monospace;
  line-height: 1.2;

  .kpi-unit {
    font-size: 12px;
    font-weight: 500;
    color: #8f9db5;
    margin-left: 2px;
  }
}

.kpi-sub {
  font-size: 12px;
  color: #8f9db5;
}

.kpi-empty {
  font-size: 13px;
  color: #c0c4cc;
}

.kpi-badge {
  flex-shrink: 0;
  font-size: 11px;
  padding: 3px 8px;
  border-radius: 10px;
  font-weight: 500;

  &.danger {
    background: #fef0f0;
    color: #f56c6c;
  }

  &.warning {
    background: #fdf6ec;
    color: #e6a23c;
  }
}

// ===== 主内容区 =====
.main-row {
  margin-bottom: 16px;
}

.content-card {
  border-radius: 12px;
  border: none;
  margin-bottom: 16px;
  transition: box-shadow 0.25s ease;

  &:hover {
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08) !important;
  }

  :deep(.el-card__header) {
    padding: 14px 20px;
    border-bottom: 1px solid #f0f2f5;
  }

  :deep(.el-card__body) {
    padding: 12px 20px 16px;
  }
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.card-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 15px;
  font-weight: 600;
  color: #1d2129;
}

.title-icon {
  font-size: 16px;
  color: #4f6ef7;
}

// ===== 待办列表 =====
.todo-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.todo-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.15s ease;
  margin-bottom: 4px;
  gap: 12px;

  &:hover {
    background: #f5f7fa;
  }

  &:last-child {
    margin-bottom: 0;
  }
}

.todo-left {
  flex: 1;
  min-width: 0;
}

.todo-name {
  font-size: 13px;
  font-weight: 500;
  color: #1d2129;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-bottom: 3px;
}

.todo-meta {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  color: #8f9db5;
}

.meta-dot {
  margin: 0 2px;
}

// ===== 快捷入口 =====
.shortcut-card {
  :deep(.el-card__body) {
    padding: 12px 16px 8px;
  }
}

.shortcut-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 14px 8px;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 1px solid transparent;

  &:hover {
    background: #f5f7fa;
    border-color: var(--accent, #4f6ef7);
    transform: translateY(-1px);
  }
}

.shortcut-icon-wrap {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: color-mix(in srgb, var(--accent, #4f6ef7) 12%, white);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--accent, #4f6ef7);
  transition: all 0.2s;
}

.shortcut-item:hover .shortcut-icon-wrap {
  background: var(--accent, #4f6ef7);
  color: white;
}

.shortcut-label {
  font-size: 12px;
  color: #5c6b7a;
  text-align: center;
  white-space: nowrap;
}

// ===== 公告列表 =====
.notice-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.notice-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.15s;
  margin-bottom: 4px;

  &:hover {
    background: #f5f7fa;

    .notice-title {
      color: #4f6ef7;
    }
  }

  &:last-child {
    margin-bottom: 0;
  }
}

.notice-type {
  flex-shrink: 0;
}

.notice-title {
  flex: 1;
  font-size: 13px;
  color: #1d2129;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: color 0.15s;
}

.notice-date {
  font-size: 11px;
  color: #c0c4cc;
  flex-shrink: 0;
}

// ===== 消息列表 =====
.message-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.message-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.15s;
  margin-bottom: 4px;

  &:hover {
    background: #f5f7fa;
  }

  &:last-child {
    margin-bottom: 0;
  }
}

.msg-icon {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: #eef2ff;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #4f6ef7;
  flex-shrink: 0;
}

.msg-body {
  flex: 1;
  min-width: 0;
}

.msg-title {
  font-size: 13px;
  font-weight: 500;
  color: #1d2129;
  margin-bottom: 2px;
}

.msg-content {
  font-size: 12px;
  color: #8f9db5;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

// ===== 空状态 =====
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px 0;
  gap: 8px;
  color: #c0c4cc;
  font-size: 13px;
}

.empty-icon {
  color: #dcdfe6;
}

// ===== 公告详情 =====
.notice-content {
  max-height: 300px;
  overflow-y: auto;
  line-height: 1.8;
  color: #5c6b7a;
}

// ===== 响应式 =====
@media (max-width: 768px) {
  .home-container {
    padding: 12px;
  }

  .welcome-right {
    width: 100%;
    justify-content: flex-end;
  }

  .task-stats {
    gap: 12px;
  }

  .stat-num {
    font-size: 18px !important;
  }
}
</style>
