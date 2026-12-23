// src/game.js — Cohesive Cozy Kingdom & Museum Collection RPG Engine:
// 1. Eye-Comfort Low-Glare Rendering (3 adjustable warmth/brightness modes, zero white screen flashes)
// 2. Complete 5-Category, 20-Exhibit 3D Royal Museum & Ecological Aquarium + Full Item Purpose Encyclopedia
// 3. Logical 3-Zone Agriculture (Veggie/Grain Loam, Berry & Dairy Ranch with Cow/Hens, Tea & Cotton Silk Terrace)
// 4. Realistic Culinary Kitchen Workflow (Walnut Cutting Board Prep -> Wok/Oven Sizzle -> Porcelain Plating)
// 5. 7 Specialized NPCs, 4 Working 3D Servants + Royal Storage Chest, 4 Adoptable Skill Pets
// 6. Distinct Day vs. Night Ecological Activities & Clear 6-Chapter Kingdom Storyline!
(function () {
  const PAL = window.ISLE_PALETTE;
  const MODELS = window.ISLE_MODELS;
  const AUDIO = window.COZY_AUDIO;
  const SAVE_KEY = 'yangyang_kingdom_v6';

  const canvas = document.getElementById('game-canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  if ('outputColorSpace' in renderer && THREE.SRGBColorSpace) {
    renderer.outputColorSpace = THREE.SRGBColorSpace;
  } else if (THREE.sRGBEncoding) {
    renderer.outputEncoding = THREE.sRGBEncoding;
  }
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.82; // Soft eye-comfort default exposure!
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x78566e, 0.0042);

  const camera = new THREE.PerspectiveCamera(43, window.innerWidth / window.innerHeight, 0.25, 420);

  // EYE-COMFORT SOFT LIGHTING
  const ambientLight = new THREE.AmbientLight(0xc2a6c4, 0.44);
  scene.add(ambientLight);
  const hemiLight = new THREE.HemisphereLight(0xd4a8c4, 0x4b6e53, 0.94);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xeba86e, 1.25);
  sunLight.position.set(28, 24, -36);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 160;
  const sd = 42;
  sunLight.shadow.camera.left = -sd;
  sunLight.shadow.camera.right = sd;
  sunLight.shadow.camera.top = sd;
  sunLight.shadow.camera.bottom = -sd;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);
  scene.add(sunLight.target);

  const fillLight = new THREE.DirectionalLight(0x9e76a6, 0.32);
  fillLight.position.set(-24, 15, 30);
  scene.add(fillLight);

  // BUILD WORLD, PRINCESS, 7 NPCs, 4 SERVANTS & 4 PETS
  const world = window.ISLE_WORLD.buildWorld(scene);
  const princess = window.ISLE_PRINCESS.createPrincess(scene);
  const villagers = window.ISLE_PRINCESS.createVillagers(scene, world);
  const servants = window.ISLE_PRINCESS.createServants(scene, world);
  const pets = window.ISLE_PRINCESS.createPets(scene, world);

  const fishState = { spot: null, phase: 'none', timer: 0, bobX: 0, bobZ: 0 };

  // =========================================================================
  // COMPLETE ITEM ENCYCLOPEDIA (Clear Origin, Day/Night Window & Exact Purpose!)
  // =========================================================================
  const ITEMS = {
    // Building Materials
    wood:    { name: '晴风暖木', icon: '🪵', cat: 'mat', sell: 6, color: 0xa87045, source: '林地木桩挥斧砍伐 / 矿木佣人产出', usage: '扩建新领地、修桥与建造庄园设施的基础木材' },
    stone:   { name: '山谷青石', icon: '🪨', cat: 'mat', sell: 8, color: 0x85838c, source: '岩石矿点开采 / 矿木佣人产出', usage: '扩建茶桑梯田、星晶矿谷、温泉与许愿池的石材' },
    crystal: { name: '紫罗兰星晶', icon: '💎', cat: 'mat', sell: 24, color: 0xa663e0, museumCat: 'mineral', museumPerk: '采集工具强化', source: '北岭星晶矿谷 / 灯塔岛矿点开采', usage: '【可馆藏】亦可用于扩建温泉、灯塔长桥与裁制女皇礼服' },

    // Seeds (Grouped by 3 Logical Agricultural Zones!)
    seed_wheat:   { name: '金穗小麦种', icon: '🌾', cat: 'seed', zone: 'veggie', buy: 3, sell: 1, crop: 'wheat', source: '农艺师月禾种子铺', usage: '种于【黑土菜园】，收获小麦用于烘焙松饼与海鲜派' },
    seed_tomato:  { name: '红熟番茄种', icon: '🍅', cat: 'seed', zone: 'veggie', buy: 4, sell: 2, crop: 'tomato', source: '农艺师月禾种子铺', usage: '种于【黑土菜园】，收获番茄做番茄炒蛋与茄汁海鲜煲' },
    seed_potato:  { name: '沙瓤土豆种', icon: '🥔', cat: 'seed', zone: 'veggie', buy: 4, sell: 2, crop: 'potato', source: '农艺师月禾种子铺', usage: '种于【黑土菜园】，收获土豆搭配香煎黄油鱼排' },
    seed_pumpkin: { name: '奶油南瓜种', icon: '🎃', cat: 'seed', zone: 'veggie', buy: 5, sell: 2, crop: 'pumpkin', source: '农艺师月禾种子铺', usage: '种于【黑土菜园】，收获蜜南瓜熬制奶油浓汤' },

    seed_berry:   { name: '绯云甜莓种', icon: '🍓', cat: 'seed', zone: 'berry', buy: 5, sell: 2, crop: 'berry', source: '农艺师月禾种子铺', usage: '种于【向阳牧场红壤田】，收获甜莓烘焙鲜莓松饼' },
    seed_tea:     { name: '云雾茶树苗', icon: '🍃', cat: 'seed', zone: 'tea_silk', buy: 6, sell: 3, crop: 'tea', source: '农艺师月禾种子铺', usage: '种于【茶桑梯田】，采摘清香茶叶冲泡下午茶' },
    seed_cotton:  { name: '云绒棉花种', icon: '☁️', cat: 'seed', zone: 'tea_silk', buy: 5, sell: 2, crop: 'cotton', source: '农艺师月禾种子铺', usage: '种于【茶桑梯田】，收获云绒棉送去城堡织坊做新衣' },
    seed_tulip:   { name: '染色郁金香种', icon: '🌷', cat: 'seed', zone: 'tea_silk', buy: 7, sell: 3, crop: 'tulip', source: '农艺师月禾种子铺', usage: '种于【茶桑梯田】或果莓园，用于高级礼服染色与售卖' },

    // Harvested Crops & Ranch Dairy/Eggs
    wheat:   { name: '金穗小麦', icon: '🌾', cat: 'crop', sell: 10, color: 0xdfb448, source: '黑土菜园收获 / 农夫佣人', usage: '厨房烘焙【鲜莓松饼】【皇家海鲜派】的主食面粉原料' },
    tomato:  { name: '红熟番茄', icon: '🍅', cat: 'crop', sell: 11, hunger: 14, mood: 6, energy: 8, color: 0xd93b3b, source: '黑土菜园收获 / 农夫佣人', usage: '厨房烹制【番茄嫩滑炒蛋】【鲜虾茄汁海鲜煲】' },
    potato:  { name: '沙瓤土豆', icon: '🥔', cat: 'crop', sell: 11, hunger: 16, energy: 10, color: 0xb88b58, source: '黑土菜园收获', usage: '厨房烹制【香煎黄油鲜鱼排】经典配菜' },
    pumpkin: { name: '奶油蜜南瓜', icon: '🎃', cat: 'crop', sell: 15, hunger: 20, mood: 8, energy: 10, color: 0xd97524, source: '黑土菜园收获', usage: '厨房搭配鲜奶熬制【奶油南瓜浓汤】' },
    berry:   { name: '绯云甜莓', icon: '🍓', cat: 'crop', sell: 13, hunger: 14, mood: 12, energy: 10, color: 0xd93856, source: '向阳牧场果莓田收获', usage: '厨房烘焙【鲜莓鸡蛋松饼】或直接品尝' },
    apple:   { name: '西谷蜜苹果', icon: '🍎', cat: 'crop', sell: 10, hunger: 16, mood: 10, energy: 12, color: 0xd43838, source: '西谷苹果林摇树采收', usage: '搭配茶叶冲泡【苹果清香下午茶】或直接品尝' },
    tea:     { name: '云雾清茶叶', icon: '🍃', cat: 'crop', sell: 16, color: 0x4d9954, source: '云雾茶桑梯田采摘', usage: '厨房冲泡【苹果清香下午茶】恢复大量心情与精力' },
    cotton:  { name: '云绒棉花', icon: '☁️', cat: 'mat', sell: 14, color: 0xefe9df, source: '茶桑梯田收获', usage: '城堡纺车裁制各类皇家技能礼服的核心织物' },
    tulip:   { name: '流光郁金香', icon: '🌷', cat: 'mat', sell: 22, mood: 20, color: 0xe0639f, source: '茶桑梯田收获', usage: '高级礼服天然花瓣染料，亦可高价出售给商行' },
    milk:    { name: '牧场鲜牛奶', icon: '🥛', cat: 'crop', sell: 16, hunger: 22, energy: 18, color: 0xf3ede2, source: '向阳牧场照料奶牛「花花」/ 牧人佣人', usage: '厨房熬制【奶油南瓜浓汤】【皇家金穗海鲜派】必用奶源' },
    egg:     { name: '农家土鸡蛋', icon: '🥚', cat: 'crop', sell: 12, hunger: 15, energy: 12, color: 0xf2dfc4, source: '向阳牧场母鸡窝拾取 / 牧人佣人', usage: '厨房烹制【番茄嫩滑炒蛋】【鲜莓鸡蛋松饼】必用蛋品' },

    // Fish (Clearly Split into Culinary Cooking Fish vs. Museum Aquarium Collector Fish & Day/Night!)
    fish_bass:   { name: '海湾鲜鲈', icon: '🐠', cat: 'fish', sell: 16, color: 0x4da885, timeTag: '全天', source: '海港栈桥钓场（全天）', usage: '【食用主材鱼】肉质细嫩，适合做【香煎黄油鲜鱼排】' },
    fish_cray:   { name: '溪谷河虾', icon: '🦀', cat: 'fish', sell: 18, color: 0xd44d35, timeTag: '☀️白天', source: '西谷瀑布溪潭（白天）', usage: '【食用主材鲜虾】适合与番茄同炖【鲜虾茄汁海鲜煲】' },
    fish_bream:  { name: '金鳞真鲷', icon: '🐟', cat: 'fish', sell: 22, color: 0xe07b91, timeTag: '☀️白天', source: '海港栈桥 / 灯塔海域（白天）', usage: '【上等食用鱼】可做【香煎黄油鱼排】或大菜【皇家海鲜派】' },
    fish_squid:  { name: '夜光柔鱼', icon: '🦑', cat: 'fish', sell: 26, color: 0x7a9cf0, timeTag: '🌙夜晚', source: '海港栈桥钓场（18:30后夜晚专属）', usage: '【夜行食用鱼】可做【鲜虾茄汁海鲜煲】或售予船长换灯油' },

    fish_koi:    { name: '绯红龙凤锦鲤', icon: '🐡', cat: 'fish', sell: 42, color: 0xe68a2e, timeTag: '☀️白天', museumCat: 'aquatic', museumPerk: '每日馆藏津贴+15💰', source: '西谷瀑布溪潭（白天稀有）', usage: '【珍稀馆藏鱼】可献入广场水族馆实景游动展示，多余可高价出售' },
    fish_salmon: { name: '月光琉璃银鲑', icon: '🌟', cat: 'fish', sell: 52, color: 0x6ec2e6, timeTag: '🌙夜晚', museumCat: 'aquatic', museumPerk: '每日馆藏津贴+20💰', source: '远海灯塔钓场（18:30后夜晚专属）', usage: '【珍稀馆藏鱼】献入水族馆夜间柔光游动，亦可做顶级海鲜派' },
    fish_dragon: { name: '黄金皇冠海龙', icon: '👑', cat: 'fish', sell: 78, color: 0xebb93b, timeTag: '🌙夜晚+秘饵', museumCat: 'aquatic', museumPerk: '全岛钓鱼双倍鱼获率+25%', source: '海港/灯塔（夜晚携带🪱深海秘饵垂钓）', usage: '【传说镇馆神鱼】献入水族馆永久提升钓鱼双倍收获率！' },

    // Museum Relics, Minerals & Day/Night Ecological Curios!
    relic_nautilus:  { name: '七彩鹦鹉螺', icon: '🐚', cat: 'relic', sell: 36, color: 0xe89eb8, museumCat: 'aquatic', museumPerk: '每日馆藏津贴+15💰', source: '金沙滩 / 灯塔海岸拾取', usage: '【奇珍水族馆藏】献入水族馆陈列，多余可售予船长' },
    relic_amber:     { name: '远古松脂蜜蜡', icon: '🟠', cat: 'relic', sell: 38, color: 0xe08d2b, museumCat: 'mineral', museumPerk: '砍树与采石效率翻倍(一击即破)', source: '砍伐林地暖木时概率伴生掉落', usage: '【晶矿奇石馆藏】入馆后永久强化斧镐，砍木挖石一击即破！' },
    relic_meteor:    { name: '天外陨铁星核', icon: '🌠', cat: 'relic', sell: 55, color: 0x6c7ae0, timeTag: '🌙夜晚', museumCat: 'mineral', museumPerk: '采矿双倍产出率+30%', source: '夜晚流星陨石坠落开采必得', usage: '【晶矿奇石馆藏】入馆后永久提升矿脉双倍产出率' },
    relic_jade:      { name: '翡翠温玉髓', icon: '🟢', cat: 'relic', sell: 46, color: 0x4dbf99, museumCat: 'mineral', museumPerk: '日常劳作精力消耗减半', source: '开采青石/星晶矿脉或温泉岩壁伴生', usage: '【晶矿奇石馆藏】入馆后温养身心，劳作精力消耗减半' },

    relic_astrolabe: { name: '旧王朝航海星盘', icon: '🧭', cat: 'relic', sell: 50, color: 0xe0b048, museumCat: 'relic', museumPerk: '所有庄园佣人采集速度+25%', source: '金沙滩漂流宝箱开启出土', usage: '【航海古物馆藏】入馆后指引航向，庄园佣人干活效率+25%' },
    relic_coin:      { name: '古代人鱼金章', icon: '🪙', cat: 'relic', sell: 44, color: 0xdfb23d, museumCat: 'relic', museumPerk: '全岛商店出售价格+20%', source: '菜园翻土收获或钓鱼宝匣随机出土', usage: '【航海古物馆藏】入馆后商脉亨通，卖货收益永久+20%' },
    relic_scroll:    { name: '星灯建岛残卷', icon: '📜', cat: 'relic', sell: 48, color: 0xd9c298, museumCat: 'relic', museumPerk: '王国繁荣经验获取+25%', source: '扩建开辟任意新领地时出土奖励', usage: '【航海古物馆藏】记载海岛历史，入馆后繁荣升级加快25%' },
    relic_musicbox:  { name: '琉璃八音盒', icon: '🎼', cat: 'relic', sell: 52, color: 0xc89ef0, museumCat: 'relic', museumPerk: '每日清晨额外获赠20金币祝福', source: '星光许愿喷泉投币许愿出土', usage: '【航海古物馆藏】入馆后为海岛带来晨曦祝福津贴' },

    butterfly:       { name: '翠羽凤尾蝶', icon: '🦋', cat: 'relic', sell: 28, color: 0x52d1a2, timeTag: '☀️白天', museumCat: 'ecology', museumPerk: '农田作物生长速度+25%', source: '☀️白天在花草坪与西谷果林飞舞捕捉', usage: '【奇虫灵植馆藏】入馆后授粉增产，全岛农作物生长加快25%' },
    king_firefly:    { name: '金辉流萤王', icon: '✨', cat: 'relic', sell: 34, color: 0xebd85e, timeTag: '🌙夜晚', museumCat: 'ecology', museumPerk: '公主手持提灯永久免耗灯油', source: '🌙夜晚在樱花林捕捉萤火虫时概率捕获', usage: '【奇虫灵植馆藏】入馆后赐予流萤微光，夜晚提灯不再耗油！' },
    moonflower:      { name: '月华夜昙花', icon: '🌙', cat: 'relic', sell: 40, color: 0x8cc8ff, timeTag: '🌙夜晚', museumCat: 'ecology', museumPerk: '夜间稀有鱼与流星出现率提升', source: '🌙夜晚18:30后在茶桑梯田或翡翠温泉盛开采摘', usage: '【奇虫灵植馆藏】入馆后凝聚月华，提升夜晚奇遇概率' },
    truffle:         { name: '松露黄金菇', icon: '🍄', cat: 'crop', sell: 32, hunger: 20, mood: 18, energy: 20, color: 0xc88d32, timeTag: '☀️白天', museumCat: 'ecology', museumPerk: '厨房完美火候双倍出菜率提升', source: '☀️白天在西谷苹果林树根下采摘', usage: '【奇虫灵植馆藏】珍稀菌菇，亦可直接品尝或售卖' },

    // Realistic Culinary Dishes!
    dish_egg_tomato: { name: '番茄嫩滑炒蛋', icon: '🍳', cat: 'dish', sell: 32, hunger: 40, mood: 22, energy: 28, source: '皇家厨房（🍅番茄1 + 🥚鸡蛋1）', usage: '酸甜开胃的家常热菜，恢复饱腹与精力，村民常点菜品' },
    dish_muffin:     { name: '鲜莓鸡蛋松饼', icon: '🥞', cat: 'dish', sell: 44, hunger: 48, mood: 32, energy: 34, buff: 'speed', buffName: '⚡ 轻快步 (+20%移速)', museumCat: 'culinary', museumPerk: '御膳名录：移速微幅永久提升', source: '皇家厨房（🌾小麦1 + 🥚鸡蛋1 + 🍓甜莓1）', usage: '【可献入御膳馆藏】品尝后获得移速+20%增益，或高价交付订单' },
    dish_soup:       { name: '奶油南瓜浓汤', icon: '🍲', cat: 'dish', sell: 42, hunger: 52, mood: 26, energy: 36, buff: 'harvest', buffName: '🍀 丰收运 (采集双倍+35%)', museumCat: 'culinary', museumPerk: '御膳名录：农牧售价微幅提升', source: '皇家厨房（🎃南瓜1 + 🥛鲜奶1）', usage: '【可献入御膳馆藏】品尝后大幅提升种田采矿双倍产出概率' },
    dish_steak:      { name: '香煎黄油鱼排', icon: '🍱', cat: 'dish', sell: 46, hunger: 54, mood: 28, energy: 35, buff: 'angler', buffName: '🎣 垂钓直觉 (极速咬钩)', museumCat: 'culinary', museumPerk: '御膳名录：钓鱼等待时间缩短', source: '皇家厨房（🐟海鲈/真鲷1 + 🥔土豆1）', usage: '【可献入御膳馆藏】外焦里嫩配土豆，品尝后钓鱼极速咬钩' },
    dish_stew:       { name: '鲜虾茄汁海鲜煲', icon: '🥘', cat: 'dish', sell: 48, hunger: 56, mood: 30, energy: 40, buff: 'night', buffName: '🌙 夜巡明灯 (免耗油+夜钓UP)', source: '皇家厨房（🦀河虾/🦑夜光鱼1 + 🍅番茄1）', usage: '浓郁鲜美的海鲜砂锅，夜晚探索与夜钓前必吃暖身菜' },
    dish_tea:        { name: '苹果清香下午茶', icon: '🍵', cat: 'dish', sell: 38, hunger: 26, mood: 55, energy: 48, buff: 'speed', buffName: '🌸 茶香轻盈 (+20%移速)', source: '皇家厨房（🍃云雾茶1 + 🍎蜜苹果1）', usage: '果香茶韵交融，瞬间恢复大量心情与充沛精力' },
    dish_pie:        { name: '皇家金穗海鲜派', icon: '🥧', cat: 'dish', sell: 88, hunger: 95, mood: 60, energy: 70, buff: 'royal', buffName: '👑 皇室盛宴 (全增益激活!)', museumCat: 'culinary', museumPerk: '御膳镇馆名菜：村民订单赏金+25%', source: '皇家厨房（🐟真鲷/银鲑1 + 🌾小麦1 + 🥛鲜奶1）', usage: '【御膳镇馆名菜】集齐移速、丰收与秒钓三大皇室增益！' }
  };

  // All 20 Museum Collectible IDs in clean category order
  const MUSEUM_CATEGORIES = [
    { id: 'aquatic',  label: '🐟 奇珍水族 (4)', items: ['fish_koi', 'fish_salmon', 'fish_dragon', 'relic_nautilus'] },
    { id: 'mineral',  label: '💎 晶矿奇石 (4)', items: ['crystal', 'relic_amber', 'relic_meteor', 'relic_jade'] },
    { id: 'relic',    label: '🏺 航海古物 (4)', items: ['relic_astrolabe', 'relic_coin', 'relic_scroll', 'relic_musicbox'] },
    { id: 'ecology',  label: '🦋 奇虫灵植 (4)', items: ['butterfly', 'king_firefly', 'moonflower', 'truffle'] },
    { id: 'culinary', label: '🍽️ 皇室御膳 (4)', items: ['dish_muffin', 'dish_soup', 'dish_steak', 'dish_pie'] }
  ];
  const ALL_MUSEUM_IDS = MUSEUM_CATEGORIES.reduce((acc, c) => acc.concat(c.items), []);

  // REALISTIC CULINARY RECIPES
  const COOK_RECIPES = [
    { id: 'dish_egg_tomato', short: '🍅番茄1 + 🥚鸡蛋1', req: { tomato: 1, egg: 1 }, prepModels: ['tomato', 'egg'] },
    { id: 'dish_soup',       short: '🎃南瓜1 + 🥛鲜奶1', req: { pumpkin: 1, milk: 1 }, prepModels: ['pumpkin', 'milk'] },
    { id: 'dish_muffin',     short: '🌾小麦1 + 🥚鸡蛋1 + 🍓甜莓1', req: { wheat: 1, egg: 1, berry: 1 }, prepModels: ['wheat', 'egg', 'berry'] },
    { id: 'dish_steak',      short: '🐟海鲈/真鲷1 + 🥔土豆1', fishPool: ['fish_bass', 'fish_bream'], req: { potato: 1 }, prepModels: ['fish_bream', 'potato'] },
    { id: 'dish_stew',       short: '🦀河虾/🦑柔鱼1 + 🍅番茄1', fishPool: ['fish_cray', 'fish_squid'], req: { tomato: 1 }, prepModels: ['fish_cray', 'tomato'] },
    { id: 'dish_tea',        short: '🍃云雾茶1 + 🍎苹果1', req: { tea: 1, apple: 1 }, prepModels: ['tea', 'apple'] },
    { id: 'dish_pie',        short: '🐟真鲷/银鲑1 + 🌾小麦1 + 🥛鲜奶1', fishPool: ['fish_bream', 'fish_salmon'], req: { wheat: 1, milk: 1 }, prepModels: ['fish_bream', 'wheat', 'milk'] }
  ];

  const OUTFIT_RECIPES = [
    { idx: 0, name: '初心亚麻田园裙', icon: '🌿', perk: '轻便舒适日常裙装', cost: null },
    { idx: 1, name: '绯樱提灯巡游裙', icon: '🌸', perk: '移速+16% · 夜晚提灯省油', cost: { cotton: 2, berry: 2 }, coins: 20 },
    { idx: 2, name: '丰收金穗农艺装', icon: '🌾', perk: '种田/采果/砍木 45%双倍收获', cost: { cotton: 2, wheat: 2, wood: 2 }, coins: 30 },
    { idx: 3, name: '人鱼星海垂钓装', icon: '🌊', perk: '极速咬钩 · 稀有馆藏鱼概率提升', cost: { cotton: 3, tulip: 1 }, coins: 45 },
    { idx: 4, name: '星夜女皇加冕服', icon: '👑', perk: '全属性巅峰 · 商店售价+25%', cost: { cotton: 3, crystal: 3, tulip: 2 }, coins: 85 }
  ];

  const ESTATE_BUILD_CATALOG = [
    { kind: 'plot_veggie', icon: '🌱', name: '黑土菜畦', cost: 15, desc: '新增一块可种粮菜的沃土' },
    { kind: 'sprinkler',   icon: '💦', name: '自动洒水塔', cost: 35, desc: '自动浇灌周围农田并加速生长' },
    { kind: 'lantern',     icon: '🏮', name: '庄园路灯', cost: 20, desc: '照亮夜路并增加次日路灯津贴' },
    { kind: 'bench',       icon: '🪑', name: '花园木长椅', cost: 18, desc: '温馨庄园景观长椅' },
    { kind: 'sakura',      icon: '🌸', name: '盛放樱花树', cost: 25, desc: '栽种落樱树装点庭院' }
  ];

  // CLEAR 6-CHAPTER KINGDOM RECONSTRUCTION STORYLINE!
  const STORY_CHAPTERS = [
    {
      title: '📜 第1章：炊烟初起',
      rewardHint: '奖 💰45 + 🥛鲜奶×2 + 🥚鸡蛋×2',
      steps: [
        { label: '在晴风黑土菜园收获熟作物', cur: (s) => s.stats.harvested, max: 2 },
        { label: '走进北侧城堡厨房烹制 1 道热菜', cur: (s) => s.stats.cooked, max: 1 }
      ],
      claim: (s) => { s.coins += 45; addItem('milk', 2); addItem('egg', 2); addItem('potato', 2); addXp(45); }
    },
    {
      title: '📜 第2章：渔港与博物开馆',
      rewardHint: '奖 💰60 + 🪵暖木×4 + 🪱秘饵×2',
      steps: [
        { label: '去东湾海港栈桥抛竿钓获鲜鱼', cur: (s) => s.stats.fished, max: 2 },
        { label: '向【🏛️博物收藏馆】献展第 1 件珍品', cur: (s) => s.museumDonated.length, max: 1 }
      ],
      claim: (s) => { s.coins += 60; addItem('wood', 4); s.baits += 2; addXp(65); }
    },
    {
      title: '📜 第3章：牧场开辟与萌宠相伴',
      rewardHint: '奖 💰80 + 🪨青石×4 + 🍓甜莓种×3',
      steps: [
        { label: '扩建【🐄向阳果莓牧场】(找工匠言初或木牌)', cur: () => (world.territories.ranch.unlocked ? 1 : 0), max: 1 },
        { label: '在【🐾萌宠小铺】桃桃处领养 1 只跟宠', cur: () => pets.filter((p) => p.owned).length, max: 1 }
      ],
      claim: (s) => { s.coins += 80; addItem('stone', 4); addItem('seed_berry', 3); addXp(85); }
    },
    {
      title: '📜 第4章：百工兴岛与西谷果林',
      rewardHint: '奖 💰110 + 💎星晶×2 + 🍃茶苗×3',
      steps: [
        { label: '找城堡前总管顾伯招募第 1 位庄园佣人', cur: () => servants.filter((sv) => sv.hired).length, max: 1 },
        { label: '累计扩建开辟 2 处新领地', cur: () => Object.values(world.territories).filter((t) => t.unlocked).length, max: 2 }
      ],
      claim: (s) => { s.coins += 110; addItem('crystal', 2); addItem('seed_tea', 3); addItem('seed_cotton', 3); addXp(110); }
    },
    {
      title: '📜 第5章：星夜灯火与夜海寻奇',
      rewardHint: '奖 💰150 + ☁️云绒棉×3 + 🌷郁金香×2',
      steps: [
        { label: '点亮至少 6 盏海岛路灯', cur: (s) => s.litCount, max: 6 },
        { label: '博物收藏馆累计展出 5 件珍品', cur: (s) => s.museumDonated.length, max: 5 }
      ],
      claim: (s) => { s.coins += 150; addItem('cotton', 3); addItem('tulip', 2); addXp(140); }
    },
    {
      title: '👑 终章：星灯王国繁荣加冕',
      rewardHint: '奖 💰300 + 皇室荣耀满声望',
      steps: [
        { label: '博物收藏馆累计展出 10 件传世珍品', cur: (s) => s.museumDonated.length, max: 10 },
        { label: '在城堡织坊裁制任意 1 套新皇家礼服', cur: (s) => Math.max(0, s.unlockedOutfits.length - 1), max: 1 }
      ],
      claim: (s) => { s.coins += 300; s.mood = 100; s.energy = 100; addXp(220); }
    }
  ];

  // =========================================================================
  // GAME STATE
  // =========================================================================
  const state = {
    mode: 'title',
    day: 1,
    clockMinutes: 9 * 60 + 20, // Start in gentle morning daylight so colors feel natural & activities are clear!
    portraitCam: false,
    brightnessIdx: 0, // 0: 柔光(0.82), 1: 护眼暗调(0.70), 2: 清爽标准(0.93)

    px: -1.1,
    py: world.getWalkHeight(-1.1, 28.8),
    pz: 28.8,
    yaw: Math.PI + 0.12,
    speed: 0,
    turnRate: 0,

    camYaw: 0.10,
    camPitch: 0.27,
    camDist: 9.2,
    camShake: 0,

    level: 1,
    xp: 0,
    xpNext: 60,

    mood: 90,
    hunger: 88,
    energy: 96,
    coins: 55,

    oil: 0.92,
    flasks: 1,
    baits: 2,
    fireflies: 2,
    litCount: 3,
    goldenCan: false,
    wishedToday: false,

    activePetId: null,
    museumDonated: [],
    servantBox: {}, // { wheat: 2, milk: 1, ... } gathered automatically by hired servants!

    orderStreak: 0,
    unlockedOutfits: [0],
    chapterIdx: 0,
    activeBuff: null,
    stats: { harvested: 0, cooked: 0, fished: 0, mined: 0, orders: 0 },

    buildSelected: 'plot_veggie',
    buildRotY: 0,
    cursorX: 0,
    cursorZ: 25,

    // Starter pantry includes eggs, milk & seeds so player can immediately cook real recipes on Day 1!
    bag: {
      seed_wheat: 3,
      seed_tomato: 3,
      seed_potato: 2,
      seed_pumpkin: 2,
      egg: 2,
      milk: 1,
      wheat: 1
    },

    nearTarget: null,
    activePlot: null,
    insideCastle: false,
    cutawayBlend: 0
  };

  princess.setOutfit(0);
  princess.root.position.set(state.px, state.py, state.pz);
  princess.root.rotation.y = state.yaw;

  // SAVE / LOAD
  function saveProgress() {
    try {
      const facMap = {};
      for (const [k, s] of Object.entries(world.facilitySites)) facMap[k] = s.built;
      const terMap = {};
      for (const [k, t] of Object.entries(world.territories)) terMap[k] = t.unlocked;
      const hiredIds = servants.filter((sv) => sv.hired).map((sv) => sv.id);
      const ownedPets = pets.filter((p) => p.owned).map((p) => p.id);
      const decorList = world.placedDecorItems.map((p) => ({ kind: p.kind, x: p.x, z: p.z, rotY: p.rotY }));
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        day: state.day, level: state.level, xp: state.xp, xpNext: state.xpNext,
        coins: state.coins, flasks: state.flasks, baits: state.baits, goldenCan: state.goldenCan,
        activePetId: state.activePetId, museumDonated: state.museumDonated, servantBox: state.servantBox,
        unlockedOutfits: state.unlockedOutfits, currentOutfit: princess.getOutfitIndex(),
        chapterIdx: state.chapterIdx, stats: state.stats, bag: state.bag,
        facMap, terMap, hiredIds, ownedPets, decorList
      }));
    } catch (e) { /* ignore */ }
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      if (d.day) state.day = d.day;
      if (d.level) state.level = d.level;
      if (typeof d.xp === 'number') state.xp = d.xp;
      if (d.xpNext) state.xpNext = d.xpNext;
      if (typeof d.coins === 'number') state.coins = d.coins;
      if (typeof d.flasks === 'number') state.flasks = d.flasks;
      if (typeof d.baits === 'number') state.baits = d.baits;
      if (d.goldenCan) state.goldenCan = true;
      if (Array.isArray(d.museumDonated)) state.museumDonated = d.museumDonated;
      if (d.servantBox) state.servantBox = d.servantBox;
      if (Array.isArray(d.unlockedOutfits) && d.unlockedOutfits.length) state.unlockedOutfits = d.unlockedOutfits;
      if (typeof d.currentOutfit === 'number' && state.unlockedOutfits.includes(d.currentOutfit)) princess.setOutfit(d.currentOutfit);
      if (typeof d.chapterIdx === 'number') state.chapterIdx = d.chapterIdx;
      if (d.stats) Object.assign(state.stats, d.stats);
      if (d.bag) state.bag = d.bag;
      if (d.facMap) {
        for (const [k, v] of Object.entries(d.facMap)) if (world.facilitySites[k]) world.facilitySites[k].built = !!v;
        world.syncFacilities();
      }
      if (d.terMap) {
        for (const [k, v] of Object.entries(d.terMap)) if (v) world.setTerritoryUnlocked(k, true, false);
      }
      if (Array.isArray(d.hiredIds)) {
        servants.forEach((sv) => { if (d.hiredIds.includes(sv.id)) { sv.hired = true; sv.group.visible = true; } });
      }
      if (Array.isArray(d.ownedPets)) {
        pets.forEach((p) => { if (d.ownedPets.includes(p.id)) p.owned = true; });
      }
      if (d.activePetId) state.activePetId = d.activePetId;
      if (Array.isArray(d.decorList)) {
        d.decorList.forEach((c) => world.placeEstateObject(c.kind, c.x, c.z, c.rotY));
      }
      world.syncMuseum3DExhibits(state.museumDonated);
    } catch (e) { /* ignore */ }
  }
  loadProgress();

  // =========================================================================
  // PASSIVE PERK HELPERS (Museum Exhibits + Active Companion Pet + Outfit + Dish Buffs!)
  // =========================================================================
  function hasMuseum(id) { return state.museumDonated.includes(id); }
  function addItem(id, qty) { state.bag[id] = (state.bag[id] || 0) + qty; }

  function addXp(amount) {
    const mult = hasMuseum('relic_scroll') ? 1.25 : 1.0;
    state.xp += Math.round(amount * mult);
    while (state.xp >= state.xpNext && state.level < 15) {
      state.xp -= state.xpNext;
      state.level += 1;
      state.xpNext = Math.round(state.xpNext * 1.38);
      state.energy = 100;
      state.mood = 100;
      AUDIO.playFanfare();
      spawnShockwave(state.px, state.py, state.pz, 0xdfb45b, 4.2);
      spawnBurst(state.px, state.py + 1.2, state.pz, 0xdfb45b, 18, 1.1);
      spawnFloatingText(state.px, state.py + 1.9, state.pz, `👑 王国繁荣升至 Lv.${state.level}！`, true);
    }
    saveProgress();
  }

  function getMoveSpeedMultiplier() {
    let m = 1.0;
    const o = princess.getOutfitIndex();
    if (o === 1 || o === 4) m += 0.16;
    if (state.activePetId === 'shiba') m += 0.18;
    if (hasMuseum('dish_muffin')) m += 0.08;
    if (state.activeBuff && ['speed', 'royal'].includes(state.activeBuff.type)) m += 0.20;
    return m;
  }

  function getHarvestDoubleChance() {
    let ch = 0.12;
    const o = princess.getOutfitIndex();
    if (o === 2 || o === 4) ch += 0.42;
    if (state.activePetId === 'bunny') ch += 0.35;
    if (state.activeBuff && ['harvest', 'royal'].includes(state.activeBuff.type)) ch += 0.35;
    return ch;
  }

  function getSellPriceMultiplier() {
    let m = 1.0;
    if (state.mood >= 80) m += 0.10;
    if (princess.getOutfitIndex() === 4) m += 0.25;
    if (hasMuseum('relic_coin')) m += 0.20;
    if (hasMuseum('dish_soup')) m += 0.08;
    return m;
  }

  function isOilFreeAtNight() {
    return state.activePetId === 'owl' || hasMuseum('king_firefly') || (state.activeBuff && state.activeBuff.type === 'night');
  }

  // =========================================================================
  // SOFT EYE-COMFORT VFX: FLOATING LABELS, SUBTLE RINGS & MAGNETIC 3D DROPS
  // =========================================================================
  const popLayer = document.getElementById('floating-pop-layer');
  const worldLabelLayer = document.getElementById('world-label-layer');
  const tmpProj = new THREE.Vector3();

  function spawnFloatingText(wx, wy, wz, htmlText, isRare) {
    tmpProj.set(wx, wy, wz).project(camera);
    if (tmpProj.z > 1) return;
    const div = document.createElement('div');
    div.className = 'float-pop' + (isRare ? ' rare' : '');
    div.innerHTML = htmlText;
    div.style.left = `${(tmpProj.x * 0.5 + 0.5) * window.innerWidth}px`;
    div.style.top = `${(-tmpProj.y * 0.5 + 0.5) * window.innerHeight}px`;
    popLayer.appendChild(div);
    setTimeout(() => div.remove(), 1280);
  }

  function addCamShake(amt) { state.camShake = Math.min(0.24, Math.max(state.camShake, amt)); }

  const shockwaves = [];
  const ringGeo = new THREE.RingGeometry(0.65, 0.90, 32);
  ringGeo.rotateX(-Math.PI / 2);
  function spawnShockwave(x, y, z, colorHex, maxScale) {
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex, transparent: true, opacity: 0.52, side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    const mesh = new THREE.Mesh(ringGeo, mat);
    mesh.position.set(x, y + 0.08, z);
    mesh.scale.setScalar(0.2);
    scene.add(mesh);
    shockwaves.push({ mesh, mat, age: 0, life: 0.58, maxScale: maxScale || 3.2 });
  }

  const bursts = [];
  function spawnBurst(x, y, z, colorHex, count, speedScale) {
    for (let i = 0; i < count; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({
        map: PAL.textures.softSparkle, color: colorHex, transparent: true, opacity: 0.62,
        blending: THREE.AdditiveBlending, depthWrite: false
      }));
      const s = 0.20 + Math.random() * 0.22;
      sp.scale.set(s, s, 1);
      sp.position.set(x, y, z);
      scene.add(sp);
      const a = Math.random() * Math.PI * 2;
      const spd = (0.65 + Math.random() * 1.5) * (speedScale || 1);
      bursts.push({
        sprite: sp, vx: Math.cos(a) * spd, vy: (0.8 + Math.random() * 1.6) * (speedScale || 1),
        vz: Math.sin(a) * spd, age: 0, life: 0.55 + Math.random() * 0.35
      });
    }
  }

  const lootDrops = [];
  let pickupCombo = 0, comboResetTimer = 0;
  function spawnLootDrops(x, y, z, itemIdOrCoin, count, isDouble) {
    const isCoin = itemIdOrCoin === 'coins';
    const item = isCoin ? null : ITEMS[itemIdOrCoin];
    const colHex = isCoin ? 0xdca946 : (item ? item.color : 0xd99b52);

    if (isDouble) {
      spawnFloatingText(x, y + 1.2, z, '🍀 丰收双倍！', true);
      spawnShockwave(x, y, z, 0xdfb45b, 2.8);
    }

    for (let i = 0; i < count; i++) {
      const g = new THREE.Group();
      g.position.set(x, y + 0.35, z);
      g.add(MODELS.createItemMesh3D(isCoin ? 'coins' : itemIdOrCoin, 0.85));
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({
        map: PAL.textures.lanternGlow, color: colHex, transparent: true, opacity: 0.45,
        blending: THREE.AdditiveBlending, depthWrite: false
      }));
      sp.scale.set(0.55, 0.55, 1);
      g.add(sp);
      scene.add(g);

      const ang = (i / Math.max(1, count)) * Math.PI * 2 + Math.random() * 0.6;
      const hSpd = 1.4 + Math.random() * 1.6;
      lootDrops.push({
        group: g, type: itemIdOrCoin, qty: isCoin ? 5 : 1,
        vx: Math.cos(ang) * hSpd, vy: 3.8 + Math.random() * 1.4, vz: Math.sin(ang) * hSpd, age: 0
      });
    }
  }

  const flyingProps = [];
  function launch3DPropArc(itemId, startVec, endVec, duration, arcHeight, onArrive) {
    const mesh = MODELS.createItemMesh3D(itemId, 1.08);
    mesh.position.copy(startVec);
    scene.add(mesh);
    flyingProps.push({
      mesh, start: startVec.clone(), end: endVec.clone(),
      age: 0, duration: duration || 0.48, arcHeight: arcHeight ?? 1.2, onArrive
    });
  }

  // =========================================================================
  // MUSEUM DONATION & ENCYCLOPEDIA CODEX MODAL (🏛️ 收藏图鉴)
  // =========================================================================
  const elModal = document.getElementById('universal-modal');
  const elModalTitle = document.getElementById('modal-title');
  const elModalBody = document.getElementById('modal-body');

  function openModal(title, bodyFn) {
    closeAllDocks();
    state.mode = 'modal';
    keys.clear();
    elModalTitle.innerHTML = title;
    elModalBody.innerHTML = '';
    bodyFn(elModalBody);
    elModal.classList.remove('hidden');
  }
  function closeModal() { elModal.classList.add('hidden'); if (state.mode === 'modal') state.mode = 'play'; }
  document.getElementById('modal-close-btn').onclick = closeModal;

  function donateToMuseum(itemId) {
    if ((state.bag[itemId] || 0) <= 0 || hasMuseum(itemId)) return;
    state.bag[itemId]--;
    state.museumDonated.push(itemId);
    world.syncMuseum3DExhibits(state.museumDonated);
    const it = ITEMS[itemId];
    const stipendBonus = 25 + state.museumDonated.length * 5;
    state.coins += stipendBonus;
    AUDIO.playFanfare();
    addXp(38);
    showToast(`🏛️ 「${it.name}」已入驻皇家博物收藏馆！获馆长赏金 +${stipendBonus}💰，永久激活：${it.museumPerk}`);
    saveProgress();
  }

  function openMuseumCodexModal(initialTab) {
    const activeTab = initialTab || 'museum';
    openModal('🏛️ 皇家博物收藏馆 · 万物用途百科图鉴', (body) => {
      const stipend = state.museumDonated.length * 12;
      const sum = document.createElement('div');
      sum.className = 'summary-strip';
      sum.innerHTML = `
        <span>🏛️ 展馆藏品：<strong>${state.museumDonated.length} / ${ALL_MUSEUM_IDS.length}</strong> 件</span>
        <span>💰 每日清晨馆藏分红：<strong>+${stipend} 金币/天</strong></span>
      `;
      body.appendChild(sum);

      const tabs = [
        { id: 'museum', label: '🏛️ 五大类馆藏 (20)' },
        { id: 'fish',   label: '🐟 钓鱼用途指南' },
        { id: 'farm',   label: '🌾 三区种植与牧场' },
        { id: 'dish',   label: '🍳 真实食谱大全' }
      ];
      const bar = document.createElement('div');
      bar.className = 'tab-bar';
      tabs.forEach((t) => {
        const b = document.createElement('button');
        b.className = 'tab-btn' + (t.id === activeTab ? ' active' : '');
        b.textContent = t.label;
        b.onclick = () => openMuseumCodexModal(t.id);
        bar.appendChild(b);
      });
      body.appendChild(bar);

      const list = document.createElement('div');
      list.className = 'card-list';

      let idsToShow = [];
      if (activeTab === 'museum') idsToShow = ALL_MUSEUM_IDS;
      else if (activeTab === 'fish') idsToShow = ['fish_bass', 'fish_cray', 'fish_bream', 'fish_squid', 'fish_koi', 'fish_salmon', 'fish_dragon'];
      else if (activeTab === 'farm') idsToShow = ['wheat', 'tomato', 'potato', 'pumpkin', 'berry', 'milk', 'egg', 'apple', 'tea', 'cotton', 'tulip'];
      else idsToShow = ['dish_egg_tomato', 'dish_soup', 'dish_muffin', 'dish_steak', 'dish_stew', 'dish_tea', 'dish_pie'];

      idsToShow.forEach((id) => {
        const it = ITEMS[id];
        if (!it) return;
        const ownedCnt = state.bag[id] || 0;
        const isMuseumItem = !!it.museumCat;
        const donated = hasMuseum(id);

        const row = document.createElement('div');
        row.className = 'item-row';
        const tags = [];
        if (it.timeTag) tags.push(`<span class="tag-chip ${it.timeTag.includes('夜') ? 'night' : ''}">${it.timeTag}</span>`);
        if (isMuseumItem) tags.push(`<span class="tag-chip ${donated ? 'green' : ''}">${donated ? '✅ 已馆藏展出' : '🏛️ 可收藏入馆'}</span>`);
        if (ownedCnt > 0) tags.push(`<span class="tag-chip">背包 ×${ownedCnt}</span>`);

        row.innerHTML = `
          <div class="item-info">
            <span class="item-icon">${it.icon}</span>
            <div>
              <div class="item-name">${it.name} ${tags.join('')}</div>
              <div class="item-desc">📍 <strong>获取</strong>：${it.source}<br/>💡 <strong>用途</strong>：${it.usage}${it.museumPerk ? `（馆藏被动：${it.museumPerk}）` : ''}</div>
            </div>
          </div>
        `;

        if (isMuseumItem && !donated && ownedCnt > 0) {
          const btn = document.createElement('button');
          btn.className = 'row-btn primary';
          btn.textContent = '🏛️ 献入展馆';
          btn.onclick = () => { donateToMuseum(id); openMuseumCodexModal(activeTab); };
          row.appendChild(btn);
        }
        list.appendChild(row);
      });
      body.appendChild(list);
    });
  }

  // =========================================================================
  // TERRITORY EXPANSION & FACILITY BLUEPRINT MODAL (🗺️ 领地扩建)
  // =========================================================================
  function canAffordCost(costObj) {
    for (const [k, need] of Object.entries(costObj)) {
      if (k === 'coins') { if (state.coins < need) return false; }
      else if ((state.bag[k] || 0) < need) return false;
    }
    return true;
  }
  function formatCostBadges(costObj) {
    return Object.entries(costObj).map(([k, need]) => {
      if (k === 'coins') return `💰${state.coins}/${need}`;
      const it = ITEMS[k];
      return `${it.icon}${it.name} ${state.bag[k] || 0}/${need}`;
    }).join(' · ');
  }
  function spendCost(costObj) {
    for (const [k, need] of Object.entries(costObj)) {
      if (k === 'coins') state.coins -= need;
      else state.bag[k] -= need;
    }
  }

  function unlockTerritoryWithFanfare(td) {
    if (td.unlocked) return;
    if (td.id === 'hot_spring' && !world.territories.west_orchard.unlocked) {
      showToast('🌉 请先修复【西谷苹果溪林】木桥，才能继续向西北开辟翡翠温泉哦！');
      return;
    }
    if (!canAffordCost(td.cost)) {
      showToast(`材料还差一点：需要 ${formatCostBadges(td.cost)}`);
      return;
    }
    spendCost(td.cost);
    world.setTerritoryUnlocked(td.id, true, true);
    AUDIO.playFanfare();
    addCamShake(0.20);
    spawnShockwave(td.cx, Math.max(0.4, td.cy), td.cz, td.themeHex, 6.2);
    spawnBurst(td.cx, Math.max(0.8, td.cy + 1.2), td.cz, td.themeHex, 24, 1.3);

    // Bonus historical scroll discovery on first expansion!
    if (!hasMuseum('relic_scroll') && (state.bag.relic_scroll || 0) === 0) {
      addItem('relic_scroll', 1);
      showToast(`🎉 成功开辟【${td.name}】！翻土时惊喜出土了古物【📜星灯建岛残卷】，快去收藏馆展出吧！`);
    } else {
      showToast(`🎉 成功开辟新领地：【${td.icon}${td.name}】！`);
    }
    addXp(55);
    saveProgress();
  }

  function openTerritoryModal() {
    openModal('🗺️ 王国领地扩建与广场营造蓝图', (body) => {
      const unlockedCnt = Object.values(world.territories).filter((t) => t.unlocked).length;
      const sum = document.createElement('div');
      sum.className = 'summary-strip';
      sum.innerHTML = `
        <span>🗺️ 已开拓领地：<strong>${unlockedCnt} / ${world.territoryList.length}</strong></span>
        <span>📦 当前物资：🪵暖木×${state.bag.wood || 0} · 🪨青石×${state.bag.stone || 0} · 💎星晶×${state.bag.crystal || 0} · 💰${state.coins}</span>
      `;
      body.appendChild(sum);

      const list = document.createElement('div');
      list.className = 'card-list';

      world.territoryList.forEach((def) => {
        const td = world.territories[def.id];
        const afford = canAffordCost(td.cost);
        const row = document.createElement('div');
        row.className = 'item-row';
        row.innerHTML = `
          <div class="item-info">
            <span class="item-icon">${td.icon}</span>
            <div>
              <div class="item-name">${td.name} <span class="tag-chip ${td.unlocked ? 'green' : ''}">${td.unlocked ? '✅ 已开拓' : '🔒 待扩建'}</span></div>
              <div class="item-desc">${td.unlockDesc}<br/>🔨 <strong>所需物资</strong>：${td.unlocked ? '已建成通行' : formatCostBadges(td.cost)}</div>
            </div>
          </div>
        `;
        const btn = document.createElement('button');
        if (td.unlocked) {
          btn.className = 'row-btn';
          btn.textContent = '⚡ 前往该区';
          btn.onclick = () => {
            closeModal();
            state.px = td.cx; state.pz = td.cz + 1.2; state.py = world.getWalkHeight(state.px, state.pz);
            AUDIO.playTrade();
            spawnShockwave(state.px, state.py, state.pz, td.themeHex, 3.0);
          };
        } else {
          btn.className = 'row-btn primary';
          btn.disabled = !afford;
          btn.textContent = '🔨 立即扩建';
          btn.onclick = () => { unlockTerritoryWithFanfare(td); openTerritoryModal(); };
        }
        row.appendChild(btn);
        list.appendChild(row);
      });

      // Also list Courtyard Facilities (Swing & Wishing Fountain)
      Object.values(world.facilitySites).forEach((site) => {
        const afford = canAffordCost(site.cost);
        const row = document.createElement('div');
        row.className = 'item-row';
        row.innerHTML = `
          <div class="item-info">
            <span class="item-icon">${site.icon}</span>
            <div>
              <div class="item-name">广场设施：${site.name} <span class="tag-chip ${site.built ? 'green' : ''}">${site.built ? '✅ 已建成' : '🔨 可建造'}</span></div>
              <div class="item-desc">${site.desc}<br/>🔨 <strong>所需物资</strong>：${site.built ? '已完工' : formatCostBadges(site.cost)}</div>
            </div>
          </div>
        `;
        if (!site.built) {
          const btn = document.createElement('button');
          btn.className = 'row-btn primary';
          btn.disabled = !afford;
          btn.textContent = '🔨 建造';
          btn.onclick = () => {
            spendCost(site.cost);
            site.built = true;
            world.syncFacilities();
            AUDIO.playFanfare();
            addXp(35);
            saveProgress();
            openTerritoryModal();
          };
          row.appendChild(btn);
        }
        list.appendChild(row);
      });

      body.appendChild(list);
    });
  }

  // =========================================================================
  // SERVANT RECRUITMENT & PET ADOPTION MODAL (👥 佣人萌宠)
  // =========================================================================
  function countServantBoxTotal() {
    return Object.values(state.servantBox).reduce((a, b) => a + b, 0);
  }

  function claimServantBoxLoot() {
    const entries = Object.entries(state.servantBox).filter(([, qty]) => qty > 0);
    if (!entries.length) {
      showToast('📦 管家储物箱目前是空的，佣人们正在辛勤劳作中～');
      return;
    }
    const summary = [];
    entries.forEach(([id, qty]) => {
      addItem(id, qty);
      if (ITEMS[id]) summary.push(`${ITEMS[id].icon}${ITEMS[id].name}×${qty}`);
    });
    state.servantBox = {};
    AUDIO.playFanfare();
    const chest = world.museumDisplayState.servantChest;
    if (chest) spawnShockwave(chest.x, chest.y, chest.z, 0xdfb45b, 3.2);
    showToast(`📦 已领取佣人劳作成果：${summary.join(' ')}`);
    saveProgress();
  }

  function openStaffAndPetsModal(tab) {
    const curTab = tab || 'servants';
    openModal('👥 皇家管家佣人招募 & 萌宠伙伴管理', (body) => {
      const boxTotal = countServantBoxTotal();
      const boxSummary = Object.entries(state.servantBox).filter(([, n]) => n > 0).map(([k, n]) => `${ITEMS[k]?.icon || ''}${n}`).join(' ');

      const sum = document.createElement('div');
      sum.className = 'summary-strip';
      sum.innerHTML = `
        <span>📦 管家储物箱：<strong>${boxTotal > 0 ? `${boxSummary} (共${boxTotal}件)` : '暂无待领物资'}</strong></span>
        <span>💰 当前金币：<strong>${state.coins}</strong></span>
      `;
      if (boxTotal > 0) {
        const claimB = document.createElement('button');
        claimB.className = 'row-btn primary';
        claimB.style.padding = '3px 10px';
        claimB.textContent = '📦 一键领取入包';
        claimB.onclick = () => { claimServantBoxLoot(); openStaffAndPetsModal(curTab); };
        sum.appendChild(claimB);
      }
      body.appendChild(sum);

      const bar = document.createElement('div');
      bar.className = 'tab-bar';
      [{ id: 'servants', label: '🧹 庄园佣人招募 (4工种)' }, { id: 'pets', label: '🐾 技能萌宠领养与出战 (4只)' }].forEach((t) => {
        const b = document.createElement('button');
        b.className = 'tab-btn' + (t.id === curTab ? ' active' : '');
        b.textContent = t.label;
        b.onclick = () => openStaffAndPetsModal(t.id);
        bar.appendChild(b);
      });
      body.appendChild(bar);

      const list = document.createElement('div');
      list.className = 'card-list';

      if (curTab === 'servants') {
        servants.forEach((sv) => {
          const row = document.createElement('div');
          row.className = 'item-row';
          row.innerHTML = `
            <div class="item-info">
              <span class="item-icon">${sv.title.slice(0, 2)}</span>
              <div>
                <div class="item-name">${sv.title}·${sv.name} <span class="tag-chip ${sv.hired ? 'green' : ''}">${sv.hired ? '✅ 在岗巡逻劳作中' : '待招募'}</span></div>
                <div class="item-desc">${sv.desc}</div>
              </div>
            </div>
          `;
          if (!sv.hired) {
            const btn = document.createElement('button');
            btn.className = 'row-btn primary';
            btn.disabled = state.coins < sv.cost;
            btn.textContent = `招募 💰${sv.cost}`;
            btn.onclick = () => {
              state.coins -= sv.cost;
              sv.hired = true;
              sv.group.visible = true;
              AUDIO.playFanfare();
              addXp(40);
              showToast(`🎉 已招募【${sv.title}·${sv.name}】！她已前往岗位开始自动劳作！`);
              saveProgress();
              openStaffAndPetsModal('servants');
            };
            row.appendChild(btn);
          }
          list.appendChild(row);
        });
      } else {
        pets.forEach((p) => {
          const active = state.activePetId === p.id;
          const row = document.createElement('div');
          row.className = 'item-row';
          row.innerHTML = `
            <div class="item-info">
              <span class="item-icon">${p.icon}</span>
              <div>
                <div class="item-name">${p.name} <span class="tag-chip ${active ? 'green' : ''}">${active ? '✨ 正在贴身跟随' : p.owned ? '已领养' : '待领养'}</span></div>
                <div class="item-desc">🌟 <strong>专属能力</strong>：${p.perk}</div>
              </div>
            </div>
          `;
          const btn = document.createElement('button');
          if (!p.owned) {
            btn.className = 'row-btn primary';
            btn.disabled = state.coins < p.cost;
            btn.textContent = `领养 💰${p.cost}`;
            btn.onclick = () => {
              state.coins -= p.cost;
              p.owned = true;
              state.activePetId = p.id;
              AUDIO.playFanfare();
              addXp(35);
              showToast(`🐾 成功领养【${p.name}】，已设为贴身跟随伙伴！`);
              saveProgress();
              openStaffAndPetsModal('pets');
            };
          } else {
            btn.className = active ? 'row-btn' : 'row-btn primary';
            btn.textContent = active ? '休息待命' : '设为跟随';
            btn.onclick = () => {
              state.activePetId = active ? null : p.id;
              AUDIO.playCatchFirefly();
              saveProgress();
              openStaffAndPetsModal('pets');
            };
          }
          row.appendChild(btn);
          list.appendChild(row);
        });
      }
      body.appendChild(list);
    });
  }

  // =========================================================================
  // SEED SHOP (月禾), HARBOR MARKET (奥文), TIME SAGE (星澜) & BACKPACK MODALS
  // =========================================================================
  function openSeedShopModal() {
    openModal(`🌾 农艺师·月禾的种子铺 · 💰${state.coins}`, (body) => {
      const list = document.createElement('div');
      list.className = 'card-list';

      // Watering Can Upgrade!
      if (!state.goldenCan) {
        const upRow = document.createElement('div');
        upRow.className = 'item-row';
        upRow.innerHTML = `
          <div class="item-info">
            <span class="item-icon">🚿</span>
            <div>
              <div class="item-name">升级【黄金莲蓬洒水壶】 <span class="tag-chip">永久农具升级</span></div>
              <div class="item-desc">浇水或播种时一次自动滋润周围整片菜畦，大幅省力！</div>
            </div>
          </div>
        `;
        const ub = document.createElement('button');
        ub.className = 'row-btn primary';
        ub.disabled = state.coins < 40;
        ub.textContent = '升级 💰40';
        ub.onclick = () => { state.coins -= 40; state.goldenCan = true; AUDIO.playFanfare(); showToast('🚿 已升级黄金洒水壶！现在浇水可覆盖整片相邻菜畦！'); saveProgress(); openSeedShopModal(); };
        upRow.appendChild(ub);
        list.appendChild(upRow);
      }

      ['seed_wheat', 'seed_tomato', 'seed_potato', 'seed_pumpkin', 'seed_berry', 'seed_tea', 'seed_cotton', 'seed_tulip'].forEach((sid) => {
        const it = ITEMS[sid];
        const zoneLabel = it.zone === 'veggie' ? '黑土菜园' : it.zone === 'berry' ? '向阳牧场红壤' : '云雾茶桑梯田';
        const row = document.createElement('div');
        row.className = 'item-row';
        row.innerHTML = `
          <div class="item-info">
            <span class="item-icon">${it.icon}</span>
            <div>
              <div class="item-name">${it.name} <span class="tag-chip">${zoneLabel}</span> <span class="tag-chip">持有 ×${state.bag[sid] || 0}</span></div>
              <div class="item-desc">${it.usage}</div>
            </div>
          </div>
        `;
        const b = document.createElement('button');
        b.className = 'row-btn primary';
        b.disabled = state.coins < it.buy;
        b.textContent = `购买×2 💰${it.buy * 2}`;
        b.onclick = () => { state.coins -= it.buy * 2; addItem(sid, 2); AUDIO.playTrade(); saveProgress(); openSeedShopModal(); };
        row.appendChild(b);
        list.appendChild(row);
      });
      body.appendChild(list);
    });
  }

  function openHarborMarketModal() {
    openModal(`⚓ 船长·奥文的海港渔市商行 · 💰${state.coins}`, (body) => {
      const mult = getSellPriceMultiplier();
      const list = document.createElement('div');
      list.className = 'card-list';

      // Harbor Supplies: Deep-Sea Bait & Lantern Oil
      [
        { icon: '🪱', name: '深海秘饵 ×2', desc: `持有 ×${state.baits}｜钓鱼自动消耗，大幅提升钓获【皇冠海龙/月光银鲑/锦鲤/人鱼金章】概率`, cost: 14, fn: () => { state.baits += 2; } },
        { icon: '🏮', name: '高纯度灯油瓶 ×1', desc: `持有 ×${state.flasks}｜按数字键 [1] 立即补充 55% 提灯灯油`, cost: 8, fn: () => { state.flasks += 1; } }
      ].forEach((sup) => {
        const row = document.createElement('div');
        row.className = 'item-row';
        row.innerHTML = `<div class="item-info"><span class="item-icon">${sup.icon}</span><div><div class="item-name">${sup.name}</div><div class="item-desc">${sup.desc}</div></div></div>`;
        const b = document.createElement('button');
        b.className = 'row-btn primary';
        b.disabled = state.coins < sup.cost;
        b.textContent = `购买 💰${sup.cost}`;
        b.onclick = () => { state.coins -= sup.cost; sup.fn(); AUDIO.playTrade(); saveProgress(); openHarborMarketModal(); };
        row.appendChild(b);
        list.appendChild(row);
      });

      // Sellable Fish, Dishes, Crops & Duplicate Relics (Protects un-donated Museum collectibles with a clear warning badge!)
      Object.keys(state.bag).filter((k) => (state.bag[k] || 0) > 0 && ITEMS[k] && ITEMS[k].cat !== 'seed').forEach((k) => {
        const it = ITEMS[k];
        const price = Math.round(it.sell * mult);
        const needsMuseum = it.museumCat && !hasMuseum(k);
        const row = document.createElement('div');
        row.className = 'item-row';
        row.innerHTML = `
          <div class="item-info">
            <span class="item-icon">${it.icon}</span>
            <div>
              <div class="item-name">${it.name} <span class="tag-chip">×${state.bag[k]}</span> ${needsMuseum ? '<span class="tag-chip">🏛️ 尚未馆藏!</span>' : ''}</div>
              <div class="item-desc">收购单价：${price} 金币${needsMuseum ? '（建议先留 1 件献入博物收藏馆！）' : ''}</div>
            </div>
          </div>
        `;
        const b = document.createElement('button');
        b.className = needsMuseum ? 'row-btn' : 'row-btn primary';
        b.textContent = `卖出1件 +💰${price}`;
        b.onclick = () => { state.bag[k]--; state.coins += price; AUDIO.playCoin(); saveProgress(); openHarborMarketModal(); };
        row.appendChild(b);
        list.appendChild(row);
      });
      body.appendChild(list);
    });
  }

  function openTimeSageModal() {
    openModal('🔭 观星司辰·星澜 —— 昼夜生态指南与星盘调时', (body) => {
      const list = document.createElement('div');
      list.className = 'card-list';
      [
        {
          icon: '☀️', name: '切换到【晴朗清晨 08:30】（白天玩法）',
          desc: '白天农田生长速度 1.5×；向阳牧场奶牛产奶、母鸡下蛋；草坪与苹果林可捕捉【🦋翠羽凤尾蝶】、采摘【🍄松露黄金菇】；西谷瀑布潭出产【🦀河虾】与【🐡龙凤锦鲤】。',
          minutes: 8 * 60 + 30
        },
        {
          icon: '🌙', name: '切换到【静谧星夜 20:00】（夜晚玩法）',
          desc: '夜晚樱花林出现【✨萤火虫】与【✨金辉流萤王】；点亮路灯可赚取次日繁荣津贴；海港与灯塔出没夜晚专属【🦑夜光柔鱼】【🌟月光银鲑】【👑皇冠海龙】；茶园与温泉绽放【🌙月华夜昙花】，夜空偶有【🌠陨铁星核】降落！',
          minutes: 20 * 60
        }
      ].forEach((opt) => {
        const row = document.createElement('div');
        row.className = 'item-row';
        row.innerHTML = `<div class="item-info"><span class="item-icon">${opt.icon}</span><div><div class="item-name">${opt.name}</div><div class="item-desc">${opt.desc}</div></div></div>`;
        const b = document.createElement('button');
        b.className = 'row-btn primary';
        b.textContent = '拨动星盘';
        b.onclick = () => {
          state.clockMinutes = opt.minutes;
          closeModal();
          AUDIO.playBell();
          showToast(`${opt.icon} 星盘流转，已切换至 ${opt.minutes < 900 ? '晴朗清晨' : '静谧星夜'}！`);
        };
        row.appendChild(b);
        list.appendChild(row);
      });
      body.appendChild(list);
    });
  }

  function eatItemIn3D(itemId) {
    if ((state.bag[itemId] || 0) <= 0) return;
    const it = ITEMS[itemId];
    state.bag[itemId]--;
    state.hunger = Math.min(100, state.hunger + (it.hunger || 0));
    state.mood = Math.min(100, state.mood + (it.mood || 0));
    state.energy = Math.min(100, state.energy + (it.energy || 0));
    if (it.buff) state.activeBuff = { type: it.buff, name: it.buffName, timer: 160 };

    closeAllDocks();
    state.mode = 'play';
    state.yaw = state.camYaw; princess.root.rotation.y = state.yaw;
    princess.triggerHoldShowcase(MODELS.createItemMesh3D(itemId, 1.15), 1.3);
    AUDIO.playLightLantern();
    spawnShockwave(state.px, state.py, state.pz, 0xd98fa6, 2.5);
    spawnFloatingText(state.px, state.py + 1.8, state.pz, it.buffName ? `😋 品尝美味！激活 ${it.buffName}` : `😋 饱腹+${it.hunger || 15} 精力+${it.energy || 10}`, true);
    saveProgress();
  }

  function openBackpackModal() {
    openModal('🎒 皇家随身行囊（可品尝美食 / 一键献入收藏馆）', (body) => {
      const keysOwned = Object.keys(state.bag).filter((k) => (state.bag[k] || 0) > 0 && ITEMS[k]);
      if (!keysOwned.length) {
        const p = document.createElement('p');
        p.style.color = '#bfb09c';
        p.textContent = '行囊空空如也～快去晴风菜园收菜、去东湾海港钓鱼吧！';
        body.appendChild(p);
        return;
      }
      const list = document.createElement('div');
      list.className = 'card-list';
      keysOwned.forEach((k) => {
        const it = ITEMS[k];
        const edible = it.hunger || it.mood || it.energy;
        const canDonate = it.museumCat && !hasMuseum(k);
        const row = document.createElement('div');
        row.className = 'item-row';
        row.innerHTML = `
          <div class="item-info">
            <span class="item-icon">${it.icon}</span>
            <div>
              <div class="item-name">${it.name} <span class="tag-chip">×${state.bag[k]}</span> ${canDonate ? '<span class="tag-chip">🏛️ 可馆藏</span>' : ''}</div>
              <div class="item-desc">${it.usage}</div>
            </div>
          </div>
        `;
        const btnWrap = document.createElement('div');
        btnWrap.style.display = 'flex'; btnWrap.style.gap = '6px';
        if (canDonate) {
          const db = document.createElement('button');
          db.className = 'row-btn primary';
          db.textContent = '🏛️ 馆藏';
          db.onclick = () => { donateToMuseum(k); openBackpackModal(); };
          btnWrap.appendChild(db);
        }
        if (edible) {
          const eb = document.createElement('button');
          eb.className = 'row-btn';
          eb.textContent = '🍽️ 品尝';
          eb.onclick = () => eatItemIn3D(k);
          btnWrap.appendChild(eb);
        }
        row.appendChild(btnWrap);
        list.appendChild(row);
      });
      body.appendChild(list);
    });
  }

  // =========================================================================
  // REALISTIC 3-STEP CULINARY KITCHEN (案板切配 -> 热锅翻炒 -> 白瓷装盘)
  // =========================================================================
  const elCookingDock = document.getElementById('cooking-dock');
  const elCookingCards = document.getElementById('cooking-cards');
  const elCookQteHud = document.getElementById('cook-qte-hud');
  const elCookNeedle = document.getElementById('cook-qte-needle');
  const cookLive = { active: false, rec: null, phase: 'none', timer: 0, needlePos: 50 };

  function hasPoolFish(pool) {
    return pool.some((fid) => (state.bag[fid] || 0) > 0);
  }
  function consumePoolFish(pool) {
    for (const fid of pool) {
      if ((state.bag[fid] || 0) > 0) { state.bag[fid]--; return fid; }
    }
    return null;
  }

  function openCookingDock() {
    closeAllDocks();
    state.mode = 'cooking_dock';
    keys.clear();
    state.px = -4.8; state.pz = -40.8; state.py = world.getWalkHeight(state.px, state.pz);
    state.yaw = Math.PI;
    princess.root.position.set(state.px, state.py, state.pz);
    princess.root.rotation.y = state.yaw;

    elCookingCards.innerHTML = '';
    COOK_RECIPES.forEach((rec, idx) => {
      const dish = ITEMS[rec.id];
      let canCook = true;
      if (rec.fishPool && !hasPoolFish(rec.fishPool)) canCook = false;
      if (rec.req) for (const [k, n] of Object.entries(rec.req)) if ((state.bag[k] || 0) < n) canCook = false;

      const card = document.createElement('div');
      card.className = 'dock-card' + (canCook ? '' : ' disabled');
      card.innerHTML = `
        <div class="dc-key">${idx + 1}</div>
        <div class="dc-icon">${dish.icon}</div>
        <div class="dc-title">${dish.name}</div>
        <div class="dc-sub">${rec.short}</div>
        <div class="dc-buff">${dish.buffName || `饱腹+${dish.hunger} 精力+${dish.energy}`}</div>
      `;
      card.onclick = () => {
        if (!canCook) {
          showToast(`食材不足：烹制「${dish.name}」需要 ${rec.short}`);
          return;
        }
        beginRealistic3DCooking(rec);
      };
      elCookingCards.appendChild(card);
    });
    elCookingDock.classList.remove('hidden');
  }

  function beginRealistic3DCooking(rec) {
    if (rec.fishPool) consumePoolFish(rec.fishPool);
    if (rec.req) for (const [k, n] of Object.entries(rec.req)) state.bag[k] -= n;

    elCookingDock.classList.add('hidden');
    state.mode = 'cooking_3d';
    cookLive.active = true; cookLive.rec = rec; cookLive.phase = 'chopping'; cookLive.timer = 0;

    // STEP 1: Move Princess to Walnut Cutting Board (-6.1, -40.9) and chop ingredients!
    state.px = -6.1; state.pz = -40.9; state.yaw = Math.PI;
    princess.root.position.set(state.px, state.py, state.pz);
    princess.root.rotation.y = Math.PI;
    princess.setPoseMode('cooking_chop');

    const boardPos = world.kitchenRig.boardPos.clone();
    const potPos = world.kitchenRig.potPos.clone();

    rec.prepModels.forEach((mId, idx) => {
      setTimeout(() => {
        AUDIO.playChop();
        spawnBurst(boardPos.x, boardPos.y + 0.15, boardPos.z, 0xdfc48c, 6, 0.55);
        launch3DPropArc(mId, boardPos, potPos, 0.42, 0.85, () => {
          AUDIO.playTrade();
          spawnBurst(potPos.x, potPos.y + 0.15, potPos.z, 0xe6b85c, 8, 0.65);
        });
      }, idx * 240);
    });

    // STEP 2: Step over to the Wok/Oven Stove (-4.5, -40.9) and stir with wooden ladle!
    setTimeout(() => {
      if (state.mode !== 'cooking_3d') return;
      state.px = -4.5; state.pz = -40.9;
      princess.root.position.set(state.px, state.py, state.pz);
      cookLive.phase = 'stirring'; cookLive.timer = 0;
      princess.setPoseMode('cooking_stir');
      elCookQteHud.classList.remove('hidden');
    }, rec.prepModels.length * 240 + 480);
  }

  function finishLive3DCooking() {
    if (state.mode !== 'cooking_3d' || cookLive.phase !== 'stirring') return;
    elCookQteHud.classList.add('hidden');
    cookLive.phase = 'done';

    const margin = hasMuseum('truffle') ? 24 : 19;
    const isPerfect = Math.abs(cookLive.needlePos - 50) <= margin;
    const qty = isPerfect ? 2 : 1;
    const dishId = cookLive.rec.id;
    const dish = ITEMS[dishId];

    addItem(dishId, qty);
    state.stats.cooked += 1;
    state.mood = Math.min(100, state.mood + 12);
    addXp(isPerfect ? 34 : 20);

    // STEP 3: Present on White Porcelain Plating Counter (-3.5, -40.9)!
    state.px = -3.6; state.pz = -40.9; state.yaw = 0;
    princess.setPoseMode('stand');
    princess.root.position.set(state.px, state.py, state.pz);
    princess.root.rotation.y = 0;
    princess.triggerHoldShowcase(MODELS.createDish3D(dishId, 1.3), 1.65);

    AUDIO.playFanfare();
    const potP = world.kitchenRig.potPos;
    spawnShockwave(potP.x, potP.y, potP.z, 0xdfb45b, 2.6);
    spawnFloatingText(state.px, state.py + 1.85, state.pz, isPerfect ? `🍽️ 完美火候！${dish.icon}${dish.name} ×2` : `🍳 香喷喷出锅！${dish.icon}${dish.name} ×1`, isPerfect);

    setTimeout(() => {
      cookLive.active = false;
      if (state.mode === 'cooking_3d') state.mode = 'play';
      if (dish.museumCat && !hasMuseum(dishId)) {
        showToast(`💡 「${dish.name}」是皇室御膳名菜！可打开【🏛️收藏图鉴】献展一份入馆领赏金！`);
      }
    }, 1650);
  }

  // =========================================================================
  // ZONE-AWARE SEED STRIP, TAILOR DOCK & ESTATE DECOR BUILD DOCK
  // =========================================================================
  const elSeedDock = document.getElementById('seed-dock');
  const elSeedTitle = document.getElementById('seed-dock-title');
  const elSeedCards = document.getElementById('seed-cards');

  const ZONE_CROPS = {
    veggie:   { title: '🌾 黑土菜园（适宜种植主食谷物与家常蔬菜）', seeds: ['seed_wheat', 'seed_tomato', 'seed_potato', 'seed_pumpkin'] },
    berry:    { title: '🍓 向阳牧场红壤田（适宜种植鲜甜浆果与花卉）', seeds: ['seed_berry', 'seed_pumpkin', 'seed_tulip'] },
    tea_silk: { title: '🍵 云雾茶桑梯田（适宜种植清香茶叶与制衣棉麻）', seeds: ['seed_tea', 'seed_cotton', 'seed_tulip'] }
  };

  function openSeedStrip(plot) {
    closeAllDocks();
    state.mode = 'planting_strip';
    state.activePlot = plot;
    keys.clear();

    const zCfg = ZONE_CROPS[plot.zoneKind] || ZONE_CROPS.veggie;
    elSeedTitle.textContent = zCfg.title;
    elSeedCards.innerHTML = '';

    zCfg.seeds.forEach((sid, idx) => {
      const it = ITEMS[sid];
      const cropIt = ITEMS[it.crop];
      const owned = state.bag[sid] || 0;
      const card = document.createElement('div');
      card.className = 'dock-card';
      card.innerHTML = `
        <div class="dc-key">${idx + 1}</div>
        <div class="dc-icon">${it.icon}</div>
        <div class="dc-title">${cropIt.name}</div>
        <div class="dc-sub">${owned > 0 ? `种子 ×${owned}` : `直接补种 💰${it.buy}`}</div>
        <div class="dc-buff">${cropIt.usage.slice(0, 14)}…</div>
      `;
      card.onclick = () => plantSeedOnActivePlot(sid);
      elSeedCards.appendChild(card);
    });
    elSeedDock.classList.remove('hidden');
  }

  function plantSeedOnActivePlot(sid) {
    const plot = state.activePlot;
    if (!plot) return;
    const it = ITEMS[sid];
    if ((state.bag[sid] || 0) > 0) state.bag[sid]--;
    else if (state.coins >= it.buy) state.coins -= it.buy;
    else { showToast(`金币不足（需要 💰${it.buy}）`); return; }

    closeAllDocks();
    state.mode = 'play';

    const targets = [plot];
    if (state.goldenCan) {
      world.farmPlots.forEach((p) => {
        if (p !== plot && p.active && p.stage === 0 && p.zoneKind === plot.zoneKind && Math.hypot(p.x - plot.x, p.z - plot.z) <= 3.5) {
          if ((state.bag[sid] || 0) > 0) { state.bag[sid]--; targets.push(p); }
        }
      });
    }

    princess.triggerAction('water', 0.85);
    AUDIO.playCatchFirefly();
    const startV = new THREE.Vector3(state.px, state.py + 0.95, state.pz);
    targets.forEach((tp) => {
      launch3DPropArc(it.crop, startV, new THREE.Vector3(tp.x, tp.y + 0.25, tp.z), 0.34, 0.8, () => {
        tp.cropType = it.crop; tp.stage = 1; tp.watered = true; tp.growTimer = 0;
        world.refreshPlotVisual(tp);
        spawnBurst(tp.x, tp.y + 0.35, tp.z, 0x6ec2e6, 10, 0.7);
      });
    });
    addXp(8 * targets.length);
    saveProgress();
  }

  // TAILORING
  const elTailorDock = document.getElementById('tailor-dock');
  const elTailorCards = document.getElementById('tailor-cards');
  const tailorLive = { active: false, ribbons: [] };

  function openTailorDock() {
    closeAllDocks();
    state.mode = 'tailor_dock';
    keys.clear();

    elTailorCards.innerHTML = '';
    OUTFIT_RECIPES.forEach((rec, idx) => {
      const owned = state.unlockedOutfits.includes(rec.idx);
      const wearing = princess.getOutfitIndex() === rec.idx;
      let canCraft = !owned;
      const reqStr = [];
      if (!owned && rec.cost) {
        for (const [k, n] of Object.entries(rec.cost)) {
          const h = state.bag[k] || 0;
          if (h < n) canCraft = false;
          reqStr.push(`${ITEMS[k].icon}${h}/${n}`);
        }
        if (rec.coins) {
          if (state.coins < rec.coins) canCraft = false;
          reqStr.push(`💰${rec.coins}`);
        }
      }

      const card = document.createElement('div');
      card.className = 'dock-card' + (!owned && !canCraft ? ' disabled' : '') + (wearing ? ' active-wear' : '');
      card.innerHTML = `
        <div class="dc-key">${idx + 1}</div>
        <div class="dc-icon">${rec.icon}</div>
        <div class="dc-title">${rec.name}</div>
        <div class="dc-sub">${owned ? (wearing ? '✨ 当前穿着' : '✅ 点击换装') : reqStr.join(' ')}</div>
        <div class="dc-buff">${rec.perk}</div>
      `;
      card.onclick = () => {
        if (owned) {
          princess.setOutfit(rec.idx);
          princess.triggerAction('twirl', 1.0);
          AUDIO.playCatchFirefly();
          saveProgress();
          closeAllDocks();
          state.mode = 'play';
          return;
        }
        if (!canCraft) { showToast(`材料不足：需 ${reqStr.join(' ')}（棉花与郁金香产自云雾茶桑梯田）`); return; }
        for (const [k, n] of Object.entries(rec.cost)) state.bag[k] -= n;
        if (rec.coins) state.coins -= rec.coins;

        elTailorDock.classList.add('hidden');
        state.mode = 'tailoring_3d';
        tailorLive.active = true;
        princess.setPoseMode('tailor_spin');
        tailorLive.ribbons = [0xd47296, 0xdfb45b, 0x6eb8cf].map((col, i) => {
          const torus = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.028, 8, 26, Math.PI * 1.3), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.75 }));
          torus.position.set(state.px, state.py + 0.5 + i * 0.32, state.pz);
          torus.rotation.x = Math.PI * 0.42 + i * 0.2;
          scene.add(torus);
          return torus;
        });

        setTimeout(() => {
          tailorLive.ribbons.forEach((r) => { scene.remove(r); r.geometry.dispose(); r.material.dispose(); });
          tailorLive.ribbons = []; tailorLive.active = false;
          state.unlockedOutfits.push(rec.idx);
          princess.setPoseMode('stand');
          princess.setOutfit(rec.idx);
          princess.triggerAction('twirl', 1.2);
          AUDIO.playFanfare();
          addXp(55);
          spawnFloatingText(state.px, state.py + 1.85, state.pz, `👗 裁成新礼服：「${rec.name}」！`, true);
          state.mode = 'play';
          saveProgress();
        }, 1450);
      };
      elTailorCards.appendChild(card);
    });
    elTailorDock.classList.remove('hidden');
  }

  // ESTATE FREE DECORATION DOCK (🏡 布置)
  const elBuildDock = document.getElementById('build-dock');
  const elBuildCards = document.getElementById('build-cards');
  const elBtnBuild = document.getElementById('btn-build');

  const buildCursor = new THREE.Group();
  buildCursor.visible = false;
  const cursorRing = new THREE.Mesh(
    new THREE.RingGeometry(0.82, 1.02, 32),
    new THREE.MeshBasicMaterial({ color: 0x7cc996, transparent: true, opacity: 0.65, side: THREE.DoubleSide })
  );
  cursorRing.rotation.x = -Math.PI * 0.5; cursorRing.position.y = 0.08;
  buildCursor.add(cursorRing);
  scene.add(buildCursor);

  function openEstateBuildDock() {
    if (state.mode === 'building') { closeAllDocks(); state.mode = 'play'; return; }
    closeAllDocks();
    state.mode = 'building';
    elBtnBuild.classList.add('active-toggle');
    state.cursorX = state.px + Math.sin(state.yaw) * 2.4;
    state.cursorZ = state.pz + Math.cos(state.yaw) * 2.4;
    buildCursor.visible = true;
    renderEstateBuildCards();
    elBuildDock.classList.remove('hidden');
  }

  function renderEstateBuildCards() {
    elBuildCards.innerHTML = '';
    ESTATE_BUILD_CATALOG.forEach((b, idx) => {
      const sel = state.buildSelected === b.kind;
      const card = document.createElement('div');
      card.className = 'dock-card' + (sel ? ' active-wear' : '') + (state.coins < b.cost ? ' disabled' : '');
      card.innerHTML = `
        <div class="dc-key">${idx + 1}</div>
        <div class="dc-icon">${b.icon}</div>
        <div class="dc-title">${b.name}</div>
        <div class="dc-sub">💰${b.cost}</div>
        <div class="dc-buff">${b.desc}</div>
      `;
      card.onclick = () => { state.buildSelected = b.kind; renderEstateBuildCards(); };
      elBuildCards.appendChild(card);
    });
  }

  function confirmPlaceEstateItem() {
    if (state.mode !== 'building') return;
    const def = ESTATE_BUILD_CATALOG.find((x) => x.kind === state.buildSelected);
    if (!def) return;
    const wy = world.getWalkHeight(state.cursorX, state.cursorZ);
    if (wy < 0.38) { showToast('🌊 请放置在平坦的陆地或已扩建领地上'); return; }
    if (state.coins < def.cost) { showToast(`金币不足（需 💰${def.cost}）`); return; }
    state.coins -= def.cost;
    world.placeEstateObject(def.kind, state.cursorX, state.cursorZ, state.buildRotY);
    updateLitCount();
    AUDIO.playTrade();
    spawnShockwave(state.cursorX, wy, state.cursorZ, 0x82c99b, 2.4);
    spawnFloatingText(state.cursorX, wy + 1.3, state.cursorZ, `🏡 布置了「${def.name}」`, false);
    addXp(14);
    renderEstateBuildCards();
    saveProgress();
  }

  function deleteNearestEstateItem() {
    const tx = state.mode === 'building' ? state.cursorX : state.px;
    const tz = state.mode === 'building' ? state.cursorZ : state.pz;
    const rem = world.removeNearestEstateObject(tx, tz, 3.0);
    if (!rem) { showToast('附近没有自布置的庄园设施'); return; }
    const def = ESTATE_BUILD_CATALOG.find((x) => x.kind === rem.kind);
    const refund = def ? def.cost : 15;
    state.coins += refund;
    updateLitCount();
    AUDIO.playCoin();
    spawnFloatingText(rem.x, rem.y + 1.2, rem.z, `🗑️ 拆除退还 +💰${refund}`, false);
    renderEstateBuildCards();
    saveProgress();
  }

  function closeAllDocks() {
    elSeedDock.classList.add('hidden');
    elCookingDock.classList.add('hidden');
    elTailorDock.classList.add('hidden');
    elBuildDock.classList.add('hidden');
    elCookQteHud.classList.add('hidden');
    elModal.classList.add('hidden');
    elBtnBuild.classList.remove('active-toggle');
    buildCursor.visible = false;
  }

  // =========================================================================
  // NPC FLOATING ROLE & ORDER TAGS + ROYAL SERVANT CHEST TAG
  // =========================================================================
  const ORDER_POOL = ['dish_egg_tomato', 'dish_soup', 'dish_muffin', 'dish_steak', 'tomato', 'pumpkin', 'milk', 'fish_bream'];
  villagers.forEach((v, idx) => {
    const dom = document.createElement('div');
    dom.className = 'npc-tag';
    worldLabelLayer.appendChild(dom);
    v.labelDom = dom;
    v.order = { itemId: ORDER_POOL[idx % ORDER_POOL.length], bonusMult: 2.0 };
  });

  const chestTagDom = document.createElement('div');
  chestTagDom.className = 'npc-tag order-ready';
  worldLabelLayer.appendChild(chestTagDom);

  function refreshVillagerLabels() {
    const orderMult = hasMuseum('dish_pie') ? 1.25 : 1.0;
    villagers.forEach((v) => {
      const it = ITEMS[v.order.itemId];
      const have = (state.bag[v.order.itemId] || 0) > 0;
      const pay = Math.round(it.sell * v.order.bonusMult * orderMult);
      v.labelDom.className = 'npc-tag' + (have ? ' order-ready' : '');
      v.labelDom.innerHTML = `
        <span>${v.title}·${v.name}</span>
        <span class="nt-order">${have ? `✨ 可交付 ${it.icon}${it.name} (+💰${pay})` : `求购 ${it.icon}${it.name} 赏💰${pay}`}</span>
      `;
    });
  }
  refreshVillagerLabels();

  function deliverVillagerOrder(v) {
    const wantId = v.order.itemId;
    if ((state.bag[wantId] || 0) <= 0) return false;
    state.bag[wantId]--;
    state.orderStreak += 1;
    state.stats.orders += 1;

    const it = ITEMS[wantId];
    const orderMult = hasMuseum('dish_pie') ? 1.25 : 1.0;
    const pay = Math.round(it.sell * v.order.bonusMult * (1 + Math.min(4, state.orderStreak - 1) * 0.15) * orderMult);

    princess.triggerAction('wave', 0.9);
    launch3DPropArc(wantId, new THREE.Vector3(state.px, state.py + 1.0, state.pz), new THREE.Vector3(v.x, v.y + 1.0, v.z), 0.40, 0.9, () => {
      v.hopTimer = 1.1;
      AUDIO.playFanfare();
      state.coins += pay;
      addXp(28);
      spawnShockwave(v.x, v.y, v.z, 0xdfb45b, 2.8);
      spawnFloatingText(v.x, v.y + 1.8, v.z, `💖 委托达成 +💰${pay}`, true);
      v.order.itemId = ORDER_POOL[Math.floor(Math.random() * ORDER_POOL.length)];
      refreshVillagerLabels();
      saveProgress();
    });
    return true;
  }

  // =========================================================================
  // HARVESTING, MINING, RANCHING, FISHING & NIGHT EVENTS
  // =========================================================================
  const worldEvent = { nextTimer: 22.0, chest: null, meteor: null };
  const beaconBeamMat = new THREE.MeshBasicMaterial({
    color: 0xdca946, transparent: true, opacity: 0.25, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
  });

  function triggerWorldWonder(isNight) {
    if (!worldEvent.chest && (!isNight || Math.random() < 0.45)) {
      const cx = 11.8, cz = 25.4, cy = world.getTerrainHeight(cx, cz);
      const chest = MODELS.createTreasureChest3D();
      chest.position.set(cx, cy, cz); chest.rotation.y = -0.6;
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.65, 11, 12, 1, true), beaconBeamMat);
      beam.position.y = 5.5; chest.add(beam);
      scene.add(chest);
      worldEvent.chest = { group: chest, x: cx, y: cy, z: cz, opened: false };
      AUDIO.playBell();
      showToast('🏴‍☠️ 东湾金沙滩漂来一只【旧王朝航海宝箱】，可能藏有馆藏星盘！');
    } else if (isNight && !worldEvent.meteor) {
      const mx = 2.4, mz = 14.5, my = world.getTerrainHeight(mx, mz);
      launch3DPropArc('relic_meteor', new THREE.Vector3(mx + 12, my + 18, mz - 10), new THREE.Vector3(mx, my + 0.3, mz), 0.85, 0.2, () => {
        const mg = new THREE.Group(); mg.position.set(mx, my, mz);
        mg.add(MODELS.createCrystal3D(2.1, 0x6c7ae0));
        const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.58, 10, 12, 1, true), beaconBeamMat);
        beam.position.y = 5; mg.add(beam);
        scene.add(mg);
        worldEvent.meteor = { group: mg, x: mx, y: my, z: mz, hp: 2 };
        AUDIO.playBell();
        spawnShockwave(mx, my, mz, 0x7a8ce0, 4.0);
        showToast('🌠 星夜奇遇：一颗【天外陨铁星核】降落在樱花广场旁！');
      });
    }
  }

  function spendLaborEnergy(baseCost) {
    const mult = hasMuseum('relic_jade') ? 0.5 : 1.0;
    state.energy = Math.max(5, state.energy - baseCost * mult);
  }

  function interactFarmPlot(plot) {
    if (plot.stage === 0) {
      openSeedStrip(plot);
    } else if (plot.stage < 3 && !plot.watered) {
      const radius = state.goldenCan ? 3.8 : 0.8;
      let cnt = 0;
      world.farmPlots.forEach((p) => {
        if (p.active && p.cropType && p.stage < 3 && !p.watered && Math.hypot(p.x - plot.x, p.z - plot.z) <= radius) {
          p.watered = true; world.refreshPlotVisual(p);
          spawnBurst(p.x, p.y + 0.4, p.z, 0x6ec2e6, 10, 0.7);
          cnt++;
        }
      });
      princess.triggerAction('water', 0.85);
      AUDIO.playTrade();
      spawnFloatingText(plot.x, plot.y + 0.9, plot.z, cnt > 1 ? `🚿 黄金水壶滋润 ${cnt} 块田` : '💧 已浇水滋润', false);
    } else if (plot.stage === 3) {
      const cType = plot.cropType;
      plot.cropType = null; plot.stage = 0; plot.watered = false; plot.growTimer = 0;
      world.refreshPlotVisual(plot);

      state.stats.harvested += 1;
      spendLaborEnergy(1.5);
      const isDouble = Math.random() < getHarvestDoubleChance();
      princess.triggerAction('cheer', 0.75);
      AUDIO.playLightLantern();
      spawnLootDrops(plot.x, plot.y + 0.3, plot.z, cType, isDouble ? 3 : 2, isDouble);

      // Small chance to unearth Ancient Mermaid Gold Coin Relic when tilling soil!
      if (!hasMuseum('relic_coin') && Math.random() < 0.18) {
        spawnLootDrops(plot.x, plot.y + 0.4, plot.z, 'relic_coin', 1, false);
        showToast('🪙 翻土惊喜：泥土中挖出了一枚馆藏古物【古代人鱼金章】！');
      }
      addXp(14);
    } else {
      showToast(`🌿 「${ITEMS[plot.cropType].name}」正在生长，白天阳光下长得更快哦`);
    }
  }

  function hitResourceNode(node, type) {
    state.yaw = Math.atan2(node.x - state.px, node.z - state.pz);
    princess.root.rotation.y = state.yaw;
    princess.triggerAction('swing_tool', 0.48);
    spendLaborEnergy(2.0);

    const oneHit = hasMuseum('relic_amber');
    node.hp -= (oneHit ? 99 : 1);
    node.bounce = 1.0;
    addCamShake(0.10);

    if (type === 'wood') {
      AUDIO.playChop();
      spawnBurst(node.x, node.y + 0.5, node.z, 0xc48e5a, 10, 0.75);
      if (node.hp <= 0) {
        node.respawn = 26.0; node.group.visible = false;
        const isDouble = Math.random() < getHarvestDoubleChance();
        spawnLootDrops(node.x, node.y + 0.3, node.z, 'wood', isDouble ? 3 : 2, isDouble);
        if (Math.random() < 0.22) {
          spawnLootDrops(node.x, node.y + 0.4, node.z, 'relic_amber', 1, false);
        }
        addXp(12);
      }
    } else if (type === 'stone') {
      AUDIO.playMineHit();
      spawnBurst(node.x, node.y + 0.5, node.z, 0x9ea0a8, 10, 0.75);
      if (node.hp <= 0) {
        node.respawn = 28.0; node.group.visible = false;
        state.stats.mined += 1;
        const isDouble = Math.random() < (getHarvestDoubleChance() + (hasMuseum('relic_meteor') ? 0.3 : 0));
        spawnLootDrops(node.x, node.y + 0.3, node.z, 'stone', isDouble ? 3 : 2, isDouble);
        if (Math.random() < 0.20) spawnLootDrops(node.x, node.y + 0.4, node.z, 'relic_jade', 1, false);
        addXp(15);
      }
    } else if (type === 'ore') {
      AUDIO.playMineHit();
      spawnBurst(node.x, node.y + 0.55, node.z, 0xb67ee8, 12, 0.85);
      if (node.hp <= 0) {
        node.respawn = 34.0; node.group.visible = false;
        state.stats.mined += 1;
        const isDouble = Math.random() < (0.2 + (hasMuseum('relic_meteor') ? 0.35 : 0));
        spawnLootDrops(node.x, node.y + 0.35, node.z, 'crystal', isDouble ? 3 : 2, isDouble);
        addXp(22);
      }
    }
  }

  // FISHING (Clear Day vs. Night & Culinary vs. Collector Fish!)
  const fishingLineGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
  const fishingLine = new THREE.Line(fishingLineGeo, new THREE.LineBasicMaterial({ color: 0xdfd8cc, transparent: true, opacity: 0.78 }));
  fishingLine.visible = false;
  scene.add(fishingLine);

  const bobberGroup = new THREE.Group();
  bobberGroup.add(new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), new THREE.MeshBasicMaterial({ color: 0xd94854 })));
  const bobTop = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), new THREE.MeshBasicMaterial({ color: 0xebe4d8 }));
  bobTop.position.y = 0.08; bobberGroup.add(bobTop);
  bobberGroup.visible = false;
  scene.add(bobberGroup);

  function startFishing(spot) {
    closeAllDocks();
    state.mode = 'fishing';
    keys.clear();
    fishState.spot = spot;
    fishState.phase = 'waiting';
    const fast = (princess.getOutfitIndex() === 3 || hasMuseum('dish_steak') || (state.activeBuff && ['angler', 'royal'].includes(state.activeBuff.type))) ? 0.45 : 0.85;
    fishState.timer = (1.5 + Math.random() * 1.3) * fast;
    fishState.bobX = spot.waterX; fishState.bobZ = spot.waterZ;

    state.yaw = Math.atan2(spot.waterX - state.px, spot.waterZ - state.pz);
    princess.root.rotation.y = state.yaw;
    princess.setPoseMode('fishing');
    bobberGroup.position.set(spot.waterX, 0.05, spot.waterZ);
    bobberGroup.visible = true;
    fishingLine.visible = true;
    AUDIO.playTrade();
  }

  function reelFishing() {
    if (state.mode !== 'fishing') return;
    bobberGroup.visible = false;
    fishingLine.visible = false;
    princess.setPoseMode('stand');

    if (fishState.phase === 'bite') {
      state.stats.fished += 1;
      spendLaborEnergy(2.0);
      const h = (state.clockMinutes / 60) % 24;
      const isNight = h >= 18.5 || h < 6.5;
      const usedBait = state.baits > 0;
      if (usedBait) state.baits--;

      let rareBonus = (usedBait ? 0.35 : 0) + (princess.getOutfitIndex() === 3 ? 0.25 : 0) + (state.activePetId === 'owl' && isNight ? 0.30 : 0);
      const roll = Math.random() + rareBonus;

      let caughtId = 'fish_bass';
      if (fishState.spot.id === 'waterfall') {
        caughtId = roll > 0.62 ? 'fish_koi' : 'fish_cray';
      } else if (fishState.spot.id === 'lighthouse') {
        if (isNight) caughtId = roll > 0.82 ? 'fish_dragon' : (roll > 0.35 ? 'fish_salmon' : 'fish_squid');
        else caughtId = roll > 0.45 ? 'fish_bream' : 'fish_bass';
      } else {
        // Harbor
        if (isNight) caughtId = (usedBait && roll > 0.88) ? 'fish_dragon' : (roll > 0.40 ? 'fish_squid' : 'fish_bass');
        else caughtId = roll > 0.48 ? 'fish_bream' : 'fish_bass';
      }

      const qty = (hasMuseum('fish_dragon') && Math.random() < 0.25) ? 2 : 1;
      addItem(caughtId, qty);
      if (usedBait && !hasMuseum('relic_coin') && Math.random() < 0.22) {
        addItem('relic_coin', 1);
        showToast('🪙 鱼钩顺带钓上了一枚古物【古代人鱼金章】！');
      }
      addXp(24);
      AUDIO.playFanfare();

      const it = ITEMS[caughtId];
      const tagNote = it.museumCat ? (hasMuseum(caughtId) ? '珍稀馆藏鱼' : '🏛️可献入水族馆!') : '🍳厨房食用鱼';
      launch3DPropArc(caughtId, new THREE.Vector3(fishState.bobX, 0.1, fishState.bobZ), new THREE.Vector3(state.px, state.py + 1.55, state.pz), 0.45, 1.7, () => {
        state.yaw = state.camYaw; princess.root.rotation.y = state.yaw;
        princess.triggerHoldShowcase(MODELS.createFish3D(caughtId, 1.3), 1.55);
        spawnFloatingText(state.px, state.py + 1.9, state.pz, `🎣 ${it.icon}${it.name}×${qty} (${tagNote})`, !!it.museumCat);
      });
    } else {
      showToast('等浮漂下沉溅起水花时再按 [E / 空格] 提竿哦！');
    }
    state.mode = 'play';
    refreshVillagerLabels();
    saveProgress();
  }

  // SLEEPING & MORNING DAILY SETTLEMENT (Lantern Stipend + Museum Dividend + Ranch Refresh!)
  const elSleepCurtain = document.getElementById('sleep-curtain');
  const elSleepTitle = document.getElementById('sleep-summary-title');
  const elSleepSub = document.getElementById('sleep-summary-sub');

  function sleepInRoyalBed() {
    if (state.mode !== 'play') return;
    closeAllDocks();
    state.mode = 'sleeping_anim';
    keys.clear();
    state.px = 5.2; state.pz = -43.2; state.py = 5.02; state.yaw = 0;
    princess.root.position.set(state.px, state.py, state.pz);
    princess.root.rotation.y = 0;
    princess.setPoseMode('sleeping');

    const lanternPay = 15 + state.litCount * 6;
    const museumPay = state.museumDonated.length * 12 + (hasMuseum('relic_musicbox') ? 20 : 0);
    const totalPay = lanternPay + museumPay;

    elSleepTitle.textContent = `🌙 第 ${state.day} 天圆满落幕，安稳入眠……`;
    elSleepSub.textContent = `🏮 路灯津贴 +${lanternPay}💰 · 🏛️ 博物收藏分红 +${museumPay}💰`;

    AUDIO.playBell();
    elSleepCurtain.classList.remove('hidden');
    requestAnimationFrame(() => elSleepCurtain.classList.add('active'));

    setTimeout(() => {
      state.day += 1;
      state.clockMinutes = 8 * 60 + 0;
      state.energy = 100; state.mood = 100; state.oil = 1.0;
      state.wishedToday = false;
      state.coins += totalPay;

      world.farmPlots.forEach((pl) => { if (pl.active && pl.cropType && pl.stage < 3) { pl.stage = 3; pl.watered = false; world.refreshPlotVisual(pl); } });
      world.appleTrees.forEach((at) => { at.hasApples = true; at.fruitsGroup.visible = true; });
      world.ranchAnimals.forEach((ra) => { if (ra.active) { ra.ready = true; ra.timer = 0; } });
      world.dayTruffles.forEach((tr) => { tr.ready = true; tr.group.visible = true; });
      world.nautilusNodes.forEach((nn) => { nn.ready = true; nn.group.visible = true; });

      state.px = 3.2; state.pz = -42.4; state.py = world.getWalkHeight(state.px, state.pz);
      princess.setPoseMode('stand');
      princess.root.position.set(state.px, state.py, state.pz);
      princess.triggerAction('wave', 1.1);
      saveProgress();

      elSleepCurtain.classList.remove('active');
      setTimeout(() => {
        elSleepCurtain.classList.add('hidden');
        state.mode = 'play';
        showToast(`☀️ 第 ${state.day} 天清晨！结算津贴与馆藏分红共 +${totalPay}💰，农田与牧场已刷新！`);
      }, 550);
    }, 1750);
  }

  // MASTER [E] INTERACT DISPATCHER
  function interactNearest() {
    if (state.mode === 'building') { confirmPlaceEstateItem(); return; }
    if (state.mode === 'cooking_3d') { finishLive3DCooking(); return; }
    if (state.mode === 'fishing') { reelFishing(); return; }
    if (state.mode === 'sitting_swing') {
      state.mode = 'play';
      world.swingInfo.pivot.rotation.x = 0;
      state.px = world.swingInfo.x + 0.9; state.pz = world.swingInfo.z + 1.1;
      state.py = world.getWalkHeight(state.px, state.pz);
      princess.setPoseMode('stand');
      return;
    }
    if (state.mode !== 'play' || !state.nearTarget) return;

    const t = state.nearTarget;
    if (t.type === 'territory_sign') unlockTerritoryWithFanfare(t.obj);
    else if (t.type === 'facility_sign') openTerritoryModal();
    else if (t.type === 'servant_chest') claimServantBoxLoot();
    else if (t.type === 'museum_building') openMuseumCodexModal('museum');
    else if (t.type === 'ranch_animal') {
      const ra = t.obj;
      ra.ready = false; ra.timer = 32.0;
      const qty = state.activePetId === 'shiba' ? 2 : 1;
      princess.triggerAction('wave', 0.85);
      AUDIO.playCatchFirefly();
      spawnLootDrops(ra.x, ra.y + 0.5, ra.z, ra.produce, qty, qty > 1);
      addXp(15);
    } else if (t.type === 'butterfly') {
      t.obj.caughtCooldown = 35.0; t.obj.group.visible = false;
      princess.triggerAction('cheer', 0.75);
      AUDIO.playCatchFirefly();
      spawnLootDrops(t.obj.x, t.obj.y, t.obj.z, 'butterfly', 1, false);
      addXp(18);
    } else if (t.type === 'truffle') {
      t.obj.ready = false; t.obj.respawn = 45.0; t.obj.group.visible = false;
      princess.triggerAction('cheer', 0.75);
      AUDIO.playLightLantern();
      spawnLootDrops(t.obj.x, t.obj.y + 0.2, t.obj.z, 'truffle', 1, false);
      addXp(18);
    } else if (t.type === 'moonflower') {
      t.obj.ready = false; t.obj.respawn = 45.0; t.obj.group.visible = false;
      princess.triggerAction('cheer', 0.75);
      AUDIO.playLightLantern();
      spawnLootDrops(t.obj.x, t.obj.y + 0.2, t.obj.z, 'moonflower', 1, false);
      addXp(24);
    } else if (t.type === 'nautilus') {
      t.obj.ready = false; t.obj.respawn = 50.0; t.obj.group.visible = false;
      princess.triggerAction('cheer', 0.75);
      AUDIO.playLightLantern();
      spawnLootDrops(t.obj.x, t.obj.y + 0.2, t.obj.z, 'relic_nautilus', 1, false);
      addXp(20);
    } else if (t.type === 'chest') {
      const ch = worldEvent.chest;
      if (!ch || ch.opened) return;
      ch.opened = true;
      princess.triggerAction('swing_tool', 0.5);
      AUDIO.playFanfare();
      let lidA = 0;
      const swingLid = () => {
        lidA += 0.12;
        if (ch.group.userData.lidPivot) ch.group.userData.lidPivot.rotation.x = -Math.min(1.9, lidA);
        if (lidA < 1.9) requestAnimationFrame(swingLid);
      };
      requestAnimationFrame(swingLid);
      spawnLootDrops(ch.x, ch.y + 0.6, ch.z, 'coins', 5, false);
      spawnLootDrops(ch.x, ch.y + 0.6, ch.z, 'relic_astrolabe', 1, false);
      addXp(40);
      setTimeout(() => { scene.remove(ch.group); worldEvent.chest = null; }, 2600);
    } else if (t.type === 'meteor') {
      const m = worldEvent.meteor;
      if (!m) return;
      princess.triggerAction('swing_tool', 0.48);
      AUDIO.playMineHit();
      m.hp -= 1;
      if (m.hp <= 0) {
        scene.remove(m.group); worldEvent.meteor = null;
        AUDIO.playFanfare();
        spawnLootDrops(m.x, m.y + 0.4, m.z, 'relic_meteor', 1, false);
        spawnLootDrops(m.x, m.y + 0.4, m.z, 'crystal', 2, false);
        addXp(45);
      }
    } else if (t.type === 'stove') openCookingDock();
    else if (t.type === 'loom' || t.type === 'wardrobe') openTailorDock();
    else if (t.type === 'bed') sleepInRoyalBed();
    else if (t.type === 'plot') interactFarmPlot(t.obj);
    else if (t.type === 'wood') hitResourceNode(t.obj, 'wood');
    else if (t.type === 'stone') hitResourceNode(t.obj, 'stone');
    else if (t.type === 'ore') hitResourceNode(t.obj, 'ore');
    else if (t.type === 'fish_spot') startFishing(t.obj);
    else if (t.type === 'swing') {
      state.mode = 'sitting_swing'; keys.clear(); princess.setPoseMode('sitting'); AUDIO.playCatchFirefly();
    } else if (t.type === 'fountain') {
      if (state.wishedToday) { showToast('🌟 今日已许过愿啦，明早再来吧'); return; }
      if (state.coins < 15) { showToast('许愿需要 💰15'); return; }
      state.coins -= 15; state.wishedToday = true; state.mood = 100;
      princess.triggerAction('twirl', 1.15); AUDIO.playFanfare();
      const f = world.fountainInfo;
      spawnLootDrops(f.x, f.y + 1.5, f.z, hasMuseum('relic_musicbox') ? 'crystal' : 'relic_musicbox', 1, false);
      spawnLootDrops(f.x, f.y + 1.5, f.z, 'coins', 4, false);
    } else if (t.type === 'apple_tree') {
      const tree = t.obj;
      tree.hasApples = false; tree.fruitsGroup.visible = false; tree.regrowTimer = 32.0;
      const isDouble = Math.random() < getHarvestDoubleChance();
      princess.triggerAction('cheer', 0.8); AUDIO.playChop();
      spawnLootDrops(tree.x, tree.y + 1.5, tree.z, 'apple', isDouble ? 3 : 2, isDouble);
      addXp(14);
    } else if (t.type === 'lantern') {
      const lan = t.obj;
      const cost = isOilFreeAtNight() ? 0 : (lan.lit ? 0.06 : 0.12);
      if (state.oil < cost) {
        if (state.flasks > 0) { state.flasks--; state.oil = Math.min(1, state.oil + 0.55); }
        else { showToast('🔥 提灯油量不足！夜晚捉萤火虫或去海港奥文处买油吧'); return; }
      }
      const wasLit = lan.lit;
      state.oil = Math.max(0, state.oil - cost);
      lan.lit = true; lan.oil = 1.0;
      princess.triggerAction('cheer', 0.75);
      AUDIO.playLightLantern();
      spawnShockwave(lan.x, lan.y, lan.z, 0xdfb45b, 3.0);
      updateLitCount();
      if (!wasLit) {
        addXp(18);
        spawnFloatingText(lan.x, lan.y + 2.3, lan.z, `🏮 点亮路灯 (${state.litCount}/${world.lanterns.length}) · 明日津贴+6💰`, true);
      }
      saveProgress();
    } else if (t.type === 'npc') {
      const npc = t.obj;
      if (npc.order && (state.bag[npc.order.itemId] || 0) > 0) {
        deliverVillagerOrder(npc);
        return;
      }
      if (npc.role === 'seed_shop') openSeedShopModal();
      else if (npc.role === 'dock_trader') openHarborMarketModal();
      else if (npc.role === 'pet_shop') openStaffAndPetsModal('pets');
      else if (npc.role === 'builder_shop') openTerritoryModal();
      else if (npc.role === 'museum_curator') openMuseumCodexModal('museum');
      else if (npc.role === 'servant_steward') openStaffAndPetsModal('servants');
      else if (npc.role === 'time_sage') openTimeSageModal();
    }
  }

  // =========================================================================
  // UI REFERENCES, EYE-COMFORT BRIGHTNESS SWITCHER & CONTROLS
  // =========================================================================
  const elTitle = document.getElementById('title-overlay');
  const elHud = document.getElementById('hud');
  const elLitCount = document.getElementById('lit-count');
  const elOilFill = document.getElementById('oil-bar-fill');
  const elMoodFill = document.getElementById('mood-bar-fill');
  const elHungerFill = document.getElementById('hunger-bar-fill');
  const elEnergyFill = document.getElementById('energy-bar-fill');
  const elLevelBadge = document.getElementById('level-badge');
  const elXpFill = document.getElementById('xp-bar-fill');
  const elMuseumMini = document.getElementById('museum-count-mini');
  const elQuestTitle = document.getElementById('quest-title');
  const elQuestRewardHint = document.getElementById('quest-reward-hint');
  const elQuestSteps = document.getElementById('quest-steps');
  const elQuestClaim = document.getElementById('quest-claim-btn');
  const elBuffPill = document.getElementById('buff-pill');
  const elDayBadge = document.getElementById('day-badge');
  const elClock = document.getElementById('clock-text');
  const elPhaseIcon = document.getElementById('phase-icon');
  const elPhaseGuide = document.getElementById('phase-guide-bar');
  const elSlotFlask = document.getElementById('count-flask');
  const elSlotBait = document.getElementById('count-bait');
  const elSlotCoin = document.getElementById('count-coin');
  const elPrompt = document.getElementById('interact-prompt');
  const elToast = document.getElementById('toast-banner');

  let toastTimeout = null;
  function showToast(msg) {
    elToast.textContent = msg;
    elToast.classList.add('visible');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => elToast.classList.remove('visible'), 3600);
  }

  // Eye-Comfort Brightness Presets!
  const BRIGHTNESS_MODES = [
    { label: '👁️ 柔光', exp: 0.82, filter: 'none' },
    { label: '🌙 护眼暗调', exp: 0.70, filter: 'brightness(0.90) sepia(0.08)' },
    { label: '☀️ 自然', exp: 0.92, filter: 'none' }
  ];
  document.getElementById('btn-brightness').onclick = () => {
    state.brightnessIdx = (state.brightnessIdx + 1) % BRIGHTNESS_MODES.length;
    const bm = BRIGHTNESS_MODES[state.brightnessIdx];
    renderer.toneMappingExposure = bm.exp;
    canvas.style.filter = bm.filter;
    document.getElementById('btn-brightness').textContent = bm.label;
    showToast(`已切换画面护眼档位：${bm.label}`);
  };

  elQuestClaim.onclick = () => {
    const ch = STORY_CHAPTERS[state.chapterIdx];
    if (!ch) return;
    const allDone = ch.steps.every((st) => st.cur(state) >= st.max);
    if (!allDone) return;
    ch.claim(state);
    state.chapterIdx += 1;
    AUDIO.playFanfare();
    spawnShockwave(state.px, state.py, state.pz, 0xdfb45b, 4.2);
    spawnFloatingText(state.px, state.py + 1.8, state.pz, '🎊 章节目标达成！奖励已发放', true);
    saveProgress();
  };

  document.getElementById('cook-qte-btn').onclick = finishLive3DCooking;
  document.getElementById('seed-dock-close').onclick = () => { closeAllDocks(); state.mode = 'play'; };
  document.getElementById('cook-dock-close').onclick = () => { closeAllDocks(); state.mode = 'play'; };
  document.getElementById('tailor-dock-close').onclick = () => { closeAllDocks(); state.mode = 'play'; };
  document.getElementById('build-dock-close').onclick = () => { closeAllDocks(); state.mode = 'play'; };
  document.getElementById('btn-build-rot').onclick = () => { state.buildRotY += Math.PI * 0.25; };
  document.getElementById('btn-build-del').onclick = deleteNearestEstateItem;

  document.getElementById('btn-codex').onclick = () => openMuseumCodexModal('museum');
  document.getElementById('btn-map').onclick = openTerritoryModal;
  document.getElementById('btn-staff').onclick = () => openStaffAndPetsModal('servants');
  document.getElementById('btn-build').onclick = openEstateBuildDock;
  document.getElementById('btn-bag').onclick = openBackpackModal;
  document.getElementById('btn-tailor').onclick = openTailorDock;
  document.getElementById('btn-time').onclick = () => {
    const h = (state.clockMinutes / 60) % 24;
    state.clockMinutes = (h >= 6.5 && h < 18.5) ? 19 * 60 + 45 : 8 * 60 + 30;
    AUDIO.playBell();
    showToast(((state.clockMinutes / 60) % 24) >= 18.5 ? '🌙 已切换至星夜（可点灯、捉流萤、夜钓银鲑与柔鱼、采夜昙花）' : '☀️ 已切换至白天（作物快长、牧场产奶蛋、林间捕蝶采松露）');
  };
  document.getElementById('btn-cam').onclick = () => { state.portraitCam = !state.portraitCam; if (state.portraitCam) { state.yaw = state.camYaw; princess.triggerAction('wave', 1.0); } };
  document.getElementById('btn-dance').onclick = () => { princess.triggerAction('twirl', 1.15); state.mood = Math.min(100, state.mood + 6); AUDIO.playCatchFirefly(); };
  document.getElementById('btn-mute').onclick = () => {
    AUDIO.init();
    document.getElementById('btn-mute').textContent = AUDIO.toggleMute() ? '🔇' : '🎵';
  };
  document.getElementById('slot-flask').onclick = () => { if (state.flasks > 0) { state.flasks--; state.oil = Math.min(1, state.oil + 0.55); AUDIO.playTrade(); } else showToast('可在海港船长奥文处购买灯油'); };
  document.getElementById('slot-bait').onclick = () => showToast(`持有深海秘饵 ×${state.baits}（钓鱼自动生效，可在海港奥文处购买）`);
  document.getElementById('slot-coin').onclick = openBackpackModal;
  elPrompt.onclick = interactNearest;

  const keys = new Set();
  let dragging = false, dragMoved = false, lastMouseX = 0, lastMouseY = 0;

  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const code = e.code;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) e.preventDefault();
    if (e.repeat) return;

    if (state.mode === 'title') { if (code === 'Enter' || code === 'Space') startGame(); return; }
    if (state.mode === 'cooking_3d') { if (code === 'Space' || code === 'KeyE') finishLive3DCooking(); return; }
    if (state.mode === 'tailoring_3d' || state.mode === 'sleeping_anim') return;

    if (state.mode === 'building') {
      if (code === 'Escape' || code === 'KeyF') { closeAllDocks(); state.mode = 'play'; return; }
      if (code === 'KeyE') { confirmPlaceEstateItem(); return; }
      if (code === 'KeyR') { state.buildRotY += Math.PI * 0.25; return; }
      if (code === 'KeyX' || code === 'Delete') { deleteNearestEstateItem(); return; }
      const bMatch = code.match(/^Digit([1-5])$/);
      if (bMatch && elBuildCards.children[parseInt(bMatch[1], 10) - 1]) {
        elBuildCards.children[parseInt(bMatch[1], 10) - 1].click();
        return;
      }
    }

    if (['planting_strip', 'cooking_dock', 'tailor_dock'].includes(state.mode)) {
      if (code === 'Escape' || code === 'KeyE') { closeAllDocks(); state.mode = 'play'; return; }
      const dMatch = code.match(/^Digit([1-7])$/);
      if (dMatch) {
        const idx = parseInt(dMatch[1], 10) - 1;
        const container = state.mode === 'planting_strip' ? elSeedCards : state.mode === 'cooking_dock' ? elCookingCards : elTailorCards;
        if (container.children[idx]) container.children[idx].click();
        return;
      }
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(code)) { closeAllDocks(); state.mode = 'play'; }
      else return;
    }

    if (state.mode === 'modal') { if (['Escape', 'KeyB', 'KeyG', 'KeyM'].includes(code)) closeModal(); return; }
    if (state.mode === 'fishing') { if (['KeyE', 'Space', 'Escape'].includes(code)) reelFishing(); return; }
    if (state.mode === 'sitting_swing') { if (['Space', 'KeyE', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(code)) interactNearest(); return; }

    if (code === 'KeyE') { interactNearest(); return; }
    if (code === 'Space') { princess.triggerAction('jump', 0.54); return; }
    if (code === 'KeyG') { openMuseumCodexModal('museum'); return; }
    if (code === 'KeyM') { openTerritoryModal(); return; }
    if (code === 'KeyF') { openEstateBuildDock(); return; }
    if (code === 'KeyB') { openBackpackModal(); return; }
    if (code === 'KeyC') { openTailorDock(); return; }
    if (code === 'KeyV') { document.getElementById('btn-cam').click(); return; }
    if (code === 'KeyT') { document.getElementById('btn-time').click(); return; }
    if (code === 'Digit1') { document.getElementById('slot-flask').click(); return; }
    if (code === 'Escape') {
      state.mode = 'title'; keys.clear();
      document.getElementById('btn-start').textContent = '✨ 继续海岛之旅';
      elTitle.classList.remove('hidden');
      return;
    }
    keys.add(code);
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  window.addEventListener('blur', () => keys.clear());

  const rayDir = new THREE.Vector3();
  function updateBuildCursorFromMouse(clientX, clientY) {
    if (state.mode !== 'building') return;
    const ndcX = (clientX / window.innerWidth) * 2 - 1;
    const ndcY = -(clientY / window.innerHeight) * 2 + 1;
    rayDir.set(ndcX, ndcY, 0.5).unproject(camera).sub(camera.position).normalize();
    if (rayDir.y < -0.04) {
      const t = (state.py - camera.position.y) / rayDir.y;
      if (t > 1 && t < 60) {
        state.cursorX = THREE.MathUtils.clamp(camera.position.x + rayDir.x * t, -46, 46);
        state.cursorZ = THREE.MathUtils.clamp(camera.position.z + rayDir.z * t, -60, 60);
      }
    }
  }

  canvas.addEventListener('mousedown', (e) => {
    if (state.mode === 'cooking_3d') { finishLive3DCooking(); return; }
    if (state.mode === 'fishing') { reelFishing(); return; }
    if (!['play', 'sitting_swing', 'building'].includes(state.mode)) return;
    dragging = true; dragMoved = false; lastMouseX = e.clientX; lastMouseY = e.clientY;
  });
  window.addEventListener('mousemove', (e) => {
    if (state.mode === 'building' && !dragging) updateBuildCursorFromMouse(e.clientX, e.clientY);
    if (!dragging) return;
    const dx = e.clientX - lastMouseX, dy = e.clientY - lastMouseY;
    if (Math.hypot(dx, dy) > 4) dragMoved = true;
    state.camYaw -= dx * 0.0055;
    state.camPitch = THREE.MathUtils.clamp(state.camPitch + dy * 0.0045, 0.14, 0.82);
    lastMouseX = e.clientX; lastMouseY = e.clientY;
  });
  window.addEventListener('mouseup', (e) => {
    if (dragging && !dragMoved && state.mode === 'building' && e.target === canvas) {
      updateBuildCursorFromMouse(e.clientX, e.clientY);
      confirmPlaceEstateItem();
    }
    dragging = false;
  });
  canvas.addEventListener('wheel', (e) => {
    if (state.mode !== 'play' && state.mode !== 'building') return;
    state.camDist = THREE.MathUtils.clamp(state.camDist + e.deltaY * 0.007, 3.8, 28.0);
  }, { passive: true });

  // Touch Virtual Joystick
  const elJoy = document.getElementById('touch-joy');
  const elKnob = document.getElementById('touch-knob');
  let joyVecX = 0, joyVecY = 0, joyTouchId = null;
  elJoy.addEventListener('touchstart', (e) => { e.preventDefault(); joyTouchId = e.changedTouches[0].identifier; }, { passive: false });
  elJoy.addEventListener('touchmove', (e) => {
    e.preventDefault();
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (t.identifier === joyTouchId) {
        const rect = elJoy.getBoundingClientRect();
        let dx = t.clientX - (rect.left + rect.width * 0.5), dy = t.clientY - (rect.top + rect.height * 0.5);
        const d = Math.hypot(dx, dy), maxR = 32;
        if (d > maxR) { dx = (dx / d) * maxR; dy = (dy / d) * maxR; }
        elKnob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
        joyVecX = dx / maxR; joyVecY = -dy / maxR;
      }
    }
  }, { passive: false });
  const resetJoy = () => { joyTouchId = null; joyVecX = 0; joyVecY = 0; elKnob.style.transform = 'translate(-50%, -50%)'; };
  elJoy.addEventListener('touchend', resetJoy);
  elJoy.addEventListener('touchcancel', resetJoy);

  function startGame() {
    AUDIO.init();
    state.mode = 'play';
    elTitle.classList.add('hidden');
    elHud.classList.remove('hidden');
    showToast('🌾 欢迎回岛！黑土菜园的番茄与小麦已熟，行囊备有鸡蛋鲜奶，可先收菜再进北侧城堡厨房下厨！');
  }
  document.getElementById('btn-start').onclick = startGame;

  function updateLitCount() {
    let c = 0;
    for (const l of world.lanterns) if (l.lit) c++;
    state.litCount = c;
  }

  function updateHud() {
    elLitCount.textContent = `${state.litCount}/${world.lanterns.length}`;
    elOilFill.style.width = `${Math.round(state.oil * 100)}%`;
    elMoodFill.style.width = `${Math.round(state.mood)}%`;
    elHungerFill.style.width = `${Math.round(state.hunger)}%`;
    elEnergyFill.style.width = `${Math.round(state.energy)}%`;
    elLevelBadge.textContent = `👑 繁荣 Lv.${state.level}`;
    elXpFill.style.width = `${Math.min(100, Math.round((state.xp / state.xpNext) * 100))}%`;
    elMuseumMini.textContent = `🏛️ ${state.museumDonated.length}/20`;

    if (state.activeBuff) {
      elBuffPill.textContent = `${state.activeBuff.name} (${Math.ceil(state.activeBuff.timer)}s)`;
      elBuffPill.classList.remove('hidden');
    } else elBuffPill.classList.add('hidden');

    // Main Storyline Chapter HUD
    const ch = STORY_CHAPTERS[state.chapterIdx];
    if (ch) {
      elQuestTitle.textContent = ch.title;
      elQuestRewardHint.textContent = ch.rewardHint;
      let allDone = true;
      elQuestSteps.innerHTML = ch.steps.map((st) => {
        const c = Math.min(st.max, st.cur(state));
        if (c < st.max) allDone = false;
        return `<div class="q-step ${c >= st.max ? 'done' : ''}"><span>${c >= st.max ? '✅' : '▫️'} ${st.label}</span><strong>${c}/${st.max}</strong></div>`;
      }).join('');
      elQuestClaim.classList.toggle('hidden', !allDone);
    } else {
      elQuestTitle.textContent = '👑 星灯海岛繁荣盛世';
      elQuestRewardHint.textContent = '自由探索全图鉴';
      elQuestSteps.innerHTML = `<div class="q-step done"><span>🏛️ 博物收藏进度</span><strong>${state.museumDonated.length}/20</strong></div>`;
      elQuestClaim.classList.add('hidden');
    }

    const wrapped = ((Math.floor(state.clockMinutes) % 1440) + 1440) % 1440;
    const h24 = Math.floor(wrapped / 60), m = wrapped % 60;
    const isNight = h24 >= 18.5 || h24 < 6.5;
    elDayBadge.textContent = `第${state.day}天`;
    elPhaseIcon.textContent = (h24 >= 6.5 && h24 < 17) ? '☀️' : (h24 >= 17 && h24 < 18.5) ? '🌅' : '🌙';
    elClock.textContent = `${h24 < 10 ? '0' + h24 : h24}:${m < 10 ? '0' + m : m}`;
    elPhaseGuide.textContent = isNight
      ? '🌙 夜晚：点灯赚明日津贴 · 捉流萤 · 夜钓柔鱼/银鲑/海龙 · 采夜昙花'
      : '☀️ 白天：作物生长1.5× · 牧场收鲜奶鸡蛋 · 林间捕凤蝶采松露 · 扩建领地';

    elSlotFlask.textContent = state.flasks;
    elSlotBait.textContent = state.baits;
    elSlotCoin.textContent = state.coins;
  }

  function tryMovePlayer(nx, nz) {
    let x = THREE.MathUtils.clamp(nx, -50.0, 50.0);
    let z = THREE.MathUtils.clamp(nz, -62.0, 62.0);
    for (const c of world.colliders) {
      if (c.box) {
        const pad = 0.34;
        if (x > c.minX - pad && x < c.maxX + pad && z > c.minZ - pad && z < c.maxZ + pad) {
          const dl = Math.abs(x - (c.minX - pad)), dr = Math.abs((c.maxX + pad) - x);
          const db = Math.abs(z - (c.minZ - pad)), dt = Math.abs((c.maxZ + pad) - z);
          const m = Math.min(dl, dr, db, dt);
          if (m === dl) x = c.minX - pad; else if (m === dr) x = c.maxX + pad; else if (m === db) z = c.minZ - pad; else z = c.maxZ + pad;
        }
      } else {
        const dx = x - c.x, dz = z - c.z, dist = Math.hypot(dx, dz), minDist = c.r + 0.36;
        if (dist < minDist && dist > 0.0001) { x = c.x + (dx / dist) * minDist; z = c.z + (dz / dist) * minDist; }
      }
    }
    const h = world.getWalkHeight(x, z);
    if (h < 0.38) return false;
    state.px = x; state.pz = z; state.py = h;
    return true;
  }

  // EYE-COMFORT 24H ATMOSPHERE (Low-glare muted sky tones — ZERO harsh bright white!)
  const PALETTES_24H = [
    { h: 0.0,   top: '#181b38', mid: '#2c274c', hor: '#4e3954', sun: '#8288bf', fog: '#201e3b', cloud: '#352f54', sunInt: 0.65, hemiInt: 0.72, star: 0.92, glow: 0.12 },
    { h: 6.5,   top: '#435e8c', mid: '#9e6f88', hor: '#cfa07e', sun: '#d9aa82', fog: '#8f7284', cloud: '#cfb3a0', sunInt: 1.05, hemiInt: 0.88, star: 0.15, glow: 0.55 },
    { h: 10.5,  top: '#4876a6', mid: '#7aa5c2', hor: '#b8ccd4', sun: '#e0cfa8', fog: '#7ea2b5', cloud: '#d9d0c1', sunInt: 1.22, hemiInt: 0.96, star: 0.0, glow: 0.42 },
    { h: 15.5,  top: '#4a72a0', mid: '#7da2bd', hor: '#cfbda0', sun: '#dec69b', fog: '#8fa3b2', cloud: '#d9cbb8', sunInt: 1.18, hemiInt: 0.94, star: 0.0, glow: 0.48 },
    { h: 18.25, top: '#473968', mid: '#a65c72', hor: '#d4945a', sun: '#d99862', fog: '#7a5268', cloud: '#c98e79', sunInt: 1.05, hemiInt: 0.86, star: 0.30, glow: 0.68 },
    { h: 20.5,  top: '#1c1f40', mid: '#342c57', hor: '#5c3e59', sun: '#8288bf', fog: '#232142', cloud: '#3a3259', sunInt: 0.68, hemiInt: 0.74, star: 0.92, glow: 0.15 },
    { h: 24.0,  top: '#181b38', mid: '#2c274c', hor: '#4e3954', sun: '#8288bf', fog: '#201e3b', cloud: '#352f54', sunInt: 0.65, hemiInt: 0.72, star: 0.92, glow: 0.12 }
  ];
  const cA = new THREE.Color(), cB = new THREE.Color();
  function lerpHex(a, b, t, out) { cA.set(a); cB.set(b); return out.copy(cA).lerp(cB, t); }

  function updateAtmosphere(time) {
    const hour = ((state.clockMinutes / 60) % 24 + 24) % 24;
    let p0 = PALETTES_24H[0], p1 = PALETTES_24H[1];
    for (let i = 0; i < PALETTES_24H.length - 1; i++) {
      if (hour >= PALETTES_24H[i].h && hour <= PALETTES_24H[i + 1].h) { p0 = PALETTES_24H[i]; p1 = PALETTES_24H[i + 1]; break; }
    }
    const t = THREE.MathUtils.smoothstep((hour - p0.h) / Math.max(0.001, p1.h - p0.h), 0, 1);

    world.skyUniforms.uTime.value = time;
    lerpHex(p0.top, p1.top, t, world.skyUniforms.uTopColor.value);
    lerpHex(p0.mid, p1.mid, t, world.skyUniforms.uMidColor.value);
    lerpHex(p0.hor, p1.hor, t, world.skyUniforms.uHorizonColor.value);
    lerpHex(p0.cloud, p1.cloud, t, world.skyUniforms.uCloudTint.value);
    world.skyUniforms.uStarAlpha.value = THREE.MathUtils.lerp(p0.star, p1.star, t);
    world.skyUniforms.uSunGlow.value = THREE.MathUtils.lerp(p0.glow, p1.glow, t);

    const isNight = hour >= 18.5 || hour < 6.5;
    AUDIO.setNightMood(isNight);
    const nightMix = isNight ? 0.85 : (hour > 16.5 ? (hour - 16.5) / 2.0 * 0.65 : 0.0);
    world.waterUniforms.uTime.value = time;
    world.waterUniforms.uNightMix.value = nightMix;
    lerpHex(p0.fog, p1.fog, t, world.waterUniforms.uHaze.value);
    lerpHex(p0.fog, p1.fog, t, scene.fog.color);
    lerpHex(p0.sun, p1.sun, t, sunLight.color);
    sunLight.intensity = THREE.MathUtils.lerp(p0.sunInt, p1.sunInt, t);
    hemiLight.intensity = THREE.MathUtils.lerp(p0.hemiInt, p1.hemiInt, t);

    const sunAngle = ((hour - 6.0) / 12.0) * Math.PI;
    sunLight.position.set(state.px + Math.cos(sunAngle) * 28, state.py + Math.max(12, Math.sin(sunAngle) * 30), state.pz - 28);
    sunLight.target.position.set(state.px, state.py, state.pz);
    sunLight.target.updateMatrixWorld();

    world.windmillSails.rotation.z = -time * 0.55;
    world.fountainInfo.star.rotation.y = time * 1.3;
    world.boatGroup.position.y = 0.08 + Math.sin(time * 1.6) * 0.04;
    world.lighthouseGlow.material.opacity = isNight ? (0.45 + 0.2 * Math.sin(time * 1.8)) : 0.12;

    // Animate donated fish swimming inside the 3D Museum Aquarium Tank!
    world.museumDisplayState.fishSwimmers.forEach((sw, idx) => {
      const a = time * sw.speed + sw.phase;
      sw.mesh.position.set(Math.cos(a) * 1.15, sw.yOff + Math.sin(time * 2 + idx) * 0.08, Math.sin(a) * 0.45);
      sw.mesh.rotation.y = -a + Math.PI * 0.5;
    });
    world.museumDisplayState.pedestals.forEach((ped) => {
      if (ped.children[0]) ped.children[0].rotation.y = time * 1.1;
    });

    if (world.kitchenRig.flameMesh) {
      const roaring = cookLive.active ? 1.55 : 1.0;
      world.kitchenRig.flameMesh.scale.set(roaring, roaring * (0.88 + Math.sin(time * 15) * 0.18), roaring);
    }
    if (world.loomRig.wheelMesh) world.loomRig.wheelMesh.rotation.z -= (tailorLive.active ? 12.0 : 0.5) * 0.016;

    return { isDaytime: !isNight, isNight };
  }

  // AMBIENT FIREFLIES (Night), PETALS & CHIMNEY SMOKE
  const fireflyList = [];
  for (let i = 0; i < 32; i++) {
    const anchor = world.blossomCenters[i % world.blossomCenters.length];
    const isGoldKing = i % 7 === 0;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: PAL.textures.fireflyGlow, color: isGoldKing ? 0xf0cf56 : 0xc4e668,
      transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false
    }));
    sp.scale.set(isGoldKing ? 0.62 : 0.44, isGoldKing ? 0.62 : 0.44, 1);
    scene.add(sp);
    fireflyList.push({
      sprite: sp, isGoldKing,
      anchorX: anchor.x + (Math.random() - 0.5) * 4.6, anchorZ: anchor.z + (Math.random() - 0.5) * 4.6,
      radius: 0.9 + Math.random() * 2.2, speed: 0.6 + Math.random() * 0.7, phase: Math.random() * 6.28,
      heightOff: 0.55 + Math.random() * 0.9, caughtCooldown: 0
    });
  }
  const petals = [];
  const petalGeo = new THREE.PlaneGeometry(0.10, 0.07);
  const petalMat = new THREE.MeshBasicMaterial({ color: 0xdfa0b5, side: THREE.DoubleSide, transparent: true, opacity: 0.72 });
  for (let i = 0; i < 56; i++) {
    const anchor = world.blossomCenters[i % world.blossomCenters.length];
    const m = new THREE.Mesh(petalGeo, petalMat);
    m.position.set(anchor.x + (Math.random() - 0.5) * 6, anchor.y + Math.random() * 3, anchor.z + (Math.random() - 0.5) * 6);
    scene.add(m);
    petals.push({ mesh: m, anchor, vy: 0.32 + Math.random() * 0.25, phase: Math.random() * 10 });
  }

  // =========================================================================
  // MAIN SIMULATION LOOP
  // =========================================================================
  let steamTimer = 0, hotSpringTick = 0;
  const rodTipVec = new THREE.Vector3();

  function tick(dt, time) {
    const { isDaytime, isNight } = updateAtmosphere(time);

    if (comboResetTimer > 0) { comboResetTimer -= dt; if (comboResetTimer <= 0) pickupCombo = 0; }
    if (state.activeBuff) { state.activeBuff.timer -= dt; if (state.activeBuff.timer <= 0) state.activeBuff = null; }
    if (state.camShake > 0) state.camShake = Math.max(0, state.camShake - dt * 1.4);

    // Rising Outer Territories Animation & Signpost Beacons
    for (const td of Object.values(world.territories)) {
      if (td.unlocked && td.isOuterIsle && td.riseAnim < 1.0) {
        td.riseAnim = Math.min(1.0, td.riseAnim + dt * 1.6);
        const p = td.riseAnim;
        const ease = 1 - Math.pow(1 - p, 3);
        td.rootGrp.position.y = (1 - ease) * -5.5;
      }
      if (!td.unlocked) {
        td.sign.beacon.rotation.y = time * 1.8;
        td.sign.beacon.position.y = 1.72 + Math.sin(time * 2.6) * 0.08;
      }
    }
    for (const fs of Object.values(world.facilitySites)) {
      if (!fs.built) fs.sign.beacon.rotation.y = time * 1.8;
    }

    if (state.mode === 'building') {
      const cy = Math.max(0.1, world.getWalkHeight(state.cursorX, state.cursorZ));
      buildCursor.position.set(state.cursorX, cy, state.cursorZ);
      cursorRing.material.color.setHex(cy >= 0.38 ? 0x7cc996 : 0xd95b66);
    }

    // Auto-Sprinkler Towers
    world.sprinklerTowers.forEach((sp) => {
      if (!sp.active) return;
      if (sp.group.userData.rotor) sp.group.userData.rotor.rotation.y += dt * 3.2;
      sp.timer -= dt;
      if (sp.timer <= 0) {
        sp.timer = 1.4;
        world.farmPlots.forEach((pl) => {
          if (pl.active && pl.cropType && pl.stage < 3 && Math.hypot(pl.x - sp.x, pl.z - sp.z) <= 7.5) {
            if (!pl.watered) { pl.watered = true; world.refreshPlotVisual(pl); }
            pl.growTimer += 1.2;
          }
        });
      }
    });

    // 4 HIRED SERVANTS PATROLLING & WORKING IN 3D!
    const svSpeedMult = hasMuseum('relic_astrolabe') ? 1.25 : 1.0;
    servants.forEach((sv) => {
      if (!sv.hired) return;
      const wps = (sv.id === 'sv_rancher' && !world.territories.ranch.unlocked) ? sv.fallbackWaypoints : sv.waypoints;
      const targetPt = wps[sv.wpIdx % wps.length];
      const dx = targetPt[0] - sv.x, dz = targetPt[1] - sv.z, dist = Math.hypot(dx, dz);
      if (dist > 0.25) {
        const step = Math.min(dist, 2.2 * dt);
        sv.x += (dx / dist) * step; sv.z += (dz / dist) * step;
        sv.y = sv.onDock ? 0.62 : world.getWalkHeight(sv.x, sv.z);
        sv.group.position.set(sv.x, sv.y + Math.abs(Math.sin(time * 8 + sv.phase)) * 0.05, sv.z);
        sv.group.rotation.y = Math.atan2(dx, dz);
      } else {
        sv.wpIdx = (sv.wpIdx + 1) % wps.length;
      }

      // Periodic autonomous resource production into Royal Servant Chest!
      sv.workTimer -= dt * svSpeedMult;
      if (sv.workTimer <= 0) {
        sv.workTimer = sv.interval;
        let outId = 'wheat';
        if (sv.id === 'sv_farmer') {
          // Also auto-waters & harvests any ripe farmstead plot!
          world.farmPlots.forEach((pl) => {
            if (pl.active && pl.zoneKind === 'veggie') {
              if (pl.cropType && !pl.watered) { pl.watered = true; world.refreshPlotVisual(pl); }
            }
          });
          outId = ['wheat', 'tomato', 'potato', 'pumpkin'][Math.floor(Math.random() * 4)];
        } else if (sv.id === 'sv_rancher') {
          outId = world.territories.ranch.unlocked ? ['milk', 'egg', 'berry'][Math.floor(Math.random() * 3)] : 'egg';
        } else if (sv.id === 'sv_miner') {
          outId = Math.random() < 0.55 ? 'wood' : 'stone';
        } else if (sv.id === 'sv_fisher') {
          outId = isNight ? 'fish_squid' : (Math.random() < 0.45 ? 'fish_bream' : 'fish_bass');
        }
        state.servantBox[outId] = (state.servantBox[outId] || 0) + 1;
        spawnFloatingText(sv.x, sv.y + 1.4, sv.z, `${ITEMS[outId].icon} 存入储物箱`, false);
      }
    });

    // Ranch Animals (Dairy Cow & Hens), Daytime Butterflies & Truffles, Night Moonflowers!
    world.ranchAnimals.forEach((ra) => {
      if (!ra.active) return;
      ra.group.position.y = ra.y + Math.abs(Math.sin(time * 2.2 + (ra.kind === 'hen' ? 1 : 0))) * 0.03;
      if (!ra.ready) { ra.timer -= dt; if (ra.timer <= 0) ra.ready = true; }
    });

    world.dayButterflies.forEach((bf) => {
      if (bf.caughtCooldown > 0) { bf.caughtCooldown -= dt; bf.group.visible = false; return; }
      bf.group.visible = isDaytime;
      if (!isDaytime) return;
      const a = time * 1.1 + bf.phase;
      bf.x = bf.anchorX + Math.cos(a) * 1.8;
      bf.z = bf.anchorZ + Math.sin(a * 1.3) * 1.8;
      bf.y = world.getTerrainHeight(bf.x, bf.z) + 1.1 + Math.sin(time * 4 + bf.phase) * 0.22;
      bf.group.position.set(bf.x, bf.y, bf.z);
      bf.group.rotation.y = -a;
      bf.group.scale.x = 0.75 + 0.4 * Math.abs(Math.sin(time * 14));
    });

    world.dayTruffles.forEach((tr) => {
      if (!tr.ready) { tr.respawn -= dt; if (tr.respawn <= 0) tr.ready = true; }
      tr.group.visible = tr.ready && isDaytime;
    });

    world.nightMoonflowers.forEach((mf) => {
      if (!mf.active) return;
      if (!mf.ready) { mf.respawn -= dt; if (mf.respawn <= 0) mf.ready = true; }
      mf.group.visible = mf.ready && isNight;
    });

    world.nautilusNodes.forEach((nn) => {
      if (!nn.ready) { nn.respawn -= dt; if (nn.respawn <= 0) { nn.ready = true; nn.group.visible = true; } }
      else nn.group.rotation.y = time * 1.2;
    });

    // Hot Springs Healing
    world.hotSprings.forEach((hs) => {
      const td = world.territories[hs.zoneId];
      if (!td || !td.unlocked) return;
      if (state.mode === 'play' && Math.hypot(state.px - hs.x, state.pz - hs.z) < hs.r) {
        state.energy = Math.min(100, state.energy + dt * 20);
        state.mood = Math.min(100, state.mood + dt * 20);
        hotSpringTick -= dt;
        if (hotSpringTick <= 0) {
          hotSpringTick = 1.3;
          spawnFloatingText(state.px, state.py + 1.5, state.pz, '♨️ 温泉疗愈 · 精力心情恢复', false);
        }
      }
    });

    // World Events
    if (state.mode === 'play') {
      worldEvent.nextTimer -= dt;
      if (worldEvent.nextTimer <= 0) {
        worldEvent.nextTimer = 50.0 + Math.random() * 20.0;
        triggerWorldWonder(isNight);
      }
    }

    // Cooking QTE & Tailoring Ribbons
    if (state.mode === 'cooking_3d' && cookLive.phase === 'stirring') {
      cookLive.timer += dt;
      cookLive.needlePos = (Math.sin(cookLive.timer * 3.8) * 0.5 + 0.5) * 100;
      elCookNeedle.style.left = `${cookLive.needlePos}%`;
      steamTimer -= dt;
      if (steamTimer <= 0) {
        steamTimer = 0.18;
        const pp = world.kitchenRig.potPos;
        spawnBurst(pp.x + (Math.random() - 0.5) * 0.25, pp.y + 0.25, pp.z + (Math.random() - 0.5) * 0.25, 0xdfc48c, 2, 0.45);
      }
    }
    if (tailorLive.active) {
      tailorLive.ribbons.forEach((r, idx) => { r.rotation.z += dt * (8.5 + idx * 2.5); });
    }

    // Flying 3D Props
    for (let i = flyingProps.length - 1; i >= 0; i--) {
      const fp = flyingProps[i];
      fp.age += dt;
      const p = Math.min(1, fp.age / fp.duration);
      fp.mesh.position.lerpVectors(fp.start, fp.end, p);
      fp.mesh.position.y += Math.sin(p * Math.PI) * fp.arcHeight;
      fp.mesh.rotation.y += dt * 6.5;
      if (p >= 1) {
        scene.remove(fp.mesh); flyingProps.splice(i, 1);
        if (fp.onArrive) fp.onArrive();
      }
    }

    // Clock & Gentle Hunger/Oil Drain
    if (['play', 'building', 'fishing', 'sitting_swing'].includes(state.mode)) {
      state.clockMinutes += dt * 1.05;
      if (state.clockMinutes >= 1440) { state.clockMinutes -= 1440; state.day += 1; state.wishedToday = false; }
      state.hunger = Math.max(15, state.hunger - dt * 0.07);
      if (isNight && !isOilFreeAtNight()) {
        const drain = princess.getOutfitIndex() === 1 ? 0.002 : 0.004;
        state.oil = Math.max(0.08, state.oil - dt * drain);
      }
    }

    // Resource Nodes Respawn & Bounce
    [world.woodNodes, world.stoneNodes, world.oreNodes].forEach((arr) => arr.forEach((n) => {
      if (!n.active) return;
      if (n.hp <= 0) { n.respawn -= dt; if (n.respawn <= 0) { n.hp = n.maxHp; n.group.visible = true; } }
      else if (n.bounce > 0) { n.bounce = Math.max(0, n.bounce - dt * 5.0); const s = 1 + Math.sin(n.bounce * Math.PI * 2) * 0.22; n.group.scale.set(s, 2 - s, s); }
      else n.group.scale.set(1, 1, 1);
    }));

    // Magnetic Loot Drops
    const magnetR = state.activePetId === 'fox' ? 8.5 : 4.8;
    for (let i = lootDrops.length - 1; i >= 0; i--) {
      const ld = lootDrops[i];
      ld.age += dt;
      ld.group.rotation.y += dt * 3.8;
      if (ld.age < 0.34) {
        ld.vy -= 12.0 * dt;
        ld.group.position.x += ld.vx * dt; ld.group.position.y += ld.vy * dt; ld.group.position.z += ld.vz * dt;
        const gy = Math.max(0.2, world.getWalkHeight(ld.group.position.x, ld.group.position.z)) + 0.22;
        if (ld.group.position.y < gy) { ld.group.position.y = gy; ld.vy = Math.abs(ld.vy) * 0.42; }
      } else {
        const dx = state.px - ld.group.position.x, dy = (state.py + 0.78) - ld.group.position.y, dz = state.pz - ld.group.position.z;
        const dist = Math.hypot(dx, dy, dz);
        if (dist > magnetR && ld.age < 2.2) continue;
        const spd = (12.0 + ld.age * 14.0) * dt;
        if (dist <= spd + 0.25) {
          scene.remove(ld.group);
          lootDrops.splice(i, 1);
          AUDIO.playComboPickup(pickupCombo++);
          comboResetTimer = 1.4;
          if (ld.type === 'coins') {
            state.coins += ld.qty;
            spawnFloatingText(state.px, state.py + 1.45, state.pz, `💰 +${ld.qty}`, false);
          } else {
            addItem(ld.type, ld.qty);
            const it = ITEMS[ld.type];
            spawnFloatingText(state.px, state.py + 1.45, state.pz, `+${ld.qty} ${it.icon}${it.name}`, !!it.museumCat && !hasMuseum(ld.type));
          }
          refreshVillagerLabels();
          saveProgress();
          continue;
        }
        ld.group.position.x += (dx / dist) * spd; ld.group.position.y += (dy / dist) * spd; ld.group.position.z += (dz / dist) * spd;
      }
    }

    // Shockwaves
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.age += dt;
      if (sw.age >= sw.life) { scene.remove(sw.mesh); sw.mat.dispose(); shockwaves.splice(i, 1); continue; }
      const p = sw.age / sw.life;
      sw.mesh.scale.setScalar(0.25 + (1 - (1 - p) * (1 - p)) * sw.maxScale);
      sw.mat.opacity = (1 - p) * 0.48;
    }

    // Farm Growth (1.5x Faster in Daytime Sunlight + Butterfly Museum Bonus!)
    const growRate = (isDaytime ? 1.5 : 0.9) * (hasMuseum('butterfly') ? 1.25 : 1.0);
    for (const pl of world.farmPlots) {
      if (pl.active && pl.cropType && pl.watered && pl.stage < 3) {
        pl.growTimer += dt * growRate;
        if (pl.growTimer >= 8.5) {
          pl.growTimer = 0; pl.stage = Math.min(3, pl.stage + 1);
          world.refreshPlotVisual(pl);
          if (pl.stage === 3) spawnShockwave(pl.x, pl.y, pl.z, 0x8fd47a, 2.0);
        }
      }
    }
    for (const at of world.appleTrees) { if (!at.hasApples) { at.regrowTimer -= dt; if (at.regrowTimer <= 0) { at.hasApples = true; at.fruitsGroup.visible = true; } } }

    // Fishing Update
    for (const fs of world.fishingSpots) {
      fs.swimmers.forEach((sw) => { sw.angle += dt * sw.speed; sw.mesh.position.set(fs.waterX + Math.cos(sw.angle) * sw.r, -0.06, fs.waterZ + Math.sin(sw.angle) * sw.r); sw.mesh.rotation.z = -sw.angle; });
    }
    if (state.mode === 'fishing') {
      princess.getRodTipWorld(rodTipVec);
      fishState.timer -= dt;
      if (fishState.phase === 'waiting' && fishState.timer <= 0) {
        fishState.phase = 'bite'; fishState.timer = 2.8;
        AUDIO.playCatchFirefly(); addCamShake(0.10);
        spawnShockwave(fishState.bobX, 0.05, fishState.bobZ, 0x8ec8db, 2.2);
      } else if (fishState.phase === 'bite' && fishState.timer <= 0) {
        fishState.phase = 'waiting'; fishState.timer = 1.5;
      }
      const bobY = fishState.phase === 'bite' ? -0.14 + Math.sin(time * 22) * 0.11 : 0.04 + Math.sin(time * 3.5) * 0.03;
      bobberGroup.position.set(fishState.bobX, bobY, fishState.bobZ);
      const arr = fishingLine.geometry.attributes.position.array;
      arr[0] = rodTipVec.x; arr[1] = rodTipVec.y; arr[2] = rodTipVec.z;
      arr[3] = fishState.bobX; arr[4] = bobY + 0.06; arr[5] = fishState.bobZ;
      fishingLine.geometry.attributes.position.needsUpdate = true;
    }

    if (state.mode === 'sitting_swing') {
      const ang = Math.sin(time * 2.5) * 0.35;
      world.swingInfo.pivot.rotation.x = ang;
      const seatLocal = new THREE.Vector3(0, -1.92 * Math.cos(ang), -1.92 * Math.sin(ang)).applyAxisAngle(new THREE.Vector3(0, 1, 0), world.swingInfo.rotY);
      state.px = world.swingInfo.x + seatLocal.x; state.py = world.swingInfo.y + 2.55 + seatLocal.y; state.pz = world.swingInfo.z + seatLocal.z;
      state.yaw = world.swingInfo.rotY;
      state.mood = Math.min(100, state.mood + dt * 6); state.energy = Math.min(100, state.energy + dt * 5);
    }

    // PLAYER MOVEMENT
    if (state.mode === 'play' || state.mode === 'building') {
      if (keys.has('KeyQ')) state.camYaw += dt * 1.6;
      const keyFwd = (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);
      const keyStr = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
      const fwd = Math.abs(joyVecY) > 0.08 ? joyVecY : keyFwd;
      const str = Math.abs(joyVecX) > 0.08 ? joyVecX : keyStr;

      if (Math.abs(fwd) > 0.01 || Math.abs(str) > 0.01) {
        if (state.portraitCam && fwd > 0) state.portraitCam = false;
        const len = Math.max(1, Math.hypot(fwd, str));
        const sprinting = keys.has('ShiftLeft') || keys.has('ShiftRight');
        const moveSpd = (sprinting ? 6.5 : 4.8) * getMoveSpeedMultiplier();

        const sinY = Math.sin(state.camYaw), cosY = Math.cos(state.camYaw);
        const vx = (-sinY * (fwd / len) + cosY * (str / len)) * moveSpd;
        const vz = (-cosY * (fwd / len) - sinY * (str / len)) * moveSpd;

        const prevX = state.px, prevZ = state.pz;
        if (!tryMovePlayer(state.px + vx * dt, state.pz + vz * dt)) {
          if (!tryMovePlayer(state.px + vx * dt, state.pz)) tryMovePlayer(state.px, state.pz + vz * dt);
        }
        state.speed = THREE.MathUtils.clamp(Math.hypot(state.px - prevX, state.pz - prevZ) / Math.max(dt, 0.001) / 4.8, 0, 1.35);

        const targetYaw = Math.atan2(vx, vz);
        let diff = targetYaw - state.yaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        state.turnRate = diff * 8.0;
        state.yaw += diff * Math.min(1, dt * 13.0);

        if (state.mode === 'building') {
          state.cursorX = state.px + Math.sin(state.yaw) * 2.4;
          state.cursorZ = state.pz + Math.cos(state.yaw) * 2.4;
        }
      } else { state.speed *= Math.pow(0.05, dt); state.turnRate *= Math.pow(0.05, dt); }
    } else { state.speed = 0; state.turnRate = 0; }

    princess.root.position.set(state.px, state.py, state.pz);
    princess.root.rotation.y = state.yaw;
    princess.update(dt, time, state.speed, state.turnRate, state.oil, isDaytime);

    // Castle Cutaway
    state.insideCastle = (state.px > -8.5 && state.px < 8.5 && state.pz < -35.4 && state.pz > -47.6);
    state.cutawayBlend += ((state.insideCastle ? 1.0 : 0.0) - state.cutawayBlend) * Math.min(1, dt * 7.5);
    world.castleCutawayMats.forEach((m) => { m.opacity = THREE.MathUtils.lerp(1.0, 0.08, state.cutawayBlend); m.depthWrite = state.cutawayBlend < 0.15; });

    // Companion Pets (Active Pet follows Princess; un-adopted/resting pets play in Pet Corral!)
    pets.forEach((p) => {
      if (state.activePetId === p.id) {
        const targetX = state.px - Math.sin(state.yaw) * 1.4;
        const targetZ = state.pz - Math.cos(state.yaw) * 1.4;
        const dx = targetX - p.x, dz = targetZ - p.z, dist = Math.hypot(dx, dz);
        if (dist > 0.2) {
          const spd = Math.min(dist * 4.6, 7.2) * dt;
          p.x += (dx / dist) * spd; p.z += (dz / dist) * spd;
          p.group.rotation.y = Math.atan2(dx, dz);
        }
        const hover = p.isFlying ? 0.55 + Math.sin(time * 4.5) * 0.12 : Math.abs(Math.sin(time * 10)) * (dist > 0.25 ? 0.09 : 0);
        p.group.position.set(p.x, world.getWalkHeight(p.x, p.z) + hover, p.z);
      } else {
        p.phase += dt * 0.65;
        p.x = p.homeX + Math.cos(p.phase) * 0.75; p.z = p.homeZ + Math.sin(p.phase * 0.8) * 0.75;
        p.group.rotation.y = Math.atan2(-Math.sin(p.phase), Math.cos(p.phase * 0.8));
        p.group.position.set(p.x, world.getWalkHeight(p.x, p.z) + (p.isFlying ? 0.35 : 0), p.z);
      }
      if (p.tail) p.tail.rotation.y = Math.sin(time * 8.5 + p.phase) * 0.35;
    });

    // Lanterns & Night Fireflies (Including Collectible Golden Firefly King!)
    for (const lan of world.lanterns) {
      if (lan.lit) {
        const strength = (0.35 + 0.65 * lan.oil) * (0.94 + 0.06 * Math.sin(time * 7.5 + lan.phase)) * (isDaytime ? 0.25 : 1.0);
        lan.glassMat.color.setHex(0xf0ce86); lan.glassMat.emissive.setHex(0xd98626); lan.glassMat.emissiveIntensity = 1.15 * strength;
        lan.glowSprite.material.opacity = 0.62 * strength; lan.poolMat.opacity = isDaytime ? 0.03 : 0.28 * strength; lan.unlitSprite.material.opacity = 0.0;
      } else {
        lan.glassMat.color.setHex(0x5c6a80); lan.glassMat.emissiveIntensity = 0.0;
        lan.glowSprite.material.opacity = 0.0; lan.poolMat.opacity = 0.0;
        lan.unlitSprite.material.opacity = isDaytime ? 0.1 : (0.28 + 0.15 * Math.sin(time * 2.8 + lan.phase));
      }
    }
    const litSorted = world.lanterns.filter((l) => l.lit).sort((a, b) => ((a.x - state.px) ** 2 + (a.z - state.pz) ** 2) - ((b.x - state.px) ** 2 + (b.z - state.pz) ** 2));
    for (let i = 0; i < world.pointLightPool.length; i++) {
      const pl = world.pointLightPool[i];
      if (i < litSorted.length && !isDaytime) { pl.position.copy(litSorted[i].lightPos); pl.intensity = 1.45 * (0.4 + 0.6 * litSorted[i].oil); }
      else pl.intensity = 0;
    }

    for (const ff of fireflyList) {
      if (ff.caughtCooldown > 0) { ff.caughtCooldown -= dt; ff.sprite.visible = false; continue; }
      ff.sprite.visible = isNight;
      if (!isNight) continue;
      const a = time * ff.speed + ff.phase;
      const fx = ff.anchorX + Math.cos(a) * ff.radius, fz = ff.anchorZ + Math.sin(a * 1.3) * ff.radius;
      const fy = world.getTerrainHeight(fx, fz) + ff.heightOff + Math.sin(time * 2.2 + ff.phase) * 0.2;
      ff.sprite.position.set(fx, fy, fz);
      ff.sprite.material.opacity = 0.45 + 0.35 * Math.sin(time * 4.5 + ff.phase);
      if (state.mode === 'play' && Math.hypot(fx - state.px, fz - state.pz) < 1.45) {
        ff.caughtCooldown = 18.0; state.oil = Math.min(1.0, state.oil + 0.15);
        AUDIO.playCatchFirefly();
        if (ff.isGoldKing && (!hasMuseum('king_firefly') || Math.random() < 0.35)) {
          addItem('king_firefly', 1);
          spawnFloatingText(fx, fy + 0.35, fz, '✨ 捕获珍稀【金辉流萤王】!', true);
        } else {
          spawnFloatingText(fx, fy + 0.3, fz, '✨ 流萤补油 +15%', false);
        }
      }
    }

    // Villager Projected Role Badges & Servant Chest Badge
    for (const v of villagers) {
      const dx = state.px - v.x, dz = state.pz - v.z, dist = Math.hypot(dx, dz);
      const targetRot = dist < 4.5 ? Math.atan2(dx, dz) : v.homeRot;
      let diff = targetRot - v.group.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      v.group.rotation.y += diff * Math.min(1, dt * 5.0);
      let hopY = 0;
      if (v.hopTimer > 0) { v.hopTimer -= dt; hopY = Math.abs(Math.sin(v.hopTimer * 12)) * 0.22; }
      v.group.position.y = v.y + hopY;

      if (state.mode === 'play' && dist < 19.0) {
        tmpProj.set(v.x, v.y + 1.65, v.z).project(camera);
        if (tmpProj.z < 1) {
          v.labelDom.style.display = 'flex';
          v.labelDom.style.left = `${(tmpProj.x * 0.5 + 0.5) * window.innerWidth}px`;
          v.labelDom.style.top = `${(-tmpProj.y * 0.5 + 0.5) * window.innerHeight}px`;
        } else v.labelDom.style.display = 'none';
      } else v.labelDom.style.display = 'none';
    }

    const sChest = world.museumDisplayState.servantChest;
    const boxCnt = countServantBoxTotal();
    if (sChest && boxCnt > 0 && state.mode === 'play' && Math.hypot(sChest.x - state.px, sChest.z - state.pz) < 18.0) {
      tmpProj.set(sChest.x, sChest.y + 1.2, sChest.z).project(camera);
      if (tmpProj.z < 1) {
        chestTagDom.style.display = 'flex';
        chestTagDom.innerHTML = `<span>📦 佣人储物箱 (${boxCnt}件待领)</span>`;
        chestTagDom.style.left = `${(tmpProj.x * 0.5 + 0.5) * window.innerWidth}px`;
        chestTagDom.style.top = `${(-tmpProj.y * 0.5 + 0.5) * window.innerHeight}px`;
      } else chestTagDom.style.display = 'none';
    } else chestTagDom.style.display = 'none';

    // NEAREST INTERACTABLE SCAN
    state.nearTarget = null;
    if (state.mode === 'play') {
      let best = 2.75;
      const check = (dist, type, obj, label) => { if (dist < best) { best = dist; state.nearTarget = { type, obj, dist, label }; } };

      for (const td of Object.values(world.territories)) {
        if (!td.unlocked) check(Math.hypot(td.sign.x - state.px, td.sign.z - state.pz), 'territory_sign', td, `[E] 🔨 扩建【${td.icon}${td.name}】(${formatCostBadges(td.cost)})`);
      }
      for (const fs of Object.values(world.facilitySites)) {
        if (!fs.built) check(Math.hypot(fs.sign.x - state.px, fs.sign.z - state.pz), 'facility_sign', fs, `[E] 🔨 营造【${fs.icon}${fs.name}】`);
      }
      if (sChest && boxCnt > 0) check(Math.hypot(sChest.x - state.px, sChest.z - state.pz), 'servant_chest', sChest, `[E] 📦 领取佣人收集物资 (共${boxCnt}件)`);
      check(Math.hypot(-6.8 - state.px, -14.5 - state.pz), 'museum_building', null, '[E] 🏛️ 参观皇家博物收藏馆与水族箱');

      world.ranchAnimals.forEach((ra) => {
        if (ra.active && ra.ready) check(Math.hypot(ra.x - state.px, ra.z - state.pz), 'ranch_animal', ra, `[E] ${ra.kind === 'cow' ? '🥛 挤取新鲜牛奶' : '🥚 拾取农家土鸡蛋'} (${ra.name})`);
      });
      if (isDaytime) {
        world.dayButterflies.forEach((bf) => {
          if (bf.caughtCooldown <= 0) check(Math.hypot(bf.x - state.px, bf.z - state.pz), 'butterfly', bf, '[E] 🦋 轻网捕捉【翠羽凤尾蝶】(馆藏)');
        });
        world.dayTruffles.forEach((tr) => {
          if (tr.ready) check(Math.hypot(tr.x - state.px, tr.z - state.pz), 'truffle', tr, '[E] 🍄 采摘【松露黄金菇】(白天珍菌)');
        });
      } else {
        world.nightMoonflowers.forEach((mf) => {
          if (mf.active && mf.ready) check(Math.hypot(mf.x - state.px, mf.z - state.pz), 'moonflower', mf, '[E] 🌙 采摘夜晚奇花【月华夜昙花】');
        });
      }
      world.nautilusNodes.forEach((nn) => {
        if (nn.ready) check(Math.hypot(nn.x - state.px, nn.z - state.pz), 'nautilus', nn, '[E] 🐚 拾取海岸【七彩鹦鹉螺】');
      });

      if (worldEvent.chest && !worldEvent.chest.opened) check(Math.hypot(worldEvent.chest.x - state.px, worldEvent.chest.z - state.pz), 'chest', worldEvent.chest, '[E] 🏴‍☠️ 开启漂流航海宝箱');
      if (worldEvent.meteor) check(Math.hypot(worldEvent.meteor.x - state.px, worldEvent.meteor.z - state.pz), 'meteor', worldEvent.meteor, '[E] 🌠 开采天外陨铁星核');

      check(Math.hypot(world.castleStations.stove.x - state.px, world.castleStations.stove.z - state.pz), 'stove', null, '[E] 🍳 进入皇家厨房切配下厨');
      check(Math.hypot(world.castleStations.loom.x - state.px, world.castleStations.loom.z - state.pz), 'loom', null, '[E] 👗 使用皇家纺车裁制礼服');
      check(Math.hypot(world.castleStations.bed.x - state.px, world.castleStations.bed.z - state.pz), 'bed', null, '[E] 🛏️ 安睡至清晨并结算全岛津贴');
      check(Math.hypot(world.castleStations.wardrobe.x - state.px, world.castleStations.wardrobe.z - state.pz), 'wardrobe', null, '[E] 👗 打开皇家衣橱');

      if (world.facilitySites.swing.built) check(Math.hypot(world.swingInfo.x - state.px, world.swingInfo.z - state.pz), 'swing', null, '[E] 🌸 坐上秋千小憩恢复精力');
      if (world.facilitySites.fountain.built) check(Math.hypot(world.fountainInfo.x - state.px, world.fountainInfo.z - state.pz), 'fountain', null, '[E] ⛲ 投币许愿 (💰15)');

      for (const pl of world.farmPlots) {
        if (!pl.active) continue;
        const d = Math.hypot(pl.x - state.px, pl.z - state.pz);
        if (d < 1.9) {
          const zName = pl.zoneKind === 'berry' ? '果莓田' : pl.zoneKind === 'tea_silk' ? '茶桑田' : '黑土菜畦';
          const lbl = pl.stage === 0 ? `[E] 🌱 在${zName}播种` : pl.stage === 3 ? `[E] ✨ 收获成熟「${ITEMS[pl.cropType].name}」` : !pl.watered ? '[E] 💧 提壶浇水' : `[E] 🌿 「${ITEMS[pl.cropType].name}」生长中`;
          check(d, 'plot', pl, lbl);
        }
      }
      for (const wn of world.woodNodes) if (wn.active && wn.hp > 0) check(Math.hypot(wn.x - state.px, wn.z - state.pz), 'wood', wn, '[E] 🪓 砍伐【晴风暖木】');
      for (const sn of world.stoneNodes) if (sn.active && sn.hp > 0) check(Math.hypot(sn.x - state.px, sn.z - state.pz), 'stone', sn, '[E] ⛏️ 开采【山谷青石】');
      for (const on of world.oreNodes) if (on.active && on.hp > 0) check(Math.hypot(on.x - state.px, on.z - state.pz), 'ore', on, '[E] 💎 开采【紫罗兰星晶】');
      for (const at of world.appleTrees) if (at.hasApples) check(Math.hypot(at.x - state.px, at.z - state.pz), 'apple_tree', at, '[E] 🍎 摇落【西谷蜜苹果】');
      for (const fs of world.fishingSpots) check(Math.hypot(fs.standX - state.px, fs.standZ - state.pz), 'fish_spot', fs, `[E] 🎣 在【${fs.name}】垂钓`);
      for (const lan of world.lanterns) if (!lan.lit || lan.oil < 0.75) check(Math.hypot(lan.x - state.px, lan.z - state.pz), 'lantern', lan, `[E] 🏮 点亮【${lan.name}】`);
      for (const v of villagers) {
        const hasWant = v.order && (state.bag[v.order.itemId] || 0) > 0;
        const lbl = hasWant ? `[E] 💖 向${v.name}交付求购「${ITEMS[v.order.itemId].name}」` : `[E] 💬 找【${v.title}·${v.name}】`;
        check(Math.hypot(v.x - state.px, v.z - state.pz), 'npc', v, lbl);
      }
    }

    if (state.mode === 'fishing') {
      elPrompt.textContent = fishState.phase === 'bite' ? '❗ 鱼儿咬钩！按 [E / 空格 / 点击] 提竿！' : `🎣 垂钓中……(${fishState.spot.desc})`;
      elPrompt.classList.remove('hidden');
    } else if (state.mode === 'sitting_swing') {
      elPrompt.textContent = '🌸 秋千休憩恢复心情与精力中 · 按 [空格 / E] 起身';
      elPrompt.classList.remove('hidden');
    } else if (state.nearTarget && state.mode === 'play') {
      elPrompt.textContent = state.nearTarget.label;
      elPrompt.classList.remove('hidden');
    } else elPrompt.classList.add('hidden');

    // Petals & Bursts
    for (const p of petals) {
      p.mesh.position.y -= p.vy * dt; p.mesh.position.x += Math.sin(time * 1.3 + p.phase) * 0.22 * dt;
      p.mesh.rotation.x += dt * 1.3; p.mesh.rotation.y += dt * 1.6;
      if (p.mesh.position.y < p.anchor.y - 2.2) p.mesh.position.set(p.anchor.x + (Math.random() - 0.5) * 6, p.anchor.y + 2.4 + Math.random() * 1.4, p.anchor.z + (Math.random() - 0.5) * 6);
    }
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i]; b.age += dt;
      if (b.age >= b.life) { scene.remove(b.sprite); b.sprite.material.dispose(); bursts.splice(i, 1); continue; }
      b.sprite.position.x += b.vx * dt; b.sprite.position.y += b.vy * dt; b.sprite.position.z += b.vz * dt;
      b.vy -= 2.0 * dt; b.sprite.material.opacity = (1 - b.age / b.life) * 0.62;
    }

    // CINEMATIC CAMERA
    const sinCam = Math.sin(state.camYaw), cosCam = Math.cos(state.camYaw);
    const shakeX = state.camShake > 0 ? (Math.random() - 0.5) * state.camShake : 0;
    const shakeY = state.camShake > 0 ? (Math.random() - 0.5) * state.camShake : 0;
    const smooth = 1 - Math.pow(0.0012, dt);

    if (state.mode === 'title') {
      const sway = Math.sin(time * 0.32) * 0.4;
      camera.position.set(state.px + 1.0 + sway, state.py + 3.4, state.pz + 8.6);
      camera.lookAt(state.px + 0.9, state.py + 1.85, state.pz - 12.0);
    } else if (state.mode === 'cooking_dock' || state.mode === 'cooking_3d') {
      camera.position.x += (-4.6 - camera.position.x) * smooth + shakeX;
      camera.position.y += (6.75 - camera.position.y) * smooth + shakeY;
      camera.position.z += (-37.8 - camera.position.z) * smooth;
      camera.lookAt(-4.8, 5.15, -42.0);
    } else if (state.mode === 'tailor_dock' || state.mode === 'tailoring_3d') {
      camera.position.x += ((state.px + 0.4) - camera.position.x) * smooth;
      camera.position.y += ((state.py + 1.95) - camera.position.y) * smooth;
      camera.position.z += ((state.pz + 4.1) - camera.position.z) * smooth;
      camera.lookAt(state.px, state.py + 0.95, state.pz - 0.3);
    } else if (state.portraitCam) {
      camera.position.x += (state.px + sinCam * 3.2 - camera.position.x) * smooth;
      camera.position.y += (state.py + 1.38 - camera.position.y) * smooth;
      camera.position.z += (state.pz + cosCam * 3.2 - camera.position.z) * smooth;
      camera.lookAt(state.px, state.py + 1.08, state.pz);
    } else {
      const effPitch = state.insideCastle ? Math.max(state.camPitch, 0.48) : state.camPitch;
      const effDist = state.insideCastle ? Math.min(state.camDist, 8.2) : state.camDist;
      const horizDist = Math.cos(effPitch) * effDist, vertDist = Math.sin(effPitch) * effDist;
      const desiredCamX = state.px + sinCam * horizDist;
      const desiredCamZ = state.pz + cosCam * horizDist;
      const desiredCamY = Math.max(world.getTerrainHeight(desiredCamX, desiredCamZ) + 1.35, state.py + 1.25 + vertDist);

      camera.position.x += (desiredCamX - camera.position.x) * smooth + shakeX;
      camera.position.y += (desiredCamY - camera.position.y) * smooth + shakeY;
      camera.position.z += (desiredCamZ - camera.position.z) * smooth;
      camera.lookAt(state.px - sinCam * 1.1 + cosCam * 0.35, state.py + (state.insideCastle ? 1.15 : 1.5), state.pz - cosCam * (state.insideCastle ? 0.8 : 3.6));
    }

    for (const cg of world.canopyGroups) {
      const op = THREE.MathUtils.smoothstep(camera.position.distanceTo(cg.center), cg.radius * 0.65, cg.radius * 1.35);
      cg.mat.opacity = THREE.MathUtils.lerp(0.18, 1.0, op);
    }

    updateHud();
  }

  window.__GAME_STATE__ = state;
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  camera.position.set(state.px + 1.1, state.py + 4.2, state.pz + 7.5);
  updateLitCount();
  updateHud();

  let lastTime = performance.now();
  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastTime) * 0.001);
    lastTime = now;
    tick(dt, now * 0.001);
    renderer.render(scene, camera);
  }
  requestAnimationFrame(animate);
})();
