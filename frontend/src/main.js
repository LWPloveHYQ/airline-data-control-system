import Vue from 'vue'
import App from './App'
import router from './router'
import store from './store/index'
import './assets/css/basic.css'
import ElementUI from 'element-ui';
import 'element-ui/lib/theme-chalk/index.css';
import './assets/icon/iconfont.css';
import * as echarts from 'echarts';
import axios, { CancelToken } from 'axios';
import moment from 'moment';
import { message } from './utils/message'
import VueAMap from 'vue-amap'

Vue.prototype.$echarts = echarts;
Vue.prototype.$axios = axios;
Vue.config.productionTip = false
Vue.use(ElementUI);
Vue.prototype.$message = message;
Vue.prototype.$moment = moment;

Vue.use(VueAMap)
VueAMap.initAMapApiLoader({
  key: process.env.VUE_APP_AMAP_KEY,
  plugin: ['AMap.ToolBar', 'AMap.MapType', 'AMap.Scale'],
  v: '2.0'
})

new Vue({
  router,
  store,
  render: h => h(App)
}).$mount('#app')
