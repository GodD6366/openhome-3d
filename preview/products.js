// 公开产品参考按建模键和外观精确匹配。设备型号不等于实例 ID，也不表示支持设备控制。
function mi(name, code, kind = 'product') {
  return { name, code, kind, url: 'https://home.mi.com/webapp/content/baike/product/index.html?model=' + code };
}

function shop(name, id, kind = 'product') {
  return { name, kind, url: 'https://www.mi.com/shop/buy/detail?product_id=' + id };
}

export const products = {
  rtx5080Fe: {
    name: 'NVIDIA GeForce RTX 5080 Founders Edition', kind: 'product',
    url: 'https://www.nvidia.com/en-us/geforce/graphics-cards/50-series/rtx-5080/',
  },
  evo2: { name: '飞牛 EVO2 双盘位 NAS', kind: 'product', url: 'https://fnnas.com/product/evo2' },
  evo4: { name: '飞牛 EVO4 四盘位 NAS', kind: 'product', url: 'https://fnnas.com/product/evo4' },
  washer: mi('米家双区洗衣机 Pro 双洗烘 10kg', 'mibx5.washer.x13'),
  dryer: mi('米家热泵烘干机 10kg', 'mibx5.dry.d04'),
  humidifier: mi('米家净化加湿器 3 Max', 'xiaomi.humidifier.ha1'),
  purifier: mi('米家空气净化器 5S', 'xiaomi.airp.va3'),
  camera: mi('小米智能摄像机 C700', 'chuangmi.camera.81ac1'),
  'camera/dual': mi('小米智能摄像机 C500 双摄版', 'mxiang.camera.c500ch'),
  'airer/dual': mi('米家智能双控晾衣机', 'xiaomi.airer.lyj4qc'),
  'airer/flush': mi('米家智能隐形晾衣机', 'xiaomi.airer.lyj3xs'),
  bathFan: mi('米家智能浴霸 S1', 'xiaomi.bhf_light.s1'),
  'bathFan/dual': mi('米家智能双核浴霸', 'xiaomi.bhf_light.v2'),
  speaker: mi('小爱音箱 Pro', 'xiaomi.wifispeaker.lx06'),
  'speaker/play': mi('小爱音箱 Play（2019 款）', 'xiaomi.wifispeaker.lx05'),
  'speaker/pro': mi('Xiaomi 智能音箱 Pro', 'xiaomi.wifispeaker.oh2p'),
  'speaker/pro2': shop('Xiaomi 智能音箱 2 Pro', 26029),
  rice: mi('米家智能变压 IH 电饭煲 4L', 'xiaomi.cooker.cmp1'),
  fridge: mi('米家冰箱 Pro 双系统法式平嵌 508L', 'midjd.fridge.bf10s'),
  hood: mi('米家智能净烟机 P2', 'xiaomi.hood.jyjp2'),
  oven: mi('米家智能微蒸烤一体机 P1 28L', 'xiaomi.oven.p1'),
  dishwasher: mi('米家智能嵌入式洗碗机 16 套 P2', 'xiaomi.dishwasher.p116'),
  hob: shop('米家 P2 烟灶套装 · 定时灶 5200W', 20444, 'approximate'),
  waterHeater: mi('米家智能净垢双循环燃气热水器 P10 16L', 'xiaomi.waterheater.ymm6'),
  sink: mi('单槽水槽 · OL-CFL009 龙头与米家 Q1000 净水龙头', 'xiaomi.waterpuri.q1000', 'part'),
  waterUnit: mi('米家即热净水器 Q1000 · 主机', 'xiaomi.waterpuri.q1000', 'part'),
  'door/lock': mi('小米智能门锁 M30 Pro · 门锁组件', 'xiaomi.lock.s20pro', 'part'),
  vent: mi('米家中央空调 Pro · 风口', 'xiaomi.airc.arf1r1', 'part'),
  contactSensor: mi('小米门窗传感器 2', 'isa.magnet.dw2hl'),
  motionSensor: mi('小米人体传感器 2', 'lumi.motion.bmgl01'),
  vacuum: mi('米家扫拖机器人 5 Pro', 'xiaomi.vacuum.ov21cn'),
  'meshRouter/main': mi('Xiaomi 全屋路由 BE3600 Pro 网线版 · 主路由', 'xiaomi.router.rp01'),
  meshRouter: mi('Xiaomi 全屋路由 BE3600 Pro 网线版 · 子路由', 'xiaomi.router.rp03'),
  'smartPlug/four': mi('小米智能插座 4', 'xiaomi.plug.04'),
  'smartPlug/gateway': mi('米家智能插座蓝牙网关版', 'chuangmi.plug.hmi208'),
  'smartPlug/wifi': mi('小米米家智能插座 WiFi 版', 'chuangmi.plug.m3'),
  'smartPlug/two': mi('米家智能插座 2 蓝牙网关版', 'chuangmi.plug.212a01'),
  safe: mi('米家智能保管箱 30cm', 'lumi.safe.mcn003'),
  labelPrinter: mi('米家标签打印机', 'xiaomi.printer.label'),
  'thermometer/mini': mi('米家智能温湿度计 3 mini', 'xiaomi.sensor_ht.mini'),
  thermometer: mi('米家智能温湿度计 3', 'miaomiaoce.sensor_ht.t9'),
  'massager/waist': mi('米家智能腰部按摩仪', 'xiaomi.magic_touch.yb01'),
  'massager/neck': mi('米家智能颈部按摩仪', 'soocare.magic_touch.m14'),
};
