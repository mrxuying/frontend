import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import { ElMessage } from 'element-plus'
import 'element-plus/dist/index.css'
import './style.css'
import App from './App.vue'
import router from './router'
import pinia from './stores'

const app = createApp(App)

// 全局 Vue 错误处理器
app.config.errorHandler = (err, _instance, info) => {
  console.error('[Global Error]', err, info)
  // 避免重复提示（API 错误已由拦截器处理）
  if (err instanceof Error && !err.message.includes('请求') && !err.message.includes('网络')) {
    ElMessage.error('页面发生异常，请刷新重试')
  }
}

app.use(pinia)
app.use(router)
app.use(ElementPlus)

app.mount('#app')
