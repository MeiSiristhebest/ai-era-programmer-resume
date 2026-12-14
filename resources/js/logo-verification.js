/**
 * 微标库官方比对台账 —— 47 条逐一核对结论（唯一真相源）
 *
 * 字段：[logo_url, 机构名, 状态, 证据, 来源链接, 档位?]
 * - 状态：ok（与官方一致） / nonoff（非官方原件） / unknown（未核实） / diff（有偏差）
 * - 档位：A 官网文件或官网页头；B 第三方权威源逐项比对；C 非官方原件；D 未核实
 *   省略时按状态推断：ok→A、nonoff→C、unknown→D
 *
 * 维护规则：改资产或补证后同步改这里，并跑 `python3 -m unittest tests.test_core`
 * （会校验条数、状态分布、每条都能在 icons.js 找到对应资产）。
 * 核对方法见 SKILL.md「官网核对方法」。
 */
window.LOGO_VERIFICATION = [
  ['/logos/bytedance.svg','字节跳动 ByteDance','ok','官网页头 ByteDance 字标 + 同款竖条图形','https://www.bytedance.com/'],
  ['/logos/tencent.png','腾讯 Tencent','nonoff','企鹅属 QQ 品牌，腾讯集团官方标是蓝色斜体「Tencent 腾讯」字标（tencent.com 可证）。按你要求继续用企鹅，所以这条如实标「非官方原件」','https://www.tencent.com/zh-cn/'],
  ['/logos/tencentcloud.svg','腾讯云 Tencent Cloud','ok','已删掉多余英文，只留云形，与 cloud.tencent.com 的 favicon 完全一致','https://cloud.tencent.com/'],
  ['/logos/wechat.svg','微信 WeChat','ok','weixin.qq.com 官网页头就是白色双气泡 + 微信（品牌绿底），与本图同一图形，只是官方用白线版','https://weixin.qq.com/'],
  ['/logos/alibaba.svg','阿里巴巴 Alibaba','ok','官网 favicon 与页头均为同一橙色 a','https://www.alibaba.com/'],
  ['/logos/tmall.png','天猫 Tmall','ok','已换成官方猫头 + 天猫，与 tmall.com 的 favicon 同形','https://www.tmall.com/'],
  ['/logos/xianyu.svg','闲鱼 Xianyu','ok','页头为黄底「闲鱼」','https://2.taobao.com/'],
  ['/logos/baidu.svg','百度 Baidu','ok','官网 favicon 与本图同款蓝色熊掌 du','https://www.baidu.com/favicon.ico'],
  ['/logos/meituan.svg','美团 Meituan','ok','页头为黄底黑字「美团」','https://www.meituan.com/'],
  ['/logos/dianping.svg','大众点评 Dianping','ok','官网页头为橙色人形 + 大众点评，与本图同款','https://www.dianping.com/'],
  ['/logos/eleme.svg','饿了么 Ele.me','nonoff','蓝块 + 白 e 是按旧字标重组的；ele.me 现已跳转淘宝闪购，官方图标文件取不到','https://www.ele.me/'],
  ['/logos/jd.svg','京东 JD','ok','corporate.jd.com 官网页头为 JOY 狗 + JINGDONG 字标；本图是官方 App 图标形态（红底白狗头），同属官方','https://corporate.jd.com/'],
  ['/logos/xiaomi.svg','小米 Xiaomi','ok','官网 favicon 为同款橙色方块 mi','https://www.mi.com/favicon.ico'],
  ['/logos/kuaishou.svg','快手 Kuaishou','ok','页头为同款橙色快手图形','https://www.kuaishou.com/'],
  ['/logos/bilibili.svg','哔哩哔哩 Bilibili','ok','官网 favicon 为同款蓝色小电视','https://www.bilibili.com/favicon.ico'],
  ['/logos/didi.svg','滴滴 DiDi','ok','官网页头为同款 DiDi 字标','https://www.didiglobal.com/'],
  ['/logos/dongchedi.svg','懂车帝 Dongchedi','ok','官网页头为黄色 A + 懂车帝 + www.dongchedi.com，与本图完全一致','https://www.dongchedi.com/'],
  ['/logos/xiaohongshu.svg','小红书 Xiaohongshu','ok','库内是官方红色字标（App 图标另有红底白字形态，同属官方用法）','https://www.xiaohongshu.com/'],
  ['/logos/alipay.svg','支付宝 Alipay','ok','官网页头为「支」+ 支付宝，与本图蓝色方块一致','https://www.alipay.com/'],
  ['/logos/deepseek.svg','DeepSeek 深度求索','ok','官网 favicon 为同款蓝色鲸鱼','https://www.deepseek.com/favicon.ico'],
  ['/logos/zhihu.svg','知乎 Zhihu','ok','官网 favicon 为同款蓝色「知」','https://www.zhihu.com/favicon.ico'],
  ['/logos/dji.svg','大疆 DJI','ok','官网 favicon 与页头均为同款 dji 字标','https://www.dji.com/favicon.ico'],
  ['/logos/huawei.png','华为 Huawei','ok','已换成官网标志文件：红色花瓣 + HUAWEI，一个元素不缺','https://www.huawei.com/cn/'],
  ['/logos/google.svg','Google 谷歌','ok','google.com 首页 503，但 Google 自家 CDN 的官方标志文件（googleg 1800×360）为四色 Google 标，本图四色 G 与之同源','https://www.gstatic.com/images/branding/googleg/1x/googleg_standard_color_48dp.png'],
  ['/logos/microsoft.svg','Microsoft 微软','ok','官网 favicon 为同款四色方块','https://www.microsoft.com/favicon.ico'],
  ['/logos/pku.svg','北京大学 (PKU)','ok','官网页头校徽与本图同款（深红圆徽）','https://www.pku.edu.cn/'],
  ['/logos/thu.png','清华大学 (THU)','ok','官网页头校徽与本图同款（清华紫）','https://www.tsinghua.edu.cn/'],
  ['/logos/fdu.svg','复旦大学 (FDU)','ok','官网页头校徽与本图同款（蓝色圆徽）','https://www.fudan.edu.cn/'],
  ['/logos/sjtu.png','上海交通大学 (SJTU)','ok','官网页头校徽与本图同款（红色齿轮圆徽）','https://www.sjtu.edu.cn/'],
  ['/logos/zju.svg','浙江大学 (ZJU)','ok','官网页头校徽与本图同款（蓝色求是鹰）','https://www.zju.edu.cn/'],
  ['/logos/nju.png','南京大学 (NJU)','ok','官网页头校徽与本图同款（紫色盾徽）','https://www.nju.edu.cn/'],
  ['/logos/whu.png','武汉大学 (WHU)','ok','原文件是绿环 + 蓝楼的双色坏版本，已按官方单色深蓝修正（#074B7A）','https://www.whu.edu.cn/'],
  ['/logos/hust.png','华中科技大学 (HUST)','ok','官网 hust.edu.cn 全站 503；改第三方权威源比对：百科条目「校标」与会议官网透明 logo，外环英文、红色毛体校名、HUST、明德厚学 求是创新、WUHAN CHINA 逐项吻合','https://www.baike.com/wikiid/7153247437188022272','B'],
  ['/logos/sysu.svg','中山大学 (SYSU)','ok','官网页头校徽与本图同款（绿色圆徽）','https://www.sysu.edu.cn/'],
  ['/logos/hit.png','哈尔滨工业大学 (HIT)','ok','官网页头校徽与本图同款（蓝色圆徽）','https://www.hit.edu.cn/'],
  ['/logos/xjtu.png','西安交通大学 (XJTU)','ok','官网页头校徽与本图同款（深蓝圆徽）','https://www.xjtu.edu.cn/'],
  ['/logos/uestc.svg','电子科技大学 (UESTC)','ok','官网页头校徽与本图同款（蓝色圆标）','https://www.uestc.edu.cn/'],
  ['/logos/tongji.png','同济大学 (TONGJI)','ok','官网页头校徽与本图同款（蓝色圆徽）','https://www.tongji.edu.cn/'],
  ['/logos/ruc.png','中国人民大学 (RUC)','ok','官网页头校徽与本图同款（红色圆徽）','https://www.ruc.edu.cn/'],
  ['/logos/szu.svg','深圳大学 (SZU)','ok','官网页头校徽与本图同款（深红圆徽）','https://www.szu.edu.cn/'],
  ['/logos/shanghaitech.svg','上海科技大学','ok','官网页头校徽与本图同款（红色圆徽）','https://www.shanghaitech.edu.cn/'],
  ['/logos/ustc.png','中国科学技术大学 (USTC)','ok','取自官网标志文件；已压成官方单色 #034EA1，去掉白描边光晕','https://www.ustc.edu.cn/'],
  ['/logos/bupt.png','北京邮电大学 (BUPT)','nonoff','官网全站 412（浏览器也打不开），用百科条目校徽原图','https://www.baike.com/wikiid/7226608502042279973'],
  ['/logos/xmu.png','厦门大学 (XMU)','ok','与官网标志同款圆徽；已把偏亮蓝对齐官网色 #0D2F6E','https://www.xmu.edu.cn/images/logo2.png'],
  ['/logos/cuhk.png','香港中文大学 (CUHK)','ok','官网 favicon 为同款紫金盾徽','https://www.cuhk.edu.hk/favicon.ico'],
];
