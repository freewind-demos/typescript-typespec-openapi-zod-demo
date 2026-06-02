import { defineConfig } from 'vitest/config'

// vitest 配置：跑 tests/ 下的校验单测
export default defineConfig({
  test: {
    // 测试文件目录
    include: ['tests/**/*.test.ts'],
  },
})
