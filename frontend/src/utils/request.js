import Vue from 'vue'
import axios from 'axios'
// 引入路由实例，解决初始化拿不到$router崩溃问题
import router from '@/router'

Vue.prototype.$ajax = Vue.ajax = axios

// 开发模式使用相对路径 /api 走 webpack devServer 代理
// 生产模式使用空字符串，请求同源
axios.defaults.baseURL = process.env.NODE_ENV === 'production' ? "" : "/api"

axios.interceptors.request.use(config => {
  if (localStorage.getItem('Authorization')) {
    config.headers.common['Authorization'] = localStorage.getItem('Authorization');
  }
  return config;
}, err => {
  return Promise.reject(err);
})

axios.interceptors.response.use(function (response) {
  return response.data;
}, function (error) {
  if (JSON.stringify(error).indexOf('401') !== -1) {
    localStorage.removeItem('Authorization')
    Vue.prototype.$message.error("token过期")
    // 改用导入的router实例跳转，不再依赖Vue原型$router
    router.push({ path: '/login' })
  } else if (JSON.stringify(error).indexOf('403') !== -1) {
    localStorage.removeItem('Authorization')
    Vue.prototype.$message.error("token无效")
    router.push({ path: '/login' })
  }
  // 其他错误（404、网络不通等）静默返回，不再弹窗报错
  console.warn('请求失败:', error.config && error.config.url, error.message)
  return Promise.resolve({ isSuccess: false, message: '请求失败' });
});

export default axios;