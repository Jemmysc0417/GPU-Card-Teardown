# TEARDOWN / ATLAS — ROG MATRIX RTX 5090

交互式显卡拆解档案。当前收录机型：

**ASUS ROG Matrix GeForce RTX 5090 骇客 · 30 周年纪念版**  
型号代码：`ROG-MATRIX-RTX5090-P32G-30TH`

## 本地运行

站点是纯静态 HTML / CSS / ES Modules；由于使用 ES Module 与本地 Three.js，请通过 HTTP 服务器访问，不能直接双击 `index.html`。

```powershell
cd matrix-teardown
python -m http.server 4173 --bind 127.0.0.1
```

打开 `http://127.0.0.1:4173/`。

Windows 用户也可以直接双击 `start-preview.bat`（需要 Python 3）。
当前会话的预览服务器已运行在此地址。

## 功能

- 程序化 Three.js 三维整卡模型，15 个可独立查看的部件/总成。
- 分解程度 0–100% 连续控制；装配视图 ⇄ 全分解视图。
- 点击三维部件、视口标注或左侧索引，进入该部件规格档案。
- 部件聚焦会自动隔离遮挡上层（如查看 GPU 时收起散热总成）。
- 鼠标/触控旋转、滚轮/按钮缩放、复位、全屏、标注显隐。
- 整卡完整参数表与部件独立参数表；参数来源在「档案说明」中列出。
- 响应式布局：桌面三栏、平板抽屉索引、移动端视图 + 可滚动规格面板。
- 支持深链接，例如 `/?part=gpu&explode=100&labels=1`。

## 文件结构

```text
index.html       页面结构、静态 UI
styles.css       完整设计系统与响应式样式
data.js          机型、整卡参数、15 个部件的数据源
scene.js         程序化 Three.js GPU 模型、相机、拆解与拾取
app.js           界面状态、路由参数、规格面板、交互事件
vendor/          本地 Three.js r170 + OrbitControls
favicon.svg      站点图标
```

## 数据与边界

核心频率、尺寸、显示输出、双路功耗等以 ASUS / NVIDIA 官方资料为准；24+7 相供电、单路 600 W、9 叶风扇等来自第三方拆解/测试并在界面中标明。三维模型为基于公开图片和规格进行的比例化工程可视化，并非 ASUS 官方维修手册或官方产品页。

主要资料：

- ASUS ROG 官方产品页与规格页
- NVIDIA GeForce RTX 5090 官方页面
- TechPowerUp：ROG MATRIX RTX 5090 PCB / 散热拆解
- KitGuru：实机预览与重量工程目标
- ComputerBase：单路 / 双路功耗测试

产品名称与商标归其各自权利人所有。本页面为独立交互概念项目。
