// levels.js — Echo Isles 的 6 关定义。
// 每关 5 处不同，坐标是场景本地坐标 (0..560, 0..420)，和 scenes.js 里
// 画出来的东西一一对应。kind：
//   missing — 只在左图出现；added — 只在右图出现；
//   color — 两边颜色不一样；moved — 位置挪了，(x,y) 是左图位置，
//   (bx,by) 是右图位置，点中任意一边都算找到。

export const LEVELS = [
  {
    id: 'beach',
    name: '日出沙滩',
    en: 'Sunrise Beach',
    blurb: '清晨的第一缕阳光洒在沙滩上，木船正要出海。',
    diffs: [
      { x: 430, y: 368, r: 30, kind: 'missing', label: '沙滩上的螃蟹' },
      { x: 148, y: 388, r: 28, kind: 'added', label: '多出来的海星' },
      { x: 332, y: 252, r: 36, kind: 'color', label: '木船帆的颜色' },
      { x: 92, y: 72, r: 40, kind: 'moved', bx: 158, by: 72, label: '太阳的位置' },
      { x: 432, y: 62, r: 34, kind: 'missing', label: '天上的一朵云' },
    ],
  },
  {
    id: 'lagoon',
    name: '蓝色泻湖',
    en: 'Blue Lagoon',
    blurb: '阳光穿透清澈的湖水，海龟在珊瑚间慢慢游过。',
    diffs: [
      { x: 280, y: 235, r: 46, kind: 'missing', label: '湖中央的海龟' },
      { x: 482, y: 302, r: 30, kind: 'added', label: '多出来的粉珊瑚' },
      { x: 150, y: 148, r: 30, kind: 'color', label: '小鱼的颜色' },
      { x: 92, y: 382, r: 26, kind: 'moved', bx: 142, by: 382, label: '沙地上的贝壳' },
      { x: 502, y: 205, r: 30, kind: 'missing', label: '右边的一丛海草' },
    ],
  },
  {
    id: 'grove',
    name: '棕榈林',
    en: 'Palm Grove',
    blurb: '鹦鹉站在枝头，椰子熟了，花香引来了蝴蝶。',
    diffs: [
      { x: 402, y: 132, r: 34, kind: 'missing', label: '枝头上的鹦鹉' },
      { x: 122, y: 222, r: 28, kind: 'added', label: '多出来的蝴蝶' },
      { x: 252, y: 362, r: 28, kind: 'color', label: '野花的颜色' },
      { x: 198, y: 182, r: 30, kind: 'moved', bx: 242, by: 182, label: '香蕉的位置' },
      { x: 502, y: 352, r: 30, kind: 'missing', label: '角落里的小棕榈苗' },
    ],
  },
  {
    id: 'bay',
    name: '岩石湾灯塔',
    en: 'Rocky Bay Lighthouse',
    blurb: '傍晚的灯塔亮起，海鸥归巢，浮标在浪里起伏。',
    diffs: [
      { x: 352, y: 82, r: 30, kind: 'missing', label: '天空中的一只海鸥' },
      { x: 452, y: 302, r: 28, kind: 'added', label: '多出来的浮标' },
      { x: 96, y: 92, r: 38, kind: 'color', label: '灯塔灯光的颜色' },
      { x: 482, y: 362, r: 32, kind: 'moved', bx: 428, by: 372, label: '岸边岩石的位置' },
      { x: 96, y: 182, r: 26, kind: 'missing', label: '灯塔上的一扇窗' },
    ],
  },
  {
    id: 'falls',
    name: '瀑布水潭',
    en: 'Waterfall Pool',
    blurb: '瀑布落进碧绿的水潭，青蛙蹲在石头上看鱼游过。',
    diffs: [
      { x: 422, y: 352, r: 30, kind: 'missing', label: '石头上的青蛙' },
      { x: 102, y: 382, r: 28, kind: 'added', label: '多出来的一朵花' },
      { x: 282, y: 332, r: 30, kind: 'color', label: '水潭里鱼的颜色' },
      { x: 202, y: 122, r: 28, kind: 'moved', bx: 252, by: 102, label: '蜻蜓的位置' },
      { x: 502, y: 182, r: 30, kind: 'missing', label: '崖边的一丛蕨叶' },
    ],
  },
  {
    id: 'night',
    name: '月夜小岛',
    en: 'Moonlit Isle',
    blurb: '月亮升起来了，萤火虫点亮了夜，独木舟还停在岸边。',
    diffs: [
      { x: 112, y: 132, r: 32, kind: 'missing', label: '棕榈上的猫头鹰' },
      { x: 402, y: 72, r: 32, kind: 'added', label: '多出来的一颗流星' },
      { x: 452, y: 362, r: 30, kind: 'color', label: '灯笼的光色' },
      { x: 302, y: 302, r: 38, kind: 'moved', bx: 352, by: 302, label: '独木舟的位置' },
      { x: 202, y: 252, r: 30, kind: 'missing', label: '草丛里的一群萤火虫' },
    ],
  },
];
