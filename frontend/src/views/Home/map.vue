<template>
  <div class="map-page-container">
    <el-amap
      ref="amapRef"
      vid="amapDemo"
      :center="center"
      :zoom="zoom"
      :events="mapEvents"
      :resize-enable="true"
      class="amap-container"
      @complete="onMapComplete"
    >
      <el-amap-marker
        v-for="item in caseList"
        :key="item.id || item.trackNumber"
        :position="[Number(item.radarLongtitude), Number(item.radarLatitude)]"
        :angle="Number(item.direction) || 0"
        :icon="getMarkerIcon(item)"
        :label="{content: item.acid, offset: [0, -35], direction: 'bottom'}"
        :visible="true"
        :z-index="999"
        :auto-rotation="false"
        :offset="[-16, -16]"
      />
    </el-amap>

    <div class="allStatistics box">
      <img src="../../assets/images/nl.png" width="45px" height="45px" style="position: absolute;right: 90px;top: 75px">
      <img src="../../assets/images/gj.png" width="45px" height="45px"
           style="position: absolute ;right: 290px;top: 70px">
      <div style=" margin-left: 70px;margin-top: 12px">
        <div>当前时间：{{new Date().getFullYear()}}-{{new Date().getMonth()}}-{{new Date().getDate()}} &ensp;{{new
          Date().getHours()}}:{{new Date().getMinutes()}}:{{new Date().getSeconds()}}
        </div>
        <div style="margin-left: -17px">当前位置：{{this.center[0]}} {{this.center[1]}}</div>
      </div>
      <div style=" font-weight: bold;position: absolute;top: 145px;left: 45px">
        <span style="color: #2a58f4">轨迹数：</span><span style="color: #2a58f4">{{count}}</span>
        <span style="color: #f17140;margin-left: 52px">告警数：</span><span style="color: #f17140">{{count1}}</span>
      </div>
    </div>
    <div class="sectors1 box">
      <div class="title">当前用户: <span class="npc">管理员 G</span></div>
      <div >
        <el-button :type="isActive==='G'?'success':'primary'" style="margin-left: 16px" @click="clickData('G')">G
        </el-button>
        <el-button :type="isActive==='K'?'success':'primary'" :class="isActive === 2?'active':''"
                   @click="clickData('K')">k
        </el-button>
        <el-button :type="isActive==='E'?'success':'primary'" :class="isActive === 3?'active':''"
                   @click="clickData('E')">E
        </el-button>
      </div>
    </div>
    <div class="sectors2 box">
      <div class="title">扇区状态栏</div>
      <div>
        <el-button :type="isActive==='G'?'success':'primary'" style="margin-left: 16px" @click="clickData('G')">G
        </el-button>
        <el-button :type="isActive==='K'?'success':'primary'" :class="isActive === 2?'active':''"
                   @click="clickData('K')">k
        </el-button>
        <el-button :type="isActive==='E'?'success':'primary'" :class="isActive === 3?'active':''"
                   @click="clickData('E')">E
        </el-button>
      </div>
    </div>
    <div class="simi_box box">
      <div class="similarity">
        <el-tag effect="dark"><span class="tag-group__title" style="">相似航班数提醒</span></el-tag>
        <div v-for="(it,index) in atcList" :key="index" style="height: 45px; font-weight: bold;"><span
          style="margin-left: 25px">{{it.gjSector}}</span><span
          style="margin-left: 45px">{{it.gj}}</span></div>
      </div>
      <div class="similarity">
        <el-tag effect="dark"><span class="tag-group__title" style="">管制指令纠错</span></el-tag>
        <div v-for="(it,index) in warnList" :key="index">
          <div style="height: 45px;text-align: center"><span
            style="width: 100%; font-weight: bold;">{{it.gj_acids}}</span></div>
          <div style="height: 45px;text-align: center;">
            <table style="height: 45px">
              <tr>
                <td style="width: 150px; border: #2a58f4 3px solid; border-left: none">{{it.gj_name}}</td>
                <td style="width: 83px; border: #2a58f4 3px solid">{{it.gj_track_num1}}</td>
                <td style="width: 83px; border: #2a58f4 3px solid">{{it.gj_track_num2}}</td>
                <td style="width: 83px; border: #2a58f4 3px solid; border-right: none">{{it.gj_distinct}}</td>
              </tr>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
  import {
    findLocusCount,
    findMultRadar,
    findWarnSimilarOfATC,
    findWarnSimilarOfATCCount,
    findWarnTp
  } from "@/api/map/map";

  export default {
    name: 'TestAMap',
    data() {
      return {
        center: [118.78995, 36.62934],
        zoom: 8,
        url1: require("../../assets/images/fj.png"),
        url2: require("../../assets/images/hfj.png"),
        caseList: [],
        warnList: [],
        atcList: [],
        count: 1,
        count1: 1,
        isActive: 'G',
        mapReady: false,
        mapEvents: {
          click: (e) => {
            this.center = [e.lnglat.getLng(), e.lnglat.getLat()]
          }
        },
        timer: null,
      }
    },

    mounted() {
      this.loadWarn();
      this.clickData();
      this.timeOut();
      // 兜底：如果@complete事件因某些原因未触发，5秒后强制加载数据
      setTimeout(() => {
        if (!this.mapReady) {
          console.warn('AMap complete事件未触发，使用兜底方案加载数据');
          this.mapReady = true;
          this.loadData();
        }
      }, 5000);
    },
    beforeDestroy() {
      window.clearInterval(this.timer);
      this.timer = null;
    },
    destroyed() {
      window.clearInterval(this.timer);
      this.timer = null;
    },
    methods: {
      // 地图加载完成回调，此时再加载飞机数据确保地图已就绪
      onMapComplete() {
        console.log('AMap地图实例初始化完成，开始加载飞机数据');
        this.mapReady = true;
        this.loadData();
      },
      urlz(item){
        // 使用航班号(acid)或航迹号(trackNumber)匹配告警数据，而非数据库id
        var acid = item.acid;
        var trackNumber = item.trackNumber;
        for(let i=0;i<this.warnList.length;i++){
          var value1 = this.warnList[i].gj_track_num1;
          var value2 = this.warnList[i].gj_track_num2;
          if(value1 == acid || value1 == trackNumber || value2 == acid || value2 == trackNumber){
            return this.url2;
          }
        }
        return this.url1;
      },
      getMarkerIcon(item) {
        // 直接返回图片URL字符串，vue-amap会自动处理
        // 这种方式兼容性最好，避免对象格式转换问题
        return this.urlz(item);
      },
      loadData() {
        console.log('开始请求综合航迹数据...');
        findMultRadar().then(data => {
          console.log('findMultRadar返回:', data)
          if (data.isSuccess && data.result) {
            // 过滤掉坐标无效的数据，避免标记渲染在错误位置
            var filtered = data.result.filter(function(item) {
              var lng = Number(item.radarLongtitude);
              var lat = Number(item.radarLatitude);
              return !isNaN(lng) && !isNaN(lat) && lng !== 0 && lat !== 0;
            });
            console.log('过滤后飞机数量:', filtered.length, '第一条数据:', filtered.length > 0 ? filtered[0] : '无数据');
            this.caseList = filtered;
            this.caseList.forEach(it => {
              it.count = it.areaSource + "," + it.trackNumber
            })
          } else {
            console.warn('findMultRadar返回数据无效:', data)
          }
        }).catch(function(err) {
          console.error('findMultRadar请求失败:', err)
        })
      },
      loadWarn(){
        findWarnTp().then(data => {
          if (data.isSuccess && data.result) {
            this.warnList = data.result;
          }
        }).catch(function(err) {
          console.error('findWarnTp请求失败:', err)
        })
      },
      clickData(data) {
        if (data == null) {
          this.isActive = 'G'
          data = 'G'
        } else {
          this.isActive = data
        }
        findLocusCount(data).then(data => {
          if (data.isSuccess) {
            this.count = data.result;
          }
        }).catch(() => {}),
        findWarnSimilarOfATC(data).then(data => {
          if (data.isSuccess) {
            this.atcList = data.result;
          }
        }).catch(() => {}),
        findWarnSimilarOfATCCount(data).then(data => {
          if (data.isSuccess) {
            this.count1 = data.result;
          }
        }).catch(() => {})
      },

      timeOut(){
        if (this.timer) {
          window.clearInterval(this.timer)
        } else {
          this.timer = window.setInterval(() => {
            this.loadData();
          }, 9000)
        }
      },
    }
  }
</script>

<style>
/* 地图页面容器：position: relative 为绝对定位的覆盖面板建立定位上下文 */
.map-page-container {
  height: calc(100vh - 60px);
  position: relative;
  z-index: 0;
  overflow: hidden;
}

/* 地图本身：填充整个容器，z-index: 1 确保地图在覆盖面板之下 */
.amap-container {
  height: 100%;
  width: 100%;
  position: relative;
  z-index: 1;
}

/* 覆盖面板基础样式：绝对定位在地图上方 */
.box {
  position: absolute;
  margin-top: 70px;
  z-index: 10;
  pointer-events: auto;
}

/*
 * 确保 AMap 标记层在地图瓦片上方。
 * AMap SDK 动态创建这些 DOM 元素，全局样式可以直接选中。
 * .amap-marker      — 标记容器
 * .amap-marker-content — 标记内容（图标 img）
 * .amap-markers     — 所有标记的父容器（AMap 内部覆盖物层）
 */
.amap-markers,
.amap-marker,
.amap-marker-content {
  z-index: 200;
}
.amap-overlay {
  z-index: auto;
}

.sectors1 { top: 20px; right: 450px; background: #fff; width: 220px; height: 80px; margin-top: 30px; }
.sectors2 { top: 20px; right: 690px; background: #fff; width: 220px; height: 80px; margin-top: 30px; }
.allStatistics { background: #fff; width: 400px; height: 200px; top: 60px; right: 20px; margin-top: 30px; }
.similarity { background: #fff; overflow: hidden; border-radius: 5px 5px 0 0; margin-bottom: 20px; }
.simi_box { top: 300px; right: 20px; width: 400px; height: 400px; margin-top: 18px; }
.npc { color: #2a58f4; }
.title {  color: #575757; text-align: center; font-weight: bold;   }
.active { background-color: #00b700; }
.el-button { height: 25px; }
.el-tag { width: 400px; border-radius: 0px; }
.common-right{ padding-top: 60px; padding-right: 0; padding-left: 0; }
</style>
