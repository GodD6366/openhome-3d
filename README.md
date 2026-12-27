# openhome-3d

用 Three.js 几何体生成家具、家电和卫浴设施。组件只接收外观参数与显示状态，可以在没有账号、后端和网络的场景里运行。房间坐标、网络连接、设备标识和控制权限由调用方管理。此目录不含家庭布局、照片或设备注册表。

## 模型预览

安装依赖后运行 `pnpm preview`，打开 [本机模型库](http://127.0.0.1:4183/)。可以按商品名、米家型号代码、模型键和外观变体搜索，组合分类与特性筛选。点击卡片后拖动旋转、滚轮或双指缩放，选择固定视角重置缩放。详情显示当前可见几何的包围盒尺寸，支持切换外观和演示状态。

运行 `pnpm build:preview` 生成独立静态目录 `dist/preview/`。使用 HTTP 静态服务器托管即可，Three.js 和模型模块均从相对路径加载。页面从 `MODEL_GROUPS` 读取清单，新增模型自动出现。可在 `preview/labels.js` 补充中文名和可选变体。

产品参考按 `模型键/变体` 记录在 `preview/products.js`。不同商品分别展示，通用外观不继承其他型号。详情中的尺寸是可见模型包围盒，实际产品规格以官方资料为准。只有主动打开产品链接时才访问外部站点。

水槽 `sink` 以台面中心定位，宽度和前后尺寸默认 787 × 490 毫米。`height` 指从槽沿至排水坡最低点的落差，默认按 210 毫米估算。主龙头参考 OL-CFL009，总高 476 毫米，出水高 263 毫米。旁边的 Q1000 是独立净水龙头。

在橱柜中安装时，将 `cabinetWithSinks([{ x: 0, z: 0, yaw: 0 }])` 的返回值作为 `createModel` 和 `createCompactGeometry` 的第二参数。偏移量为相对于柜体中心的毫米数，角度为相对于柜体的度数。自定义水槽尺寸时同时传入 `width` 和 `depth`。开孔不会跨越柜体边界。

冰箱 `fridge` 和燃气热水器 `waterHeater` 仅生成设备。原有安装柜和吊顶请在宿主单独注册与摆放。

## 使用

环境为 Node.js 24+、pnpm 10 和 Three.js 0.180.0。独立仓库可直接运行以下命令。模型检查在 Node 中运行，离线生成几何，不需要 WebGL。

```sh
pnpm install --frozen-lockfile
pnpm check
pnpm --silent run models
pnpm --silent run models curtain
```

最后两条命令返回 JSON。查询单个模型时会额外计算默认姿态下的包围盒，单位毫米。未注册的键返回空数组并以非零状态退出。给 AI 扩展模型时先读 [建模 Skill](skills/openhome-3d/SKILL.md)。

在支持 TypeScript 的 pnpm 工作区中把本仓库置于 packages/openhome-3d，宿主声明 `"openhome-3d": "workspace:*"`，安装同一版本的 three。包入口直接使用 TypeScript 源码，编辑后随宿主重新编译。只做类型检查的宿主请在 tsconfig 启用 `noEmit` 与 `allowImportingTsExtensions`。独立执行 `pnpm build` 可生成 ESM 和类型声明，Node 脚本可从 `./dist/index.js` 引入。使用示例如下。

```ts
import * as THREE from 'three';
import { component, createModel } from 'openhome-3d';

const scene = new THREE.Scene();
const washer = createModel({ model: 'washer', width: 600, depth: 585, height: 900 });
const rack = createModel({ model: 'airer', variant: 'flush', width: 1800 });
rack.position.set(0, 2.5, 0);
scene.add(washer, rack);
component('airer').sync?.(rack, { selected: false, drops: [40] });
```

- `ModelSpec` 中的宽、深、高以毫米计。局部坐标以米计，Y 轴向上，正面朝 +Z。常规家具以底面中心定位，挂件和吊装件按安装面定位。尺寸参数调节各组件声明使用的部分，固定细节保留原比例。模型尺寸为可视化近似值。
- `COMPONENTS` 是可枚举的组件表，`ModelKey` 是键名联合类型。未知键生成中性占位模型。外观和动态状态互相独立，每个实例持有自己的几何与材质。
- `component(key).sync` 只更新该实例。窗帘用 `opening` 表示开度百分比，晾衣机用 `drops` 表示从完全收起到放下的行程百分比。加湿器（`humidifier`） 用 `powered` 控制屏幕，`humidity` 传当前相对湿度（0 到 100），未传时不显示数字。单杆传 `[0]` 隐藏杆和吊索，双杆传 `[0, 65]` 只降下第二根。未上报的位置传 `undefined` 保留上次姿态。
- `fade`、`overhead`、`light` 是供场景决定背面透明、顶部显隐及光源形状的元数据。渲染器、选取、权限与实控都在组件之外。
- 移除实例时，先从场景移除，再遍历子网格释放几何。内置组件的子网格与主网格共享一个材质，只需释放一次。

## 常用模型

| 分类 | 键名与外观 |
| --- | --- |
| 洗护 | `washer` 双区滚筒、`dryer` 烘干机、`wallWasher` 壁挂洗烘机、`airer` 隐形单杆或双杆（`flush`、`dual`） |
| 环境和照明 | `purifier`、`humidifier`、`vent`（`linear` 通长侧送风）、`bathFan`、`occupancy`、`ceiling`、`downlight`、`strip`、`spot`（`recessed` 中央双灯与四角嵌灯） |
| 电视墙 | `tvWall`（墙垛可选 `left` 或 `right`）、`tv`、`console`、`sideChest`、`shelves`（可选 `bamboo`）、`wiringPanel` 嵌墙箱盖 |
| 摄像头 | `camera` 默认单镜头，`variant: 'dual'` 为带角架的倒挂双摄 |
| 布线 | `networkOutlet` 为网络面板，宽度 86 毫米为单口，172 毫米为双口。`ethernetPlug` 默认为 RJ45 水晶头，`gland` 为入箱护线套。轴向为局部 +Y，分别长 41 和 12 毫米 |
| 玄关 | `entryCabinet` 玄关柜、`fullMirror` 黑框穿衣镜（独立组件带静态玻璃，户型场景负责实时反射） |
| 居室 | `bed`（`mist` 雾蓝灰、`sage` 鼠尾草绿）、`bedRail`、`wardrobe`、`niche`、`curtain`、`sheer`、`tvStand`、`drawer`（`stacked` 双抽开放式沙发边几）、`speaker`（可选 `pro`、`pro2`、`play`） |
| 卫浴 | `vanity`（`ceramic` 陶瓷盆）、`mirrorCabinet`（`halo` 圆角背光镜）、`toilet`、`shower`（`hand` 手持花洒）、`showerRail`、`glassDoor` |
| 卫浴配件 | `tiledWall`、`bathWindow`、`tissuePouch` 挂式抽纸、`showerDrain` |
| 餐区 | `door`（`flush` 柜墙隐形门，高度与门洞一致） |
| 厨房和书房 | `oven` 独立微蒸烤一体机、`waterHeater`、`rice`、`fridge`、`dishwasher`、`desk`、`laptop`、`tablet`、`computer`、`evo2` 和 `evo4` 飞牛 NAS |
| 显卡 | `rtx5080Fe` [NVIDIA GeForce RTX 5080 Founders Edition](https://www.nvidia.com/en-us/geforce/graphics-cards/50-series/rtx-5080/)，304 × 137 × 40 mm，双风扇朝 +Z，接口在左端。风扇静止，挡板折耳按卡身尺寸简化。 |

用 `Object.keys(COMPONENTS)` 列出当前版本的全部模型。按实际安装尺寸设置 `width`、`height`、`depth`，再由宿主绑定设备和位置。示例只需组件键和外观参数，请勿附上家庭采购清单、序列号或实体 ID。

## 设备动效

`createModelEffect` 生成单独的 Three.js 局部效果，默认朝 +Z，原点与机身底面中心一致。强度为 0 到 1 的相对值，表示示意流速和范围，不代表实测风速。只在有对应工作状态时挂载。关机、状态不可用、换模式或卸载时调用 `dispose()`，切换模式后重新创建。无需纹理或单独的每设备定时器。

```ts
import { createModel, createModelEffect } from 'openhome-3d';

const spec = { model: 'vent', width: 1400 };
const unit = createModel(spec);
const breeze = createModelEffect(spec, { kind: 'cool', strength: 0.55 });
unit.add(breeze.root);
scene.add(unit);

// 在宿主的渲染循环中、绘制前调用。减少动态效果时保留静帧。
breeze.update(performance.now() / 1000);
// 设备停止工作时调用 breeze.dispose()
```

空调用 `heat`、`cool`、`fan`、`dry`，净化和加湿用 `purify`、`humidify`，排风用 `extract`。洗烘和灶台的 `spin`、`burn` 通过 `part` 区分第一、第二或两侧同时工作。音箱与电视只在播放时启用 `sound` 与 `screen`。单独计算取景或拾取范围时，可以把效果挂在机身外，与机身共享位置和朝向。

## 增加型号

模型可以声明 `landmark: true`，让宿主在简洁视图保留床、桌椅等常用家具。需要降低柜体等模型的遮挡时，提供 `compact(kit)`，以相同原点和朝向构建简化外形。调用 `createCompactGeometry(spec)` 可获得备用几何，未提供精简外形时返回 `undefined`。切换时仅替换网格的 `geometry`，保留原有拾取对象。释放资源时记得同时释放原始和备用几何。设备关联和图层可见性由宿主决定。

自定义组件可以直接传给工厂。需要在户型配置中使用时，把定义加入对应分类，确认唯一键已由 `index.ts` 导出。新分类在 `src/index.ts` 的 `MODEL_GROUPS` 注册一次，分类键与文件名一致。切勿在模型内放入家庭地址、设备标识或鉴权代码。

```ts
import { createModel, type ModelDefinition } from 'openhome-3d';

const sensor: ModelDefinition = {
  defaults: { width: 80, height: 48, depth: 18 },
  build({ b, w, h, d }) {
    b(0, 0, 0, w, h, d, 0xfafafa, 0.006);
    b(0, h / 2, d / 2, 0.012, 0.003, 0.002, 0x5398c3);
  },
};
const mesh = createModel({ model: 'sensor' }, sensor);
```

`build` 中的 `b` 和 `c` 按底边放置长方体和圆柱体，`add` 按几何原点放置自定义形状。静态零件会合并为单个网格。可动零件可以用 `attach` 加到网格下，用 `sync` 变换。保持业务数据和设备指令在外层适配器中。

## 许可与归属

模型提取自 HomeOps，感谢 [HomeLab OS](https://github.com/imetn/homelab-os) 贡献者。沿用 [MITNC-1.0](LICENSE) 使用限制，包含第 2 条。再分发时保留许可。当前通过 Git 使用，未发布到 npm。
