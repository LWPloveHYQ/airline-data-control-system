# 航空数据管控系统

> 青岛科技大学《大数据开发技术》课程设计 · 3 人课程小组，个人主导开发 
> 技术栈：Spring Boot + MyBatis-Plus + MySQL + Redis + HBase + Kafka + Vue 2 + ECharts

![系统主界面](docs/images/dashboard.png)

## 项目简介

本项目面向民航运行数据管理场景，围绕飞行计划、雷达航迹、AFTN 报文、管制扇区、航班告警和通话饱和度等数据，构建了“数据采集 → 消息传输 → 统计查询 → 可视化展示”的课程实训系统。

- **后端**：Spring Boot 定时任务从 HBase 分页读取原始数据并推送到 Kafka；REST API 从 MySQL 查询统计结果；Spring Security + JWT + Redis 提供登录认证与权限控制。
- **前端**：Vue 2 + Element UI + ECharts 构建综合仪表盘，集成高德地图与百度地图，实现动态航线、告警统计、通话饱和度、机场负荷和实时航迹监控。

> 说明：本仓库是课程实训代码与公开脱敏报告的整理归档。原始航空数据、HBase 原始表数据、MySQL 初始化数据及集群部署脚本未包含在仓库中；报告中的成员姓名、学号和贡献度表已做脱敏处理。

## 功能特性

- **登录认证与权限控制**：Spring Security + JWT + Redis，密码使用 BCrypt 加密，前端通过 Axios 拦截器统一携带 Token。
- **动态航线图**：以青岛流亭机场为起点，展示 TOP10 航线的起降机场、坐标和航班频次，并带飞行动画。
- **扇区航班统计**：卡片展示 G/K/E/P/S 等扇区的航班架次，支持历史时间序列动态轮播。
- **航空公司运行分析**：柱状图 + 折线图展示各航空公司指挥架次与延误率。
- **年度告警分析**：按告警类别和告警区域统计，环形饼图、水平条形图展示。
- **通话饱和度监测**：仪表盘展示各扇区通话负荷百分比。
- **机场当前负荷统计**：堆叠柱状图展示各机场起飞/降落架次。
- **实时监控扇区管制**：基于高德地图展示飞机位置、航班号、高度、速度，支持扇区切换、相似航班号提醒和管制指令纠错。
- **数据采集任务**：定时轮询 HBase 七类业务表并推送 Kafka；模拟实时航迹数据按固定间隔循环推送。

## 技术栈

| 层次 | 技术 |
| --- | --- |
| 后端框架 | Spring Boot 2.4.5、Spring MVC、Spring Security |
| 认证与缓存 | JWT（JJWT）、Redis、BCrypt |
| 数据访问 | MyBatis-Plus 3.4.1、MySQL 8、HBase 1.3.1 |
| 消息队列 | Kafka（原生 KafkaProducer 客户端） |
| 前端框架 | Vue 2.6、Vue Router、Vuex、Axios |
| UI 与可视化 | Element UI、ECharts 4.9、vue-amap、百度地图 |
| 开发工具 | IntelliJ IDEA、VS Code、Maven、Git |

## 数据流与模块

```text
HBase 原始数据（Kg_PlanData、Kg_MultiRadarData、Kg_AFTN 等）
        │  Spring Boot 定时任务（TimeTaskService / TimeTask2Service）
        ▼
Kafka Topics（task_PlanData、task_Radar、task_Aftn 等）
        │  课程环境中的消费、清洗与入库
        ▼
MySQL 统计结果（kongguan 库）
        │  Spring Boot REST API（/api/...）
        ▼
Vue 2 + ECharts 大屏 / 高德与百度地图实时监控
```

> 仓库包含定时采集（HBase → Kafka）与查询展示（MySQL → REST API → Vue）两部分；Kafka → MySQL 的消费入库脚本、原始数据和集群环境未随课程资料导出，完整运行需要自行准备相应环境。

### 目录结构

```text
.
├─ backend/                 Spring Boot 后端服务
│  ├─ pom.xml
│  └─ src/main/java/com/qrsoft/
│     ├─ controller/        REST API
│     ├─ service/           定时采集任务与业务统计
│     ├─ mapper/            MyBatis-Plus Mapper
│     ├─ entity/            业务实体
│     ├─ filter/            JWT 登录与鉴权过滤器
│     └─ util/              Kafka、HBase、Token 工具类
├─ frontend/                Vue 2 前端工程
│  ├─ package.json
│  ├─ .env.development      开发环境配置（Key 已替换为占位符）
│  ├─ public/
│  └─ src/
│     ├─ views/             登录、首页仪表盘、实时监控页面
│     ├─ components/        航线、扇区、延误、告警等可视化组件
│     └─ api/               后端接口封装
├─ docs/
│  ├─ images/               系统截图
│  ├─ 航空数据管控系统_课程设计报告_脱敏版.docx
│  └─ 航空数据管控系统_课程设计报告_脱敏版.pdf
├─ README.md
└─ .gitignore
```

## 快速开始

### 1. 环境准备

- JDK 8
- Maven 3.6+
- Node.js 14 / 16（报告记录为 Node.js 18，但原依赖中的 node-sass 4.x 对 Node 版本较敏感；项目源码未使用 SCSS，如安装失败可移除未使用的 node-sass 后重试）
- MySQL 5.7 / 8.0、Redis
- Kafka + ZooKeeper
- Hadoop / HBase 1.3.x

原始集群使用 `node1`、`node2`、`node3` 三台虚拟机；本仓库配置已改为本地占位值，可在 `backend/src/main/resources/` 下按实际环境修改。

### 2. 启动后端

配置文件已去掉明文密码和硬编码密钥，支持通过环境变量注入：

```bash
export MYSQL_HOST=localhost
export MYSQL_PORT=3306
export MYSQL_DATABASE=kongguan
export MYSQL_USERNAME=root
export MYSQL_PASSWORD=your_password
export REDIS_HOST=localhost
export REDIS_PORT=6379
export REDIS_DATABASE=15
export JWT_SECRET=replace-with-a-random-secret-at-least-32-bytes

cd backend
mvn spring-boot:run
```

- 后端默认端口：`8848`
- 接口文档（Swagger）：`http://localhost:8848/doc.html`
- 数据库需预先创建 `kongguan` 库及业务表，HBase 需准备 `Kg_PlanData`、`Kg_MultiRadarData`、`Kg_AFTN`、`Kg_ATCDutyInfo`、`Kg_WarnFlightHistory`、`Kg_WarnSimilarHistory`、`Kg_ATC`、`Kg_CallSaturation` 等原始表。
- 模拟实时航迹的 `TimeTask2Service` 默认读取 `/opt/data/part-00000` 至 `/opt/data/part-00011`，这些预计算数据文件未包含在仓库中。

### 3. 启动前端

```bash
cd frontend
npm install
# 修改 .env.development：填入自己的 VUE_APP_AMAP_KEY 和 VUE_APP_BAIDU_MAP_AK
npm run serve
```

前端开发服务器默认地址：`http://localhost:8089`。

> 地图组件需要高德 Web JS API Key 和百度地图 AK；仓库中的 Key 已替换为占位符，请使用自己申请的 Key。前端工程含较旧的 `node-sass` 依赖，而源码实际未使用 SCSS；如安装失败，可移除未使用的 `node-sass` 后重试，或使用 Node.js 14/16。

## 文档与截图

- 课程设计报告：[脱敏版 DOCX](docs/航空数据管控系统_课程设计报告_脱敏版.docx) ｜ [脱敏版 PDF](docs/航空数据管控系统_课程设计报告_脱敏版.pdf)
- 截图目录：[docs/images](docs/images)

| 登录页 | 航空公司架次与延误率 |
| --- | --- |
| ![登录页](docs/images/login.png) | ![航空公司架次与延误率](docs/images/airline-delay.png) |
| **实时监控扇区管制** | **系统主界面** |
| ![实时监控](docs/images/realtime-monitor.png) | ![系统主界面](docs/images/dashboard.png) |

## 安全与脱敏

- 原始压缩包中的 MySQL 密码、JWT 签名密钥、高德/百度地图 Key 已全部移除；后端改为环境变量或占位符，前端改为 `VUE_APP_*` 环境变量。
- 公开版报告已隐去三位成员的姓名、学号，并移除“分工及贡献度表”；报告正文中的人名改为“成员A/B/C”，课程设计时间按实际学年由 2024 年修正为 2026 年。
- 如果原始 Key、密码或 JWT 密钥曾在公开环境中使用过，建议重新生成 / 修改，避免被他人继续使用。

## 已知限制

- 本仓库是课程实训代码的整理归档，不是可直接一键部署的完整生产系统。
- 原始航空数据、HBase 原始表数据、MySQL 初始化数据、Kafka 消费入库脚本及集群部署文件未包含。
- 运行环境依赖较旧（Spring Boot 2.4.5、Vue 2、HBase 1.3.1、node-sass 4.x 等），在新版本 Node/JDK 上可能需要调整依赖。

## 说明

本项目以 3 人课程小组形式完成课程设计，实际系统开发、前后端联调、课程设计报告与答辩 PPT 主要由李完成。这个仓库主要用于代码与报告的整理展示；如需用于生产或公开演示，请先自行检查数据合规性与第三方接口 Key 的权限。  
