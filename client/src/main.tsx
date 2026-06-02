// React 18 createRoot API
import { createRoot } from 'react-dom/client'
// 根组件
import { App } from './App'

// 挂载点
const rootElement = document.getElementById('root')

// 找不到 root 就抛错
if (!rootElement) {
  throw new Error('missing #root')
}

// 渲染 App
createRoot(rootElement).render(<App />)
