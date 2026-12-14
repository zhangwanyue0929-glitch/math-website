// 展项元数据与正文分别维护，网页目录与数据库使用相同的展签。
(function () {
    var essays = typeof window === "undefined" ? require("./exhibit-essays") : window.SUANJING_ESSAYS;
    var data = {
  "items": [
    {
      "kind": "MATHEMATICIAN",
      "slug": "zuchongzhi",
      "title": "祖冲之",
      "subtitle": "南北朝 · 429—500",
      "imageUrl": "assets/images/mathematicians/zuchongzhi.jpg",
      "imageCaption": "祖冲之 · 后世人物形象示意",
      "demoHref": "classics.html#circle",
      "pageUrl": "person-zuchongzhi.html",
      "diagram": "circle",
      "sortOrder": 1,
      "videoUrl": "assets/video/geyuan.mp4"
    },
    {
      "kind": "MATHEMATICIAN",
      "slug": "liuhui",
      "title": "刘徽",
      "subtitle": "魏晋 · 263 年注《九章算术》",
      "imageUrl": "assets/images/mathematicians/liuhui.jpg",
      "imageCaption": "刘徽 · 后世人物形象示意",
      "demoHref": "classics.html#circle",
      "pageUrl": "person-liuhui.html",
      "diagram": "circle",
      "sortOrder": 2,
      "videoUrl": "assets/video/geyuan.mp4"
    },
    {
      "kind": "MATHEMATICIAN",
      "slug": "yanghui",
      "title": "杨辉",
      "subtitle": "南宋 · 钱塘人，约十三世纪后半叶",
      "imageUrl": "assets/images/mathematicians/yanghui.jpg",
      "imageCaption": "杨辉 · 后世人物形象示意",
      "demoHref": "classics.html#yanghui",
      "pageUrl": "person-yanghui.html",
      "diagram": "pascal",
      "sortOrder": 3,
      "videoUrl": "assets/video/yanghui.mp4"
    },
    {
      "kind": "MATHEMATICIAN",
      "slug": "qinjiushao",
      "title": "秦九韶",
      "subtitle": "南宋 · 《数书九章》成书于 1247 年",
      "imageUrl": "assets/images/mathematicians/qinjiushao.jpg",
      "imageCaption": "秦九韶 · 后世人物形象示意",
      "demoHref": "classic-shushu.html",
      "pageUrl": "person-qinjiushao.html",
      "diagram": "grid",
      "sortOrder": 4,
      "videoUrl": "assets/video/dayan.mp4"
    },
    {
      "kind": "MATHEMATICIAN",
      "slug": "zhushijie",
      "title": "朱世杰",
      "subtitle": "元初 · 字汉卿，号松庭，燕山人",
      "imageUrl": "assets/images/mathematicians/zhushijie.jpg",
      "imageCaption": "朱世杰 · 后世人物形象示意",
      "demoHref": "classic-siyuan.html",
      "pageUrl": "person-zhushijie.html",
      "diagram": "four",
      "sortOrder": 5,
      "videoUrl": "assets/video/siyuan.mp4"
    },
    {
      "kind": "MATHEMATICIAN",
      "slug": "liye",
      "title": "李冶",
      "subtitle": "金元 · 1192—1279",
      "imageUrl": "assets/images/mathematicians/liye.jpg",
      "imageCaption": "李冶 · AI 辅助创作的现代想象图",
      "demoHref": "era-songyuan.html",
      "pageUrl": "person-liye.html",
      "diagram": "city",
      "sortOrder": 6,
      "videoUrl": "assets/video/tianyuan.mp4"
    },
    {
      "kind": "ERA",
      "slug": "xia",
      "title": "夏商周",
      "subtitle": "记数与算筹的早期线索",
      "imageUrl": "",
      "imageCaption": "",
      "demoHref": "abacus.html",
      "pageUrl": "era-xia.html",
      "diagram": "rods",
      "sortOrder": 1,
      "videoUrl": "assets/video/rods.mp4"
    },
    {
      "kind": "ERA",
      "slug": "han",
      "title": "汉代",
      "subtitle": "《周髀算经》与《九章算术》",
      "imageUrl": "",
      "imageCaption": "",
      "demoHref": "classics.html#gougu",
      "pageUrl": "era-han.html",
      "diagram": "gougu",
      "sortOrder": 2,
      "videoUrl": "assets/video/gougu.mp4"
    },
    {
      "kind": "ERA",
      "slug": "wei",
      "title": "魏晋",
      "subtitle": "刘徽注经",
      "imageUrl": "",
      "imageCaption": "",
      "demoHref": "person-liuhui.html",
      "pageUrl": "era-wei.html",
      "diagram": "circle",
      "sortOrder": 3,
      "videoUrl": "assets/video/geyuan.mp4"
    },
    {
      "kind": "ERA",
      "slug": "nanbei",
      "title": "南北朝",
      "subtitle": "祖冲之与祖暅",
      "imageUrl": "",
      "imageCaption": "",
      "demoHref": "person-zuchongzhi.html",
      "pageUrl": "era-nanbei.html",
      "diagram": "circle",
      "sortOrder": 4,
      "videoUrl": "assets/video/geyuan.mp4"
    },
    {
      "kind": "ERA",
      "slug": "songyuan",
      "title": "宋元",
      "subtitle": "天元、四元与实用算法",
      "imageUrl": "",
      "imageCaption": "",
      "demoHref": "classics.html",
      "pageUrl": "era-songyuan.html",
      "diagram": "four",
      "sortOrder": 5,
      "videoUrl": "assets/video/siyuan.mp4"
    },
    {
      "kind": "CLASSIC",
      "slug": "zhoubi",
      "title": "周髀算经",
      "subtitle": "战国至汉代成书的天文数学书",
      "imageUrl": "",
      "imageCaption": "",
      "demoHref": "classics.html#gougu",
      "pageUrl": "classic-zhoubi.html",
      "diagram": "gougu",
      "sortOrder": 1,
      "videoUrl": "assets/video/gougu.mp4"
    },
    {
      "kind": "CLASSIC",
      "slug": "jiuzhang",
      "title": "九章算术",
      "subtitle": "汉代算法的总集，约于东汉定型",
      "imageUrl": "",
      "imageCaption": "",
      "demoHref": "classics.html#gougu",
      "pageUrl": "classic-jiuzhang.html",
      "diagram": "gougu",
      "sortOrder": 2,
      "videoUrl": "assets/video/gougu.mp4"
    },
    {
      "kind": "CLASSIC",
      "slug": "haidao",
      "title": "海岛算经",
      "subtitle": "刘徽的重差术",
      "imageUrl": "",
      "imageCaption": "",
      "demoHref": "person-liuhui.html",
      "pageUrl": "classic-haidao.html",
      "diagram": "island",
      "sortOrder": 3,
      "videoUrl": "assets/video/haidao.mp4"
    },
    {
      "kind": "CLASSIC",
      "slug": "shushu",
      "title": "数书九章",
      "subtitle": "秦九韶，1247 年",
      "imageUrl": "",
      "imageCaption": "",
      "demoHref": "person-qinjiushao.html",
      "pageUrl": "classic-shushu.html",
      "diagram": "grid",
      "sortOrder": 4,
      "videoUrl": "assets/video/dayan.mp4"
    },
    {
      "kind": "CLASSIC",
      "slug": "siyuan",
      "title": "四元玉鉴",
      "subtitle": "朱世杰，1303 年",
      "imageUrl": "",
      "imageCaption": "",
      "demoHref": "person-zhushijie.html",
      "pageUrl": "classic-siyuan.html",
      "diagram": "four",
      "sortOrder": 5,
      "videoUrl": "assets/video/siyuan.mp4"
    },
    {
      "kind": "EXHIBIT",
      "slug": "gougu",
      "title": "勾股定理",
      "subtitle": "中国古代数学实验",
      "imageUrl": "",
      "imageCaption": "",
      "demoHref": "classics.html#gougu",
      "pageUrl": "classics.html#gougu",
      "diagram": "gougu",
      "sortOrder": 1,
      "videoUrl": "assets/video/gougu.mp4"
    },
    {
      "kind": "EXHIBIT",
      "slug": "yanghui",
      "title": "杨辉三角",
      "subtitle": "《详解九章算法》中的三角数表",
      "imageUrl": "",
      "imageCaption": "",
      "demoHref": "classics.html#yanghui",
      "pageUrl": "classics.html#yanghui",
      "diagram": "pascal",
      "sortOrder": 2,
      "videoUrl": "assets/video/yanghui.mp4"
    },
    {
      "kind": "EXHIBIT",
      "slug": "circle",
      "title": "割圆术",
      "subtitle": "刘徽的割圆与圆周率逼近",
      "imageUrl": "",
      "imageCaption": "",
      "demoHref": "classics.html#circle",
      "pageUrl": "classics.html#circle",
      "diagram": "circle",
      "sortOrder": 3,
      "videoUrl": "assets/video/geyuan.mp4"
    },
    {
      "kind": "EXHIBIT",
      "slug": "abacus",
      "title": "传统算盘",
      "subtitle": "上二下五，靠梁为数",
      "imageUrl": "assets/images/abacus/abacus-body-paper.png",
      "imageCaption": "算盘盘面为馆内绘制的教具图。",
      "demoHref": "abacus.html",
      "pageUrl": "abacus.html",
      "diagram": "abacus",
      "sortOrder": 4,
      "videoUrl": "assets/video/suanpan.mp4"
    },
    {
      "kind": "EXHIBIT",
      "slug": "puzzle",
      "title": "益智体验",
      "subtitle": "移形换位的滑块游戏",
      "imageUrl": "assets/images/puzzle/caocao.png",
      "imageCaption": "游戏棋子，不是历史人物肖像。",
      "demoHref": "puzzle.html",
      "pageUrl": "puzzle.html",
      "diagram": "none",
      "sortOrder": 5,
      "videoUrl": "assets/video/huarong.mp4"
    }
  ],
  "survey": [
    {
      "prompt": "您最先浏览了哪个栏目？",
      "options": [
        "首页",
        "发展史或人物",
        "典籍或互动演示",
        "留言、调查或个人中心"
      ]
    },
    {
      "prompt": "哪种展示方式最有助于理解数学原理？",
      "options": [
        "史料原文",
        "现代释义",
        "辅助演示",
        "三种都需要"
      ]
    },
    {
      "prompt": "展签文字是否清晰易读？",
      "options": [
        "清楚",
        "大体清楚",
        "偏难"
      ]
    },
    {
      "prompt": "您是否愿意继续阅读展项详情？",
      "options": [
        "愿意",
        "不确定",
        "不愿意"
      ]
    },
    {
      "prompt": "您最希望增加哪一类内容？",
      "options": [
        "更多古代算题",
        "更多人物专题",
        "练习与自测",
        "维持现在的规模"
      ]
    }
  ]
};
    data.items.forEach(function (item) {
        Object.assign(item, essays[item.kind + ":" + item.slug]);
    });
    if (typeof window !== "undefined") window.SUANJING_CONTENT = data;
    if (typeof module === "object" && module.exports) module.exports = data;
})();
