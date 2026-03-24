import { defineConfig, toEscapedSelector as e, presetUno } from 'unocss'
// import transformerVariantGroup from '@unocss/transformer-variant-group'

export default defineConfig({
  // ...UnoCSS options
  rules: [
    [
      /^custom-hover$/,
      ([], { rawSelector }) => {
        const selector = e(rawSelector)
        return `
${selector} {
  display: flex;
  height: 100%;
  padding: 0 10px;
  cursor: pointer;
  align-items: center;
  transition: background var(--transition-time-02);
}
/* you can have multiple rules */
${selector}:hover {
  background-color: var(--top-header-hover-color);
}
.dark ${selector}:hover {
  background-color: var(--el-bg-color-overlay);
}
`
      }
    ],
    [
      /^layout-border__left$/,
      ([], { rawSelector }) => {
        const selector = e(rawSelector)
        return `
${selector}:before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  background-color: var(--el-border-color);
  z-index: 3;
}
`
      }
    ],
    [
      /^layout-border__right$/,
      ([], { rawSelector }) => {
        const selector = e(rawSelector)
        return `
${selector}:after {
  content: "";
  position: absolute;
  top: 0;
  right: 0;
  width: 1px;
  height: 100%;
  background-color: var(--el-border-color);
  z-index: 3;
}
`
      }
    ],
    [
      /^layout-border__top$/,
      ([], { rawSelector }) => {
        const selector = e(rawSelector)
        return `
${selector}:before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 1px;
  background-color: var(--el-border-color);
  z-index: 3;
}
`
      }
    ],
    [
      /^layout-border__bottom$/,
      ([], { rawSelector }) => {
        const selector = e(rawSelector)
        return `
${selector}:after {
  content: "";
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 1px;
  background-color: var(--el-border-color);
  z-index: 3;
}
`
      }
    ]
  ],
  presets: [presetUno({ dark: 'class', attributify: false })],
  // transformers: [transformerVariantGroup()],
  shortcuts: {
    'wh-full': 'w-full h-full',
    // 企业 OA 常用快捷类
    'card-shadow': 'shadow-sm hover:shadow-md transition-shadow duration-200',
    'btn-press': 'active:scale-97 transition-transform duration-150',
    'link-primary': 'text-primary hover:underline cursor-pointer',
    'text-primary': 'text-[#4f6ef7]',
    'text-success': 'text-[#67c23a]',
    'text-warning': 'text-[#e6a23c]',
    'text-danger': 'text-[#f56c6c]',
    'text-muted': 'text-[#8f9db5]',
    'bg-card': 'bg-white dark:bg-[var(--el-bg-color)]',
    'border-card': 'border border-[#ebeef5] dark:border-[var(--el-border-color)]',
    'rounded-card': 'rounded-[10px]'
  },

  // 主题色变量映射
  theme: {
    colors: {
      primary: '#4f6ef7',
      primaryLight: '#7c93f9',
      primaryDark: '#3a56d4',
      sidebar: '#1a2332',
      contentBg: '#f0f2f5',
      textPrimary: '#1d2129',
      textSecondary: '#5c6b7a',
      textMuted: '#8f9db5'
    }
  }
})
