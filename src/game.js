// Lantern Isle · Winter letters. Runtime and legacy island systems.
(function () {
  const PAL = window.ISLE_PALETTE;
  const MODELS = window.ISLE_MODELS;
  const AUDIO = window.COZY_AUDIO;
  
  let life;
  

  const canvas = document.getElementById('game-canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1,1.5));
  renderer.setSize(window.innerWidth, window.innerHeight);
  if ('outputColorSpace' in renderer && THREE.SRGBColorSpace) {
    renderer.outputColorSpace = THREE.SRGBColorSpace;
  } else if (THREE.sRGBEncoding) {
    renderer.outputEncoding = THREE.sRGBEncoding;
  }
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18; // Vibrant & bright without clipping highlights into glaring white!
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x7aa6c9, 0.0038);

  const camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.25, 460);

  // BALANCED VIBRANT LIGHTING (Rich color separation, zero white blowout)
  const ambientLight = new THREE.AmbientLight(0xc2b6d9, 0.40);
  scene.add(ambientLight);
  const hemiLight = new THREE.HemisphereLight(0xa6ccf2, 0x466e4e, 0.96);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xffe0ad, 1.38);
  sunLight.position.set(28, 26, -34);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 165;
  const sd = 45;
  sunLight.shadow.camera.left = -sd;
  sunLight.shadow.camera.right = sd;
  sunLight.shadow.camera.top = sd;
  sunLight.shadow.camera.bottom = -sd;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);
  scene.add(sunLight.target);

  const fillLight = new THREE.DirectionalLight(0x9ea8d4, 0.26);
  fillLight.position.set(-24, 15, 30);
  scene.add(fillLight);

  // BUILD WORLD, PRINCESS, VILLAGERS, WORKING SERVANTS & PETS
  const world = window.ISLE_WORLD.buildWorld(scene);
  const princess = window.ISLE_PRINCESS.createPrincess(scene);
  const villagers = window.ISLE_PRINCESS.createVillagers(scene, world);
  const servants = window.ISLE_PRINCESS.createServants(scene, world);
  const pets = window.ISLE_PRINCESS.createPets(scene);

  const fishState = { spot: null, phase: 'none', timer: 0, bobX: 0, bobZ: 0 };

  // =========================================================================
  // COMPREHENSIVE ITEM DATABASE (Clear Categories, Sources, Soil Zones & Uses!)
  // =========================================================================
  const SOIL_NAMES = {
    dryland: '🌱 旱地菜畦（家园菜园）',
    paddy:   '💧 清泉水田（森语农庄）',
    garden:  '🌸 香草花圃（森语农庄）'
  };

  const ITEMS = {
    // Building & Foraging Materials
    wood:         { name: '暖木',       icon: '🪵', cat: 'mat',  sell: 6,  color: 0xb87b4b, source: '岛上木桩砍伐 / 矿木佣人采集', useText: '扩建新区域桥梁、建造家园菜畦与设施' },
    crystal:      { name: '紫晶矿',     icon: '💎', cat: 'mat',  sell: 20, color: 0xb56cff, source: '紫晶矿脉开采 / 矿木佣人采集', useText: '扩建古港与灯塔、升级精工钓竿、织造礼服' },
    pearl:        { name: '海珍珠',     icon: '🦪', cat: 'mat',  sell: 28, color: 0x8ce8ff, source: '海岸珠贝拾取（浅滩/古港/灯塔礁）', useText: '扩建观星灯塔、织造沧海渔歌裙与领主礼服' },
    night_shroom: { name: '夜光灵菇',   icon: '🌙', cat: 'crop', sell: 26, hunger: 15, mood: 18, energy: 22, color: 0x52e8f5, source: '🌙 夜晚19:00后在树林草地发光出没', useText: '慢炖《清心莲藕鲜菌汤》、夜间高价特产' },

    // Seeds (Mapped to Specific Planting Zones!)
    seed_wheat:   { name: '金穗麦种',   icon: '🌾', cat: 'seed', buy: 3, sell: 1, crop: 'wheat',   soil: 'dryland', shop: 'captain',    useText: '种于【旱地菜畦】，成熟收获金穗小麦' },
    seed_tomato:  { name: '阳光番茄种', icon: '🍅', cat: 'seed', buy: 4, sell: 2, crop: 'tomato',  soil: 'dryland', shop: 'captain',    useText: '种于【旱地菜畦】，成熟收获多汁番茄' },
    seed_pumpkin: { name: '蜜糖南瓜种', icon: '🎃', cat: 'seed', buy: 5, sell: 2, crop: 'pumpkin', soil: 'dryland', shop: 'captain',    useText: '种于【旱地菜畦】，成熟收获蜜糖南瓜' },
    seed_berry:   { name: '晨露甜莓种', icon: '🍓', cat: 'seed', buy: 4, sell: 2, crop: 'berry',   soil: 'dryland', shop: 'captain',    useText: '种于【旱地菜畦】，成熟收获晨露甜莓' },

    seed_rice:    { name: '玉露香米秧', icon: '🍚', cat: 'seed', buy: 6, sell: 3, crop: 'rice',    soil: 'paddy',   shop: 'agronomist', reqRegion: 'region_grove', useText: '插秧于【清泉水田】，收获主食玉露香米' },
    seed_lotus:   { name: '清心莲藕种', icon: '🪷', cat: 'seed', buy: 7, sell: 3, crop: 'lotus',   soil: 'paddy',   shop: 'agronomist', reqRegion: 'region_grove', useText: '栽种于【清泉水田】，收获煲汤佳品莲藕' },

    seed_cotton:  { name: '云绒棉种',   icon: '☁️', cat: 'seed', buy: 5, sell: 2, crop: 'cotton',  soil: 'garden',  shop: 'agronomist', reqRegion: 'region_grove', useText: '栽种于【香草花圃】，收获织衣原料云绒棉' },
    seed_herb:    { name: '迷迭香草种', icon: '🌿', cat: 'seed', buy: 5, sell: 2, crop: 'herb',    soil: 'garden',  shop: 'agronomist', reqRegion: 'region_grove', useText: '栽种于【香草花圃】，西式煎鱼与滑蛋香料' },
    seed_tulip:   { name: '星夜郁金香种',icon:'🌷', cat: 'seed', buy: 8, sell: 4, crop: 'tulip',   soil: 'garden',  shop: 'agronomist', reqRegion: 'region_grove', useText: '栽种于【香草花圃】，高价值名花与赠礼' },

    // Harvested Crops, Ranch Goods & Kitchen Prepped Ingredients
    wheat:   { name: '金穗小麦',   icon: '🌾', cat: 'crop', sell: 9,  color: 0xebb840, source: '旱地菜畦种植', useText: '① 厨房磨制《麦香面粉》做派与松饼 ② 投喂鸡舍/奶牛棚立即加产蛋奶' },
    tomato:  { name: '阳光番茄',   icon: '🍅', cat: 'crop', sell: 12, hunger: 14, mood: 8,  energy: 10, color: 0xe6453e, source: '旱地菜畦种植', useText: '烹饪《番茄滑蛋热炒》《鲜鱼番茄浓汤》' },
    pumpkin: { name: '蜜糖南瓜',   icon: '🎃', cat: 'crop', sell: 15, hunger: 18, mood: 10, energy: 12, color: 0xf0862b, source: '旱地菜畦种植', useText: '烹饪《奶油南瓜浓汤》《星灯皇家海鲜派》' },
    berry:   { name: '晨露甜莓',   icon: '🍓', cat: 'crop', sell: 11, hunger: 15, mood: 12, energy: 12, color: 0xeb3f62, source: '旱地菜畦种植', useText: '烘焙《奶香甜莓松饼》、织造服饰或直接食用' },
    rice:    { name: '玉露香米',   icon: '🍚', cat: 'crop', sell: 16, color: 0xebd988, source: '森语农庄·清泉水田种植', useText: '烹饪《海鲜芝士焗饭》等主食料理' },
    lotus:   { name: '清心莲藕',   icon: '🪷', cat: 'crop', sell: 18, hunger: 16, mood: 12, energy: 15, color: 0xe39cb4, source: '森语农庄·清泉水田种植', useText: '慢炖《清心莲藕鲜菌汤》' },
    cotton:  { name: '云绒棉花',   icon: '☁️', cat: 'mat',  sell: 14, color: 0xe8dfd1, source: '香草花圃种植 / 港务商行少量有售', useText: '在庄园织布纺车织造各类职业与领主礼服' },
    herb:    { name: '迷迭香草',   icon: '🌿', cat: 'crop', sell: 14, color: 0x55ab68, source: '香草花圃种植 / 港务商行可购', useText: '烹饪《月光虾仁滑蛋》《迷迭香煎鲷鱼排》增香调味' },
    tulip:   { name: '星夜郁金香', icon: '🌷', cat: 'crop', sell: 25, mood: 25, color: 0xeb68a8, source: '森语农庄·香草花圃种植', useText: '高价花艺订单交付与市集出售' },
    apple:   { name: '红富士苹果', icon: '🍎', cat: 'crop', sell: 10, hunger: 16, mood: 10, energy: 14, color: 0xe03e3e, source: '果树摇果采摘', useText: '烘焙《蜜糖苹果酥派》或直接食用回复体力' },
    egg:     { name: '新鲜鸡蛋',   icon: '🥚', cat: 'crop', sell: 12, hunger: 12, energy: 10, color: 0xebd4b2, source: '家园咕咕鸡舍每日产出（喂小麦加快产出）', useText: '烹饪《番茄滑蛋》《虾仁滑蛋》及所有烘焙糕点必备！' },
    milk:    { name: '鲜牛奶',     icon: '🥛', cat: 'crop', sell: 15, buy: 32, hunger: 16, mood: 10, energy: 16, color: 0xebe4d8, source: '森语牧场奶牛棚每日产出 / 港务商行可购', useText: '熬《奶油南瓜浓汤》、烘焙松饼焗饭、打制《香浓黄油》' },
    flour:   { name: '麦香面粉',   icon: '🥣', cat: 'crop', sell: 14, color: 0xd9be96, source: '庄园厨房【切配台】由金穗小麦磨制（做菜自动磨）', useText: '石窑烘焙酥派、奶香松饼的核心面点原料' },
    butter:  { name: '香浓黄油',   icon: '🧈', cat: 'crop', sell: 20, color: 0xf0c954, source: '庄园厨房【切配台】由鲜牛奶打制（做菜自动打）', useText: '铁锅香煎鱼排与西式烘焙增香油脂' },

    // 8 Fish & Aquatic Species (Clear Spot, Day/Night Time, Rod Req, Aquarium Collectible & Culinary Uses!)
    fish_bream:  {
      name: '樱花鲷', icon: '🐟', cat: 'fish', sell: 20, aquariumBonus: 45, dailyDiv: 6,
      spotName: '晨曦浅湾', timeTag: '🌞🌙 全天出没', reqRod: false, color: 0xf0869e,
      useText: '① 铁锅煎制《香煎黄油樱鲷排》 ② 捐献【皇家水族馆】收藏 ③ 喂宠提升亲密'
    },
    fish_bass:   {
      name: '青斑海鲈', icon: '🐠', cat: 'fish', sell: 18, aquariumBonus: 45, dailyDiv: 6,
      spotName: '晨曦浅湾', timeTag: '☀️ 白昼活跃 (06:00-18:00)', reqRod: false, color: 0x4eb895,
      useText: '① 铜釜慢炖《鲜鱼番茄浓汤》 ② 捐献【皇家水族馆】收藏 ③ 村民订单常客'
    },
    fish_crab:   {
      name: '红钳溪蟹', icon: '🦀', cat: 'fish', sell: 22, aquariumBonus: 50, dailyDiv: 7,
      spotName: '晨曦浅湾 / 森语荷塘', timeTag: '🌞🌙 全天出没', reqRod: false, color: 0xe6583b,
      useText: '① 石窑烘烤《芝士海鲜焗饭》 ② 捐献【皇家水族馆】甲壳展区'
    },
    fish_koi:    {
      name: '赤金锦鲤', icon: '🐡', cat: 'fish', sell: 42, aquariumBonus: 85, dailyDiv: 14,
      spotName: '森语清泉荷塘', timeTag: '☀️ 白昼专属 (06:00-18:00)', reqRod: false, color: 0xf2b93d,
      useText: '① 【皇家水族馆】高人气观赏名鱼（高额每日分红） ② 商行高价收购'
    },
    fish_shrimp: {
      name: '月光晶虾', icon: '🦐', cat: 'fish', sell: 36, aquariumBonus: 75, dailyDiv: 11,
      spotName: '森语清泉荷塘', timeTag: '🌙 夜晚专属 (18:00-06:00)', reqRod: false, color: 0x73c8f0,
      useText: '① 铁锅快炒《月光虾仁滑蛋》 ② 捐献【皇家水族馆】夜光水产展缸'
    },
    fish_salmon: {
      name: '星银皇鲑', icon: '🌟', cat: 'fish', sell: 58, aquariumBonus: 110, dailyDiv: 18,
      spotName: '古港深海礁石', timeTag: '🌙 夜晚活跃 (18:00-06:00)', reqRod: true, color: 0x78c8eb,
      useText: '① 石窑名菜《星灯皇家海鲜派》主材 ② 【皇家水族馆】深海珍稀藏品'
    },
    fish_jelly:  {
      name: '琉璃海月水母', icon: '🪼', cat: 'fish', sell: 54, aquariumBonus: 105, dailyDiv: 17,
      spotName: '古港深海礁石', timeTag: '🌙 夜晚专属 (18:00-06:00)', reqRod: true, color: 0xa488f5,
      useText: '① 【皇家水族馆】梦幻夜光展缸藏品 ② 在背包中可提炼 2 瓶提灯火油'
    },
    fish_dragon: {
      name: '黄金龙王鲷', icon: '👑', cat: 'fish', sell: 110, aquariumBonus: 220, dailyDiv: 32,
      spotName: '古港深海礁石', timeTag: '🌞🌙 深海传说稀有', reqRod: true, color: 0xf5c442,
      useText: '【皇家水族馆】传说镇馆之宝！捐献后永久大幅提高全馆每日门票分红！'
    },

    // 10 Authentic Cooked Dishes (Real Culinary Logic + Tavern Night Market Value + Clear Buffs)
    dish_tomato_egg:    { name: '番茄滑蛋热炒', icon: '🍳', cat: 'dish', station: 'fry',  sell: 38, hunger: 42, mood: 24, energy: 34, buff: 'speed',   buffName: '⚡轻盈步履(移速+20%)', useText: '自享获移速加成 / 夜晚酒馆夜市售 💰57' },
    dish_fish_steak:    { name: '香煎黄油樱鲷排',icon:'🍱', cat: 'dish', station: 'fry',  sell: 52, hunger: 50, mood: 30, energy: 38, buff: 'angler',  buffName: '🎣专注垂钓(咬钩+35%)', useText: '自享加速钓鱼咬钩 / 夜晚酒馆夜市售 💰78' },
    dish_moon_shrimp:   { name: '月光虾仁滑蛋', icon: '🍤', cat: 'dish', station: 'fry',  sell: 76, hunger: 56, mood: 38, energy: 45, buff: 'night',   buffName: '🌙夜行达人(夜钓采集暴击)', useText: '自享强化夜间收益 / 夜晚酒馆夜市售 💰114' },

    dish_fish_soup:     { name: '鲜鱼番茄浓汤', icon: '🍲', cat: 'dish', station: 'soup', sell: 44, hunger: 48, mood: 26, energy: 40, buff: 'angler',  buffName: '🎣渔获吉星(稀有鱼UP)', useText: '自享提升垂钓运势 / 夜晚酒馆夜市售 💰66' },
    dish_pumpkin_soup:  { name: '奶油南瓜浓汤', icon: '🥣', cat: 'dish', station: 'soup', sell: 48, hunger: 54, mood: 30, energy: 42, buff: 'harvest', buffName: '🌾丰收祝福(农牧双倍+35%)', useText: '自享提高农牧暴击 / 夜晚酒馆夜市售 💰72' },
    dish_lotus_soup:    { name: '清心莲藕鲜菌汤',icon:'🍵', cat: 'dish', station: 'soup', sell: 84, hunger: 65, mood: 55, energy: 75, buff: 'harvest', buffName: '✨神清气爽(全采集暴击)', useText: '大幅恢复体力心情 / 夜晚酒馆夜市售 💰126' },

    dish_apple_pie:     { name: '蜜糖苹果酥派', icon: '🥧', cat: 'dish', station: 'bake', sell: 50, hunger: 52, mood: 34, energy: 40, buff: 'miner',   buffName: '⛏️巧手匠心(伐木采矿暴击)', useText: '自享强化砍树挖矿 / 夜晚酒馆夜市售 💰75' },
    dish_berry_pancake: { name: '奶香甜莓松饼', icon: '🥞', cat: 'dish', station: 'bake', sell: 64, hunger: 58, mood: 45, energy: 46, buff: 'trade',   buffName: '💖甜蜜人气(售卖收益+20%)', useText: '自享提高贸易售价 / 夜晚酒馆夜市售 💰96' },
    dish_crab_gratin:   { name: '芝士海鲜焗饭', icon: '🍛', cat: 'dish', station: 'bake', sell: 82, hunger: 72, mood: 44, energy: 55, buff: 'harvest', buffName: '🍀海陆双丰(全产出暴击)', useText: '饱腹感极强名菜 / 夜晚酒馆夜市售 💰123' },
    dish_royal_pie:     { name: '星灯皇家海鲜派',icon:'👑', cat: 'dish', station: 'bake', sell: 128,hunger: 95, mood: 65, energy: 85, buff: 'royal',   buffName: '👑星灯领主(全属性巅峰)', useText: '庄园镇店国宴名菜 / 夜晚酒馆夜市售 💰192' },

    // Web 9.0 Kitchen Lv.2 & Lv.3 Gourmet Dishes
    dish_pudding:       { name: '焦糖苹果布丁',  icon:'🍮', cat: 'dish', station: 'bake', sell: 72, hunger: 48, mood: 54, energy: 46, buff: 'trade',   buffName: '🍮焦糖甜香(售卖+20%)', useText: '厨房Lv.2解锁甜品，丝滑焦糖裹着蜜苹果香 / 上架外卖柜极受欢迎' },
    dish_pancake_tower: { name: '枫糖厚松饼塔',  icon:'🥞', cat: 'dish', station: 'bake', sell: 94, hunger: 64, mood: 62, energy: 58, buff: 'speed',   buffName: '🍁轻盈甜风(移速+20%)', useText: '厨房Lv.2解锁三层松饼塔，浇满琥珀森枫糖浆 / ZZJ 与美食家最爱' },
    dish_pasta:         { name: '灵菇奶油意面',  icon:'🍝', cat: 'dish', station: 'fry',  sell: 98, hunger: 68, mood: 52, energy: 64, buff: 'night',   buffName: '🌙星夜灵感(夜间暴击)', useText: '厨房Lv.2解锁，夜光灵菇配鲜奶白酱与迷迭香拌炒' },
    dish_millefeuille:  { name: '莓果千层酥',    icon:'🍰', cat: 'dish', station: 'bake', sell: 138,hunger: 74, mood: 78, energy: 68, buff: 'trade',   buffName: '🍓午茶皇冠(全收益大增)', useText: '厨房Lv.3皇家御膳甜点，层层酥皮夹着鲜奶油与晨露甜莓' },
    dish_seafood_pot:   { name: '法式奶油海鲜锅',icon:'🥘', cat: 'dish', station: 'soup', sell: 152,hunger: 88, mood: 66, energy: 82, buff: 'angler',  buffName: '🦞深海礼赞(稀有鱼UP)', useText: '厨房Lv.3御膳暖锅，樱鲷、溪蟹与晶虾在奶香番茄高汤里翻滚' },
    dish_wine_fish:     { name: '星光秘汁烤皇鲑',icon:'🍽️', cat: 'dish', station: 'fry',  sell: 168,hunger: 92, mood: 74, energy: 88, buff: 'royal',   buffName: '✨星厨荣耀(全属性提升)', useText: '厨房Lv.3镇殿名菜，星银皇鲑佐雪松脂与迷迭香嫩煎' },

    // Web 9.0 Hidden Signature Dishes (Unlocked via Chef's Lab Creative Cooking!)
    dish_souffle:       { name: '星海焦糖舒芙蕾',icon:'☁️', cat: 'dish', station: 'bake', sell: 165,hunger: 72, mood: 92, energy: 75, buff: 'royal',   buffName: '☁️云端幸福(全属性巅峰)', useText: '【私房隐藏菜】创意试菜研发成功！入口即化的云朵舒芙蕾' },
    dish_brandy_crab:   { name: '鎏金奶香焗海蟹',icon:'🦀', cat: 'dish', station: 'bake', sell: 158,hunger: 86, mood: 72, energy: 78, buff: 'trade',   buffName: '🦀金港名馔(高额溢价)', useText: '【私房隐藏菜】创意试菜研发成功！蟹膏奶香浓郁扑鼻' },
    dish_cheese_tart:   { name: '双莓蜂蜜奶酪塔',icon:'🥧', cat: 'dish', station: 'bake', sell: 146,hunger: 68, mood: 85, energy: 70, buff: 'harvest', buffName: '🍯甜蜜丰收(农牧暴击)', useText: '【私房隐藏菜】创意试菜研发成功！枫糖与甜莓交织的酥塔' },
    dish_truffle_soup:  { name: '冬夜冰晶灵菇汤',icon:'🍵', cat: 'dish', station: 'soup', sell: 185,hunger: 85, mood: 90, energy: 95, buff: 'royal',   buffName: '❄️冰晶暖髓(御寒+巅峰)', useText: '【私房隐藏菜】暴雪冰晶花与夜光灵菇慢炖的传世珍汤' },
    dish_mystery:       { name: '扬扬の神秘黑暗料理',icon:'🧪', cat: 'dish', station: 'fry', sell: 12, hunger: 18, mood: 8, energy: 12, buff: 'speed', buffName: '💫迷之勇气温饱', useText: '创意试菜的奇妙副产物……听说拿去喂给 ZZJ 会有意想不到的反应！' }
  };

  const STATION_META = {
    all:  { icon: '🍽️', name: '全部菜系' },
    fry:  { icon: '🍳', name: '铁锅煎炒灶', desc: '猛火热油快炒与香煎鱼排' },
    soup: { icon: '🍲', name: '铜釜慢炖煲', desc: '文火慢熬浓汤与滋补鲜汤' },
    bake: { icon: '🔥', name: '红砖石窑炉', desc: '果木高温烘烤酥派、松饼与焗饭' },
    prep: { icon: '🔪', name: '案板切配加工', desc: '小麦磨制面粉、鲜奶打制香浓黄油' }
  };

  // Authentic Cooking Recipes (Supports Auto-Prep: e.g. raw `wheat` auto-mills to `flour`, raw `milk` auto-churns to `butter`!)
  const COOK_RECIPES = [
    { id: 'dish_tomato_egg',    station: 'fry',  req: { tomato: 1, egg: 1 },                         logicDesc: '新鲜鸡蛋打散滑炒多汁阳光番茄', tossModels: ['tomato', 'egg'] },
    { id: 'dish_fish_steak',    station: 'fry',  req: { fish_bream: 1 }, autoButter: 1,              logicDesc: '平底铁锅融化黄油，慢煎樱花鲷鱼排', tossModels: ['butter', 'fish_bream'] },
    { id: 'dish_moon_shrimp',   station: 'fry',  req: { fish_shrimp: 1, egg: 1, herb: 1 },           logicDesc: '夜钓晶虾仁配迷迭香与嫩滑蛋液快炒', tossModels: ['fish_shrimp', 'egg', 'herb'] },

    { id: 'dish_fish_soup',     station: 'soup', req: { fish_bass: 1, tomato: 1 },                   logicDesc: '青斑海鲈煎香后入铜釜配番茄熬出奶白浓汤', tossModels: ['fish_bass', 'tomato'] },
    { id: 'dish_pumpkin_soup',  station: 'soup', req: { pumpkin: 1, milk: 1 },                       logicDesc: '蒸熟蜜南瓜捣泥，兑入牧场鲜牛奶慢火熬煮', tossModels: ['pumpkin', 'milk'] },
    { id: 'dish_lotus_soup',    station: 'soup', req: { lotus: 1, night_shroom: 1 },                 logicDesc: '水田粉糯莲藕配夜间发光灵菇文火煨汤', tossModels: ['lotus', 'night_shroom'] },

    { id: 'dish_apple_pie',     station: 'bake', req: { apple: 1, egg: 1 }, autoFlour: 1,            logicDesc: '麦香面粉加蛋液揉制酥皮，包裹蜜苹果入窑烘烤', tossModels: ['flour', 'egg', 'apple'] },
    { id: 'dish_berry_pancake', station: 'bake', req: { egg: 1, milk: 1, berry: 1 }, autoFlour: 1,   logicDesc: '面粉+鸡蛋+鲜奶调成绵密面糊，烘出松饼缀甜莓', tossModels: ['flour', 'milk', 'egg', 'berry'] },
    { id: 'dish_crab_gratin',   station: 'bake', req: { fish_crab: 1, rice: 1, milk: 1 },            logicDesc: '水田香米铺底，拆入鲜美蟹肉淋奶香白酱石窑焗烤', tossModels: ['rice', 'fish_crab', 'milk'] },
    { id: 'dish_royal_pie',     station: 'bake', req: { fish_salmon: 1, egg: 1, pumpkin: 1 }, autoFlour: 1, logicDesc: '深海星银皇鲑配金瓜与蛋奶金黄酥皮烘烤国宴大派', tossModels: ['flour', 'fish_salmon', 'pumpkin', 'egg'] },
    // Kitchen Lv.2 Recipes
    { id: 'dish_pudding',       station: 'bake', reqKitchenLv: 2, req: { apple: 1, egg: 1, milk: 1 }, logicDesc: '焦糖挂壁，蛋奶液裹着蜜苹果慢烤成嫩滑布丁', tossModels: ['apple', 'egg', 'milk'] },
    { id: 'dish_pancake_tower', station: 'bake', reqKitchenLv: 2, req: { maple: 1, egg: 1, milk: 1 }, autoFlour: 1, logicDesc: '打发蛋白烤出蓬松厚松饼，叠成三层淋上琥珀枫糖', tossModels: ['flour', 'egg', 'milk'] },
    { id: 'dish_pasta',         station: 'fry',  reqKitchenLv: 2, req: { night_shroom: 1, herb: 1, milk: 1 }, autoFlour: 1, logicDesc: '手工面条裹满夜光灵菇奶油白酱与迷迭香', tossModels: ['flour', 'night_shroom', 'herb'] },
    // Kitchen Lv.3 Recipes
    { id: 'dish_millefeuille',  station: 'bake', reqKitchenLv: 3, req: { berry: 2, egg: 1, milk: 1 }, autoFlour: 1, logicDesc: '反复折叠起酥烘出金黄千层，夹入鲜奶与甜莓', tossModels: ['flour', 'berry', 'milk'] },
    { id: 'dish_seafood_pot',   station: 'soup', reqKitchenLv: 3, req: { fish_bream: 1, fish_crab: 1, tomato: 1, milk: 1 }, logicDesc: '双鲜海味配番茄奶汤文火慢咕嘟的法式暖锅', tossModels: ['fish_bream', 'fish_crab', 'tomato'] },
    { id: 'dish_wine_fish',     station: 'fry',  reqKitchenLv: 3, req: { fish_salmon: 1, herb: 1, resin: 1 }, autoButter: 1, logicDesc: '黄油香煎星银皇鲑，佐松脂果香秘汁收浓', tossModels: ['butter', 'fish_salmon', 'herb'] },
    // Hidden Signature Recipes (Unlocked by Chef's Lab!)
    { id: 'dish_souffle',       station: 'bake', hidden: true, req: { egg: 2, milk: 1, maple: 1 }, autoFlour: 1, logicDesc: '私房研发：云朵般蓬松的星海焦糖舒芙蕾', tossModels: ['egg', 'milk', 'flour'] },
    { id: 'dish_brandy_crab',   station: 'bake', hidden: true, req: { fish_crab: 1, milk: 1, herb: 1 }, autoButter: 1, logicDesc: '私房研发：黄油香草芝士焗海蟹', tossModels: ['fish_crab', 'butter', 'herb'] },
    { id: 'dish_cheese_tart',   station: 'bake', hidden: true, req: { berry: 1, maple: 1, milk: 1 }, autoFlour: 1, logicDesc: '私房研发：甜莓与枫糖奶酪烤出的酥香甜塔', tossModels: ['flour', 'berry', 'milk'] },
    { id: 'dish_truffle_soup',  station: 'soup', hidden: true, req: { ice_flower: 1, night_shroom: 1, milk: 1 }, logicDesc: '私房研发：冰晶花与夜光灵菇慢炖的传世浓汤', tossModels: ['ice_flower', 'night_shroom', 'milk'] }
  ];

  const OUTFIT_RECIPES = [
    { idx: 0, name: '初心亚麻裙', icon: '🌿', perk: '日常轻便装束', cost: null },
    { idx: 1, name: '田园农艺装', icon: '🌾', perk: '农牧收获双倍率 +30% · 范围浇水', cost: { cotton: 2, wheat: 2 }, coins: 40 },
    { idx: 2, name: '皇家主厨装', icon: '🍳', perk: '厨房黄金火候区加宽 · 料理售价 +20%', cost: { cotton: 2, tomato: 2 }, coins: 55 },
    { idx: 3, name: '沧海渔歌裙', icon: '🌊', perk: '钓鱼咬钩提速 +35% · 珍稀鱼率提升', cost: { cotton: 2, pearl: 1 }, reqAnyFish: 1, coins: 70 },
    { idx: 4, name: '星夜领主装', icon: '👑', perk: '移速 +22% · 全采集与经营收益巅峰', cost: { cotton: 3, crystal: 3, pearl: 2 }, coins: 150 }
  ];

  const SANDBOX_CATALOG = [
    { kind: 'plot',        icon: '🌱', name: '旱地菜畦',   cost: 25,  wood: 1, tag: '扩充家园或城堡庭院种植田块' },
    { kind: 'sprinkler',   icon: '💦', name: '自动洒水器', cost: 65,  wood: 2, tag: '自动浇水并加速周围农田生长' },
    { kind: 'lantern',     icon: '🏮', name: '引航星灯',   cost: 35,  wood: 1, tag: '照亮夜晚并增加每日灯火津贴' },
    { kind: 'bench',       icon: '🪑', name: '休憩木长椅', cost: 30,  wood: 2, tag: '装点庭院并可随时坐下歇脚' },
    { kind: 'sakura',      icon: '🌸', name: '绯樱景观树', cost: 45,  wood: 2, tag: '漫天花瓣雨与夜间吸引萤火虫' },
    { kind: 'arch',        icon: '🎀', name: '绯樱花架门', cost: 110, wood: 3, bloom: 2, tag: '装点城堡大花园的浪漫花门' },
    { kind: 'swing',       icon: '🌿', name: '双人海景秋千', cost: 320, wood: 4, bloom: 2, tag: '可独坐，同行时还能与 ZZJ 并肩荡秋千' },
    { kind: 'heater',      icon: '🔥', name: '温泉地热暖炉', cost: 380, wood: 4, crystal: 2, tag: '周围 7.5m 自动驱寒回暖，暴雪天神器' },
    { kind: 'turret',      icon: '🏹', name: '星辉防卫箭塔', cost: 460, wood: 5, crystal: 3, tag: '海盗入侵时自动向 15m 内海盗射箭协防' },
    { kind: 'observatory', icon: '🔭', name: '星象观景台', cost: 680, wood: 6, crystal: 4, pearl: 2, tag: '终极庭院地标 · 每日分红+35金 + 夜间观星祈福' },
    { kind: 'firework',    icon: '🎆', name: '庆典礼花筒', cost: 55,  wood: 1, tag: '随时点燃绽放绚丽高空礼花' }
  ];

  // =========================================================================
  // 4 CORE EXPANDABLE REGIONS + 2 FUTURE UPDATE TEASER REGIONS!
  // =========================================================================
  const REGION_DEFS = [
    {
      id: 'region_home',
      icon: '🏡',
      name: '第一区域：晨曦家园湾',
      subtitle: '初始核心生活区',
      tpX: -1.1, tpZ: 27.5,
      reqAch: 0,
      cost: {},
      unlockList: '庄园四灶大厨房、旱地菜园(6畦)、咕咕鸡舍(每日产鸡蛋)、萌宠小栈、营造工坊、晨曦港市集与浅湾钓点'
    },
    {
      id: 'region_grove',
      icon: '🌿',
      name: '第二区域：森语农庄与荷塘',
      subtitle: '西岸水田·花圃·牧场扩展区',
      tpX: -23.5, tpZ: 6.2,
      gateX: -12.2, gateZ: 6.0,
      reqAch: 2,
      cost: { wood: 6, coins: 110 },
      unlockList: '💧清泉水田(种香米/莲藕)、🌸香草花圃(种棉花/迷迭香/郁金香)、🐄牧场奶牛棚(每日产鲜奶)、🎣清泉荷塘钓点(锦鲤/夜晚晶虾)、🌱农艺师青禾商店、🌙夜间夜光灵菇林'
    },
    {
      id: 'region_harbor',
      icon: '⚓',
      name: '第三区域：星灯古港与商业街',
      subtitle: '东南半岛·水族馆·夜市酒馆区',
      tpX: 25.5, tpZ: 32.5,
      gateX: 14.5, gateZ: 27.6,
      reqAch: 5,
      cost: { wood: 10, crystal: 4, coins: 240 },
      unlockList: '🏛️皇家水族收藏馆(3D展缸游鱼+每日门票分红)、🍻海风夜市小酒馆(18:00后料理1.5倍高价热卖)、🎣古港深海礁石钓点、馆长博雅升级【精工星辉钓竿】'
    },
    {
      id: 'region_lighthouse',
      icon: '🗼',
      name: '第四区域：暮光矿脉与观星灯塔',
      subtitle: '北境矿山·百年主灯塔终章区',
      tpX: 26.5, tpZ: -30.5,
      gateX: 7.8, gateZ: -15.6,
      reqAch: 8,
      cost: { wood: 14, crystal: 8, pearl: 3, coins: 420 },
      unlockList: '⛏️富集紫晶与珍珠矿场、🗼百年观星大灯塔(修复重燃主灯触发全岛庆典与永久分红+25%)、🌫️远海后续版本航标'
    }
  ];

  const FUTURE_REGIONS = [
    {
      icon: '♨️',
      name: '第五区域：翡翠火山温泉岛（后续版本更新预告）',
      desc: '云雾彼端的天然地热汤泉秘境，规划包含：露天温泉旅馆经营、高山云雾茶园梯田与温泉蛋药膳料理。'
    },
    {
      icon: '🌈',
      name: '第六区域：苍穹浮空星宫（后续版本更新预告）',
      desc: '乘飞空艇抵达的云端遗迹群岛，规划包含：星界温室果园、云海飞艇贸易航线与传说幻兽孵化圣殿。'
    }
  ];

  // =========================================================================
  // 12 CLEAR ACHIEVEMENTS & 5 PROGRESSIVE STORY CHAPTERS!
  // =========================================================================
  const ACHIEVEMENTS = [
    { id: 'ach_harvest',    icon: '🌱', name: '田园初体验',   desc: '累计收获 2 次农作物',                reward: 40,  check: (s) => s.stats.harvested >= 2 },
    { id: 'ach_fish',       icon: '🎣', name: '初试渔竿',     desc: '累计钓起 1 条鱼或水产',              reward: 40,  check: (s) => s.stats.fished >= 1 },
    { id: 'ach_cook',       icon: '🍳', name: '庄园小主厨',   desc: '在庄园四灶厨房烹饪 1 道料理',        reward: 50,  check: (s) => s.stats.cooked >= 1 },
    { id: 'ach_ranch',      icon: '🐔', name: '勤劳牧场主',   desc: '在鸡舍或奶牛棚收获 2 次蛋奶',        reward: 50,  check: (s) => s.stats.ranched >= 2 },
    { id: 'ach_grove',      icon: '🌿', name: '跨溪拓荒者',   desc: '扩建解锁第二区域【森语农庄】',       reward: 80,  check: (s) => !!s.regions.region_grove },
    { id: 'ach_pet',        icon: '🐾', name: '萌宠有约',     desc: '找培育师团团购买领养第 1 只宠物',    reward: 70,  check: (s) => s.ownedPets.length >= 1 },
    { id: 'ach_servant',    icon: '👥', name: '庄园好帮手',   desc: '找总管顾伯招募第 1 位庄园佣人',      reward: 80,  check: (s) => s.hiredServants.length >= 1 },
    { id: 'ach_lantern6',   icon: '🏮', name: '星火引航',     desc: '点亮岛上至少 6 盏引航星灯',          reward: 90,  check: (s) => s.litCount >= 6 },
    { id: 'ach_harbor',     icon: '⚓', name: '古港新篇',     desc: '扩建解锁第三区域【星灯古港】',       reward: 120, check: (s) => !!s.regions.region_harbor },
    { id: 'ach_aquarium4',  icon: '🏛️', name: '水族收藏家',   desc: '向皇家水族馆捐献收藏 3 种不同水产',  reward: 140, check: (s) => s.aquariumFish.length >= 3 },
    { id: 'ach_tavern',     icon: '🍻', name: '星夜食神',     desc: '夜晚在海风酒馆供应售出 2 份夜市料理',reward: 130, check: (s) => s.stats.tavernSold >= 2 },
    { id: 'ach_lighthouse', icon: '🗼', name: '重燃星灯岛',   desc: '扩建北境并修复点亮百年观星大灯塔',   reward: 300, check: (s) => !!s.lighthouseRestored }
  ];

  const STORY_CHAPTERS = [
    {
      id: 1,
      title: '第一章：晨曦安家',
      rewardCoins: 90, rewardItems: { wood: 4 },
      steps: [
        { label: '在旱地菜园收获作物', cur: (s) => s.stats.harvested, target: 2, guide: { x: -4.9, z: 31.8, name: '家园旱地菜园' } },
        { label: '去晨曦栈桥浅湾钓鱼', cur: (s) => s.stats.fished,    target: 1, guide: { x: 24.0, z: 13.8, name: '晨曦浅湾钓点' } },
        { label: '进庄园大厨房做道菜', cur: (s) => s.stats.cooked,    target: 1, guide: { x: -4.8, z: -38.5, name: '庄园四灶大厨房' } }
      ]
    },
    {
      id: 2,
      title: '第二章：森语拓荒',
      rewardCoins: 140, rewardItems: { crystal: 2 },
      steps: [
        { label: '去西桥头扩建【森语农庄】', cur: (s) => s.regions.region_grove ? 1 : 0, target: 1, guide: { x: -12.2, z: 6.0, name: '森语农庄扩建桥头' } },
        { label: '收集鸡舍鸡蛋与牧场鲜奶',   cur: (s) => s.stats.ranched, target: 2, guide: { x: -10.5, z: 22.8, name: '咕咕鸡舍 / 牧场奶牛棚' } },
        { label: '找培育师团团购买1只萌宠',  cur: (s) => s.ownedPets.length, target: 1, guide: { x: 4.8, z: 22.8, name: '培育师·团团（萌宠小栈）' } }
      ]
    },
    {
      id: 3,
      title: '第三章：百味兴旺',
      rewardCoins: 200, rewardItems: { wood: 5, crystal: 2 },
      steps: [
        { label: '找总管顾伯招募1位佣人', cur: (s) => s.hiredServants.length, target: 1, guide: { x: -3.2, z: -32.2, name: '庄园总管·顾伯' } },
        { label: '累计烹饪3道美味料理',   cur: (s) => s.stats.cooked, target: 3, guide: { x: -4.8, z: -38.5, name: '庄园四灶大厨房' } },
        { label: '点亮岛上6盏引航星灯',   cur: (s) => s.litCount, target: 6, guide: { x: 9.8, z: 27.6, name: '未点亮的海岸星灯' } }
      ]
    },
    {
      id: 4,
      title: '第四章：古港夜市',
      rewardCoins: 280, rewardItems: { pearl: 2, wood: 5 },
      steps: [
        { label: '东南岸扩建【星灯古港】',   cur: (s) => s.regions.region_harbor ? 1 : 0, target: 1, guide: { x: 14.5, z: 27.6, name: '星灯古港扩建栈口' } },
        { label: '向皇家水族馆收藏3种水产', cur: (s) => s.aquariumFish.length, target: 3, guide: { x: 25.4, z: 33.2, name: '皇家水族馆·馆长博雅' } },
        { label: '夜晚18点后在酒馆售出2道菜',cur: (s) => s.stats.tavernSold, target: 2, guide: { x: 32.4, z: 32.6, name: '海风夜市小酒馆' } }
      ]
    },
    {
      id: 5,
      title: '第五章：重燃星灯（群岛篇）',
      rewardCoins: 500, rewardItems: { pearl: 3, crystal: 4 },
      steps: [
        { label: '扩建【暮光矿脉与观星灯塔】', cur: (s) => s.regions.region_lighthouse ? 1 : 0, target: 1, guide: { x: 7.8, z: -15.6, name: '北境灯塔长桥栈口' } },
        { label: '找馆长博雅升级【精工钓竿】', cur: (s) => s.rodUpgraded ? 1 : 0, target: 1, guide: { x: 25.4, z: 33.2, name: '水族馆长·博雅' } },
        { label: '协助星澜重燃百年观星大灯塔', cur: (s) => s.lighthouseRestored ? 1 : 0, target: 1, guide: { x: 28.0, z: -32.0, name: '观星大灯塔·守塔人星澜' } }
      ]
    }
  ];

  // =========================================================================
  // GAME STATE
  // =========================================================================
  const state = {
    mode: 'title',
    day: 1,
    clockMinutes: 9 * 60 + 15, // Start on a crisp sunny morning so Day 1 farming/ranching/fishing is super clear!
    mounted: false,

    px: -1.1,
    py: world.getWalkHeight(-1.1, 28.8),
    pz: 28.8,
    pyOff: 0,
    pyVel: 0,
    dashTimer: 0,
    dashCooldown: 0,
    dashDirX: 0,
    dashDirZ: 0,

    yaw: Math.PI + 0.12,
    speed: 0,
    turnRate: 0,

    camYaw: 0.10,
    camPitch: 0.28,
    camDist: 9.6,
    camShake: 0,

    level: 1,
    xp: 0,
    xpNext: 60,

    mood: 90,
    hunger: 88,
    energy: 96,
    coins: 95,

    oil: 0.92,
    flasks: 1,
    fireflies: 3,
    litCount: 3,

    rodUpgraded: false,
    lighthouseRestored: false,
    chapterIdx: 0,
    allChaptersDone: false,

    regions: {
      region_home: true,
      region_grove: false,
      region_harbor: false,
      region_lighthouse: false
    },

    unlockedAchievements: [],
    aquariumFish: [],
    ownedPets: [],
    activePetId: null,
    hiredServants: [],

    unlockedOutfits: [0],
    activeBuff: null,
    orderStreak: 0,

    stats: {
      harvested: 0,
      cooked: 0,
      fished: 0,
      mined: 0,
      ranched: 0,
      orders: 0,
      built: 0,
      tavernSold: 0
    },

    buildSelected: 'plot',
    buildRotY: 0,
    cursorX: 0,
    cursorZ: 25,

    guideTarget: null,
    guideTimer: 0,

    bag: {
      seed_wheat: 3,
      seed_tomato: 3,
      seed_pumpkin: 2,
      seed_berry: 2,
      wheat: 2,
      tomato: 1,
      pumpkin: 1,
      wood: 3
    },

    nearTarget: null,
    activePlot: null,
    insideCastle: false,
    cutawayBlend: 0
  };

  princess.setOutfit(0);
  princess.root.position.set(state.px, state.py, state.pz);
  princess.root.rotation.y = state.yaw;

  // =========================================================================
  // SAVE & LOAD PROGRESS
  // =========================================================================
  function syncWorldWithState() {
    for (const rId of ['region_grove', 'region_harbor', 'region_lighthouse']) {
      world.setRegionUnlocked(rId, !!state.regions[rId], false);
    }
    villagers.forEach((v) => {
      v.group.visible = !!state.regions[v.region];
    });
    servants.forEach((srv) => {
      srv.hired = state.hiredServants.includes(srv.id);
      srv.group.visible = srv.hired;
    });
    princess.setRodUpgraded(state.rodUpgraded);
    world.setLighthouseRestored(state.lighthouseRestored);
    world.syncAquariumFishModels(state.aquariumFish);
    updateLitCount();
  }

  function saveProgress() {
    try {
      const pending={...state.bag};let cash=state.coins;
      for(const drop of lootDrops)if(drop.type==='coins')cash+=drop.qty;else pending[drop.type]=(pending[drop.type]||0)+drop.qty;
      if(life)life.safeBag(pending);
      const customList = world.placedSandboxItems.map((p) => ({ kind: p.kind, x: p.x, z: p.z, rotY: p.rotY, damaged: !!p.damaged }));
      IsleSave.put({
        winter:life?.snapshot(),
        day: state.day, clockMinutes: state.clockMinutes,
        level: state.level, xp: state.xp, xpNext: state.xpNext,
        coins: cash, flasks: state.flasks, fireflies: state.fireflies,
        rodUpgraded: state.rodUpgraded, lighthouseRestored: state.lighthouseRestored,
        chapterIdx: state.chapterIdx, allChaptersDone: state.allChaptersDone,
        regions: state.regions, unlockedAchievements: state.unlockedAchievements,
        aquariumFish: state.aquariumFish, ownedPets: state.ownedPets, activePetId: state.activePetId,
        hiredServants: state.hiredServants, unlockedOutfits: state.unlockedOutfits,
        currentOutfit: princess.getOutfitIndex(), stats: state.stats, bag: pending, customList
      });
    } catch(e){ if(life)life.saveFailed=true; }
  }

  function loadProgress() {
    try {
      const d=IsleSave.load();if(!d)return;
      state.winter=d.winter;
      if (d.day) state.day = d.day;
      if (typeof d.clockMinutes === 'number') state.clockMinutes = d.clockMinutes;
      if (d.level) state.level = d.level;
      if (typeof d.xp === 'number') state.xp = d.xp;
      if (d.xpNext) state.xpNext = d.xpNext;
      if (typeof d.coins === 'number') state.coins = d.coins;
      if (typeof d.flasks === 'number') state.flasks = d.flasks;
      if (typeof d.fireflies === 'number') state.fireflies = d.fireflies;
      if (d.rodUpgraded) state.rodUpgraded = true;
      if (d.lighthouseRestored) state.lighthouseRestored = true;
      if (typeof d.chapterIdx === 'number') state.chapterIdx = d.chapterIdx;
      if (d.allChaptersDone) state.allChaptersDone = true;
      if (d.regions) Object.assign(state.regions, d.regions);
      if (Array.isArray(d.unlockedAchievements)) state.unlockedAchievements = d.unlockedAchievements;
      if (Array.isArray(d.aquariumFish)) state.aquariumFish = d.aquariumFish;
      if (Array.isArray(d.ownedPets)) state.ownedPets = d.ownedPets;
      if (d.activePetId) state.activePetId = d.activePetId;
      if (Array.isArray(d.hiredServants)) state.hiredServants = d.hiredServants;
      if (Array.isArray(d.unlockedOutfits) && d.unlockedOutfits.length) state.unlockedOutfits = d.unlockedOutfits;
      if (typeof d.currentOutfit === 'number' && state.unlockedOutfits.includes(d.currentOutfit)) princess.setOutfit(d.currentOutfit);
      if (d.stats) Object.assign(state.stats, d.stats);
      if (d.bag) state.bag = d.bag;
      if (Array.isArray(d.customList)) {
        d.customList.forEach((c) => { const e = world.placeSandboxObject(c.kind, c.x, c.z, c.rotY); if (e && c.damaged) world.setSandboxDamaged(e, true); });
      }
    } catch (e) { /* sandbox safe */ }
  }
  loadProgress();
  syncWorldWithState();

  // =========================================================================
  // TIME OF DAY, PERKS, RENOWN XP & ACHIEVEMENT EVALUATION!
  // =========================================================================
  function getHour() {
    return ((state.clockMinutes / 60) % 24 + 24) % 24;
  }
  function isNightTime() {
    const h = getHour();
    return h >= 18.0 || h < 6.0;
  }
  function isSousChefHired() {
    return life?.watch.hasChef();
  }
  function hasSpeedPerk() {
    const o = princess.getOutfitIndex();
    return o === 4 || (state.activeBuff && ['speed', 'royal'].includes(state.activeBuff.type));
  }
  function getHarvestCritChance() {
    const o = princess.getOutfitIndex();
    const farmLv = life?.getUpgrade ? life.getUpgrade('farm') : 1;
    let ch = 0.15 + state.level * 0.03 + (farmLv - 1) * 0.22;
    if (o === 1) ch += 0.30;
    if (o === 4) ch += 0.40;
    if (state.activePetId === 'dog') ch += 0.35;
    if (state.activeBuff && ['harvest', 'royal'].includes(state.activeBuff.type)) ch += 0.35;
    return ch;
  }
  function getMiningCritChance() {
    const o = princess.getOutfitIndex();
    let ch = 0.15;
    if (o === 4) ch += 0.35;
    if (life?.fortune === 'mine') ch += 0.35;
    if (state.activeBuff && ['miner', 'harvest', 'royal'].includes(state.activeBuff.type)) ch += 0.35;
    return ch;
  }
  function hasAnglerPerk() {
    const o = princess.getOutfitIndex();
    return state.rodUpgraded || o === 3 || o === 4 || state.activePetId === 'cat' || life?.fortune === 'fish' || life?.weather === '暴雨' || (state.activeBuff && ['angler', 'night', 'royal'].includes(state.activeBuff.type));
  }
  function getSellMultiplier() {
    let m = 1.0;
    const kLv = life?.getUpgrade ? life.getUpgrade('kitchen') : 1;
    const cLv = life?.getChefLevel ? life.getChefLevel() : 1;
    if (kLv === 2) m += 0.15;
    if (kLv >= 3) m += 0.35;
    m += Math.max(0, cLv - 1) * 0.02;
    if (princess.getOutfitIndex() === 2) m += 0.20;
    if (princess.getOutfitIndex() === 4) m += 0.25;
    if (state.activePetId === 'cat') m += 0.15;
    if (life?.fortune === 'cook') m += 0.15;
    if (state.activeBuff && ['trade', 'royal'].includes(state.activeBuff.type)) m += 0.20;
    if (state.lighthouseRestored) m += 0.25;
    return m;
  }

  function addItem(id, qty) {
    state.bag[id] = (state.bag[id] || 0) + qty;
  }
  function countAnyFish() {
    return Object.keys(ITEMS).filter((k) => ITEMS[k].cat === 'fish').reduce((a, k) => a + (state.bag[k] || 0), 0);
  }
  function consumeOneFish() {
    for (const k of Object.keys(ITEMS)) {
      if (ITEMS[k].cat === 'fish' && (state.bag[k] || 0) > 0) { state.bag[k]--; return k; }
    }
    return null;
  }

  function evaluateAchievements() {
    let newlyUnlocked = false;
    ACHIEVEMENTS.forEach((ach) => {
      if (!state.unlockedAchievements.includes(ach.id) && ach.check(state)) {
        state.unlockedAchievements.push(ach.id);
        state.coins += ach.reward;
        newlyUnlocked = true;
        AUDIO.playAchievement();
        spawnShockwave(state.px, state.py, state.pz, 0xffc940, 4.5);
        spawnBurst(state.px, state.py + 1.3, state.pz, 0xffc940, 22, 1.3, true);
        spawnFloatingText(state.px, state.py + 2.1, state.pz, `🏆 达成成就【${ach.name}】+💰${ach.reward}`, true);
        showToast(`🏆 成就解锁：${ach.icon}${ach.name}（奖励 💰${ach.reward}）`);
      }
    });
    renderQuestCard();
    if (newlyUnlocked) saveProgress();
  }

  function addXp(amount) {
    state.xp += amount;
    while (state.xp >= state.xpNext && state.level < 12) {
      state.xp -= state.xpNext;
      state.level += 1;
      state.xpNext = Math.round(state.xpNext * 1.35);
      state.energy = 100;
      state.mood = 100;
      AUDIO.playFanfare();
      addCamShake(0.20);
      spawnShockwave(state.px, state.py, state.pz, 0xffc845, 5.2);
      spawnBurst(state.px, state.py + 1.3, state.pz, 0xff7ac4, 26, 1.4, true);
      launchFirework(state.px, state.py + 0.6, state.pz - 1.8);
      spawnSkyLantern(state.px + 0.8, state.py + 1.2, state.pz);
      spawnFloatingText(state.px, state.py + 2.0, state.pz, `🌟 海岛声望升至 Lv.${state.level}!`, true);
    }
    evaluateAchievements();
    saveProgress();
  }

  // =========================================================================
  // COOL COLORFUL 3D VFX (Zero Pure-White Flashbangs!)
  // =========================================================================
  const popLayer = document.getElementById('floating-pop-layer');
  const worldTagLayer = document.getElementById('world-tag-layer');
  const tmpProj = new THREE.Vector3();

  function spawnFloatingText(wx, wy, wz, htmlText, isCrit) {
    tmpProj.set(wx, wy, wz).project(camera);
    if (tmpProj.z > 1) return;
    const div = document.createElement('div');
    div.className = 'float-pop' + (isCrit ? ' crit' : '');
    div.innerHTML = htmlText;
    div.style.left = `${(tmpProj.x * 0.5 + 0.5) * window.innerWidth}px`;
    div.style.top = `${(-tmpProj.y * 0.5 + 0.5) * window.innerHeight}px`;
    popLayer.appendChild(div);
    setTimeout(() => div.remove(), 1250);
  }

  function addCamShake(amt) { state.camShake = Math.min(0.32, Math.max(state.camShake, amt)); }

  const shockwaves = [];
  const ringGeo = new THREE.RingGeometry(0.65, 0.92, 32);
  ringGeo.rotateX(-Math.PI / 2);
  function spawnShockwave(x, y, z, colorHex, maxScale) {
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex || 0xffc845, transparent: true, opacity: 0.72, side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    const mesh = new THREE.Mesh(ringGeo, mat);
    mesh.position.set(x, y + 0.08, z);
    mesh.scale.setScalar(0.2);
    scene.add(mesh);
    shockwaves.push({ mesh, mat, age: 0, life: 0.62, maxScale: maxScale || 3.6 });
  }

  const bursts = [];
  function spawnBurst(x, y, z, colorHex, count, speedScale, useStarTex) {
    const tex = useStarTex ? PAL.textures.starGlow : PAL.textures.lanternGlow;
    for (let i = 0; i < count; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({
        map: tex, color: colorHex || 0xffc845, transparent: true, opacity: 0.88,
        blending: THREE.AdditiveBlending, depthWrite: false
      }));
      const s = (0.22 + Math.random() * 0.28) * (useStarTex ? 1.3 : 1.0);
      sp.scale.set(s, s, 1);
      sp.position.set(x, y, z);
      scene.add(sp);
      const a = Math.random() * Math.PI * 2;
      const spd = (0.75 + Math.random() * 1.8) * (speedScale || 1);
      bursts.push({
        sprite: sp, vx: Math.cos(a) * spd, vy: (0.9 + Math.random() * 2.0) * (speedScale || 1),
        vz: Math.sin(a) * spd, age: 0, life: 0.56 + Math.random() * 0.42, grav: 2.2
      });
    }
  }

  // Colorful Multi-Ring Chrysanthemum Fireworks (No harsh white flashbang!)
  const fireworkRockets = [];
  const FW_PALETTES = [
    [0xff5e9c, 0xffcf48, 0xff94c2],
    [0x4ce8ff, 0xa87aff, 0xffd966],
    [0xff944d, 0xff4d6d, 0x5ef2a8],
    [0xffd24c, 0x5cc8ff, 0xff7ac8]
  ];
  function launchFirework(x, y, z) {
    AUDIO.playFirework();
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: PAL.textures.starGlow, color: 0xffd966, transparent: true, opacity: 0.95,
      blending: THREE.AdditiveBlending, depthWrite: false
    }));
    sp.scale.set(0.7, 0.7, 1);
    sp.position.set(x, y + 0.6, z);
    scene.add(sp);
    fireworkRockets.push({
      sprite: sp,
      vx: (Math.random() - 0.5) * 2.0,
      vy: 14.0 + Math.random() * 3.2,
      vz: (Math.random() - 0.5) * 2.0,
      age: 0,
      fuse: 0.62 + Math.random() * 0.2,
      trailTimer: 0,
      cols: FW_PALETTES[Math.floor(Math.random() * FW_PALETTES.length)]
    });
  }

  const skyLanterns = [];
  function spawnSkyLantern(x, y, z) {
    const mesh = MODELS.createSkyLantern3D(1.0);
    mesh.position.set(x, y, z);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: PAL.textures.lanternGlow, color: 0xffb242, transparent: true, opacity: 0.75,
      blending: THREE.AdditiveBlending, depthWrite: false
    }));
    glow.scale.set(1.9, 1.9, 1);
    mesh.add(glow);
    scene.add(mesh);
    skyLanterns.push({ mesh, age: 0, life: 15.0, phase: Math.random() * 6.28 });
  }

  const transientMeshes = [];
  function spawnDashAfterimage(x, y, z) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xff7eb6, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false
    });
    const ghost = new THREE.Mesh(new THREE.ConeGeometry(0.40, 1.32, 12), mat);
    ghost.position.set(x, y + 0.68, z);
    scene.add(ghost);
    transientMeshes.push({ mesh: ghost, mat, age: 0, life: 0.34 });
  }

  function spawnShootingStar() {
    const sx = (Math.random() - 0.5) * 130;
    const sy = 52 + Math.random() * 24;
    const sz = -65 - Math.random() * 55;
    const startV = new THREE.Vector3(sx, sy, sz);
    const endV = new THREE.Vector3(sx + (Math.random() > 0.5 ? 26 : -26), sy - 16, sz + 10);
    const dist = startV.distanceTo(endV);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffe494, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, dist, 6), mat);
    cyl.position.copy(startV.clone().add(endV).multiplyScalar(0.5));
    cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), endV.clone().sub(startV).normalize());
    scene.add(cyl);
    transientMeshes.push({ mesh: cyl, mat, age: 0, life: 0.38 });
  }

  // 3D GOLDEN STARDUST QUEST PATHFINDER TRAIL (`🧭 点击引路`)
  function triggerQuestGuide(customTarget) {
    let target = customTarget;
    if (!target) {
      const ch = STORY_CHAPTERS[Math.min(state.chapterIdx, STORY_CHAPTERS.length - 1)];
      if (ch) {
        const pending = ch.steps.find((st) => st.cur(state) < st.target);
        if (pending && pending.guide) target = pending.guide;
      }
    }
    if (!target) {
      showToast('打开旅程领取奖励');
      return;
    }
    state.guideTarget = target;
    state.guideTimer = 8.5;
    AUDIO.playCatchFirefly();
    spawnShockwave(state.px, state.py, state.pz, 0xffd24c, 3.0);
    showToast(`🧭 星尘引路已开启 ➔ 前往【${target.name}】`);
  }

  // Magnetic 3D Sculpted Loot Drops
  const lootDrops = [];
  function spawnLootDrops(x, y, z, itemIdOrCoin, count, isCrit) {
    const isCoin = itemIdOrCoin === 'coins';
    const item = isCoin ? null : ITEMS[itemIdOrCoin];
    const colHex = isCoin ? 0xffc83b : (item ? item.color : 0xffb85c);

    if (isCrit) {
      spawnFloatingText(x, y + 1.25, z, '✨ 丰收暴击 ×2!', true);
      spawnShockwave(x, y, z, 0xffc940, 3.0);
    }

    for (let i = 0; i < count; i++) {
      const g = new THREE.Group();
      g.position.set(x, y + 0.35, z);
      g.add(MODELS.createItemMesh3D(isCoin ? 'coins' : itemIdOrCoin, 0.85));
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({
        map: PAL.textures.lanternGlow, color: colHex, transparent: true, opacity: 0.55,
        blending: THREE.AdditiveBlending, depthWrite: false
      }));
      sp.scale.set(0.62, 0.62, 1);
      g.add(sp);
      scene.add(g);

      const ang = (i / Math.max(1, count)) * Math.PI * 2 + Math.random() * 0.7;
      const hSpd = 1.5 + Math.random() * 1.8;
      lootDrops.push({
        group: g, type: itemIdOrCoin, qty: isCoin ? 5 : 1,
        vx: Math.cos(ang) * hSpd, vy: 3.9 + Math.random() * 1.5, vz: Math.sin(ang) * hSpd,
        age: 0
      });
    }
  }

  const flyingProps = [];
  function launch3DPropArc(itemId, startVec, endVec, duration, arcHeight, onArrive) {
    const mesh = MODELS.createItemMesh3D(itemId, 1.12);
    mesh.position.copy(startVec);
    scene.add(mesh);
    flyingProps.push({
      mesh, start: startVec.clone(), end: endVec.clone(),
      age: 0, duration: duration || 0.50, arcHeight: arcHeight ?? 1.30, onArrive
    });
  }

  // =========================================================================
  // MAIN STORY CHAPTER TRACKER UI
  // =========================================================================
  const elChapterTitle = document.getElementById('quest-chapter-title');
  const elQuestSteps = document.getElementById('quest-step-list');
  const elBtnClaimChapter = document.getElementById('btn-claim-chapter');

  function renderQuestCard() {
    document.getElementById('ach-badge').textContent = `🏆 成就 ${state.unlockedAchievements.length}/${ACHIEVEMENTS.length}`;
    if (state.allChaptersDone || state.chapterIdx >= STORY_CHAPTERS.length) {
      elChapterTitle.textContent = '👑 星灯群岛领主 · 自由经营期';
      elQuestSteps.innerHTML = `<div class="quest-step-item done"><span>✨ 海岛经营篇完成！可继续集齐水族馆8种奇鱼、12项成就与扩建庄园</span></div>`;
      elBtnClaimChapter.classList.add('hidden');
      return;
    }

    const ch = STORY_CHAPTERS[state.chapterIdx];
    elChapterTitle.textContent = ch.title;
    elQuestSteps.innerHTML = '';
    let allDone = true;

    ch.steps.forEach((st) => {
      const c = Math.min(st.target, st.cur(state));
      const done = c >= st.target;
      if (!done) allDone = false;
      const row = document.createElement('div');
      row.className = 'quest-step-item' + (done ? ' done' : '');
      row.innerHTML = `<span>${done ? '☑' : '☐'} ${st.label}</span><span>${c}/${st.target}</span>`;
      row.onclick = () => triggerQuestGuide(st.guide);
      elQuestSteps.appendChild(row);
    });

    if (allDone) {
      elBtnClaimChapter.classList.remove('hidden');
    } else {
      elBtnClaimChapter.classList.add('hidden');
    }
  }

  elBtnClaimChapter.onclick = () => {
    const ch = STORY_CHAPTERS[state.chapterIdx];
    if (!ch||ch.steps.some(s=>s.cur(state)<s.target)) return;
    state.coins += ch.rewardCoins;
    const itemTexts = [];
    if (ch.rewardItems) {
      for (const [k, qty] of Object.entries(ch.rewardItems)) {
        addItem(k, qty);
        itemTexts.push(`${ITEMS[k].icon}${ITEMS[k].name}×${qty}`);
      }
    }
    AUDIO.playFanfare();
    launchFirework(state.px + 2, state.py + 0.8, state.pz - 2);
    launchFirework(state.px - 2, state.py + 0.8, state.pz - 2);
    spawnSkyLantern(state.px, state.py + 1.5, state.pz);
    spawnShockwave(state.px, state.py, state.pz, 0xffcf48, 5.5);
    showToast(`🎊 完成【${ch.title}】！获得 💰${ch.rewardCoins} ${itemTexts.join(' ')}`);

    state.chapterIdx += 1;
    if (state.chapterIdx >= STORY_CHAPTERS.length) state.allChaptersDone = true;
    addXp(50);
    renderQuestCard();
    saveProgress();
  };
  document.getElementById('btn-quest-guide').onclick = () => triggerQuestGuide();
  document.getElementById('btn-guide').onclick = () => triggerQuestGuide();
  document.getElementById('ach-badge').onclick = () => openHandbookModal('ach');
  renderQuestCard();

  // =========================================================================
  // MOVEMENT: DASH, JUMP & FOX MOUNT!
  // =========================================================================
  function triggerPetalDash() {
    if (state.mode === 'building') { closeAllDocks(); state.mode = 'play'; }
    if (state.mode !== 'play' || state.dashCooldown > 0) return;
    if(!life.canMove(12)||state.mounted)return; life.rise();state.energy-=12;
    state.dashTimer = 0.24;
    state.dashCooldown = 0.62;
    state.dashDirX = Math.sin(state.yaw);
    state.dashDirZ = Math.cos(state.yaw);
    AUDIO.playDash();
    princess.triggerAction('twirl', 0.45);
    spawnBurst(state.px, state.py + 0.6, state.pz, 0xff7eb6, 12, 1.0, true);
  }

  function triggerJump() {
    if (state.mode === 'cooking_3d') { finishLive3DCooking(); return; }
    if (state.mode === 'fishing') { reelFishing(); return; }
    if (state.mode === 'building') { closeAllDocks(); state.mode = 'play'; }
    if (state.mode !== 'play') return;
    if(state.jumps>=2||!life.canMove(5)||state.mounted)return;
    life.rise();state.energy-=5;state.jumps++;
    state.pyVel=state.jumps===1?7.2:6.6;state.pyOff=Math.max(.06,state.pyOff);
    if(state.jumps===2)state.flip=.57;
    else princess.triggerAction('jump',.52);
    AUDIO.playBoing();spawnBurst(state.px,state.py+state.pyOff,state.pz,0xffd685,7,.55);
  }

  const elBtnMount = document.getElementById('btn-mount');
  function toggleFoxMount(forceVal) {
    if (state.mode === 'building') { closeAllDocks(); state.mode = 'play'; }
    if (state.mode !== 'play') return;
    life.rise();
    if(life.watch.wet)return;
    if (!state.mounted && !state.ownedPets.includes('fox') && !life.rented()) {
      showToast('🦊 请先找萌宠小栈【培育师·团团】领养赤焰灵狐·糖糖即可骑乘！');
      triggerQuestGuide({ x: 4.8, z: 22.8, name: '培育师·团团（萌宠小栈）' });
      return;
    }
    const foxPet = pets.find((p) => p.id === 'fox');
    const next = typeof forceVal === 'boolean' ? forceVal : !state.mounted;
    state.mounted = next;
    if(next && state.ownedPets.includes('fox'))state.activePetId='fox';
    elBtnMount.classList.toggle('active-toggle', state.mounted);
    if (state.mounted) {
      foxPet.x = state.px; foxPet.z = state.pz;
      foxPet.group.scale.setScalar(1.68);
      if (foxPet.saddleRing) foxPet.saddleRing.visible = true;
      princess.setPoseMode('riding');
      AUDIO.playFanfare();
      spawnShockwave(state.px, state.py, state.pz, 0xffb04c, 3.0);
      spawnFloatingText(state.px, state.py + 1.8, state.pz, '🦊 灵狐骑乘疾驰!', true);
    } else {
      foxPet.group.scale.setScalar(1.0);
      if (foxPet.saddleRing) foxPet.saddleRing.visible = false;
      princess.setPoseMode('stand');
      AUDIO.playDash();
    }
  }

  // =========================================================================
  // UNIVERSAL MODAL ENGINE (WITH CLEAN CATEGORY TABS!)
  // =========================================================================
  const elModal = document.getElementById('universal-modal');
  const elModalTitle = document.getElementById('modal-title');
  const elModalTabs = document.getElementById('modal-tabs');
  const elModalBody = document.getElementById('modal-body');

  function openModal(title, tabs, activeTabId, renderBodyFn) {
    life?.rise();closeAllDocks();
    state.mode = 'modal';
    keys.clear();
    elModalTitle.innerHTML = title;
    if (tabs && tabs.length) {
      elModalTabs.innerHTML = '';
      elModalTabs.classList.remove('hidden');
      tabs.forEach((tb) => {
        const b = document.createElement('button');
        b.className = 'tab-pill' + (tb.id === activeTabId ? ' active' : '');
        b.innerHTML = tb.label;
        b.onclick = () => openModal(title, tabs, tb.id, renderBodyFn);
        elModalTabs.appendChild(b);
      });
    } else {
      elModalTabs.classList.add('hidden');
    }
    elModalBody.innerHTML = '';
    renderBodyFn(elModalBody, activeTabId);
    life?.tidy(elModalBody,elModalTitle);elModalBody.scrollTop=0;
    elModal.classList.remove('hidden');
  }
  function closeModal() {
    elModal.classList.add('hidden');
    if (state.mode === 'modal') state.mode = 'play';
  }
  document.getElementById('modal-close-btn').onclick = closeModal;

  // =========================================================================
  // 1. PROGRESSIVE REGION EXPANSION & TELEPORT MAP (`🗺️ 版图 [M]`)
  // =========================================================================
  function canUnlockRegion(rDef) {
    if (state.regions[rDef.id]) return true;
    if (state.unlockedAchievements.length < rDef.reqAch) return false;
    for (const [k, need] of Object.entries(rDef.cost)) {
      if (k === 'coins') { if (state.coins < need) return false; }
      else if ((state.bag[k] || 0) < need) return false;
    }
    return true;
  }

  function unlockRegionNow(regionId) {
    if(life.watch.fighting)return showToast('守住南岸后再开工吧');
    const rDef = REGION_DEFS.find((r) => r.id === regionId);
    if (!rDef || state.regions[regionId]) return;
    if (!canUnlockRegion(rDef)) {
      showToast('🔒 尚未满足该区域的成就或扩建材料要求，可在版图面板查看详情');
      openRegionMapModal();
      return;
    }
    for (const [k, need] of Object.entries(rDef.cost)) {
      if (k === 'coins') state.coins -= need;
      else state.bag[k] -= need;
    }
    state.regions[regionId] = true;
    world.setRegionUnlocked(regionId, true, true);
    villagers.forEach((v) => { if (v.region === regionId) v.group.visible = true; });

    closeModal();
    state.px = rDef.tpX;
    state.pz = rDef.tpZ;
    state.py = world.getWalkHeight(state.px, state.pz);
    princess.root.position.set(state.px, state.py, state.pz);

    AUDIO.playIslandRise();
    addCamShake(0.26);
    spawnShockwave(state.px, state.py, state.pz, 0x5ef2a8, 7.5);
    spawnBurst(state.px, state.py + 1.5, state.pz, 0xffd257, 32, 1.6, true);
    launchFirework(state.px + 2, state.py + 1, state.pz - 2);
    launchFirework(state.px - 2, state.py + 1, state.pz - 2);
    spawnSkyLantern(state.px, state.py + 1.8, state.pz);
    showToast(`🎊 成功扩建新区域：【${rDef.name}】已连通开放！`);
    addXp(65);
    evaluateAchievements();
    saveProgress();
  }

  function openRegionMapModal() {
    openModal('海图　·　'+state.unlockedAchievements.length+' 枚勋章',null,null,(body)=>{life.chart(body);if(life.watch.fighting||life.watch.wet)return;
      const grid = document.createElement('div');
      grid.className = 'card-grid';

      REGION_DEFS.forEach((r) => {
        const unlocked = !!state.regions[r.id];
        const card = document.createElement('div');
        card.className = 'info-card' + (unlocked ? ' highlight' : '');

        let reqHtml = '';
        if (!unlocked) {
          const achOk = state.unlockedAchievements.length >= r.reqAch;
          const chips = [`<span class="req-chip ${achOk ? 'ok' : 'miss'}">🏆 成就 ${state.unlockedAchievements.length}/${r.reqAch}</span>`];
          for (const [k, need] of Object.entries(r.cost)) {
            if (k === 'coins') {
              chips.push(`<span class="req-chip ${state.coins >= need ? 'ok' : 'miss'}">💰 ${state.coins}/${need}</span>`);
            } else {
              const have = state.bag[k] || 0;
              chips.push(`<span class="req-chip ${have >= need ? 'ok' : 'miss'}">${ITEMS[k].icon}${ITEMS[k].name} ${have}/${need}</span>`);
            }
          }
          reqHtml = `<div class="ic-reqs">${chips.join('')}</div>`;
        }

        card.innerHTML = `
          <div>
            <div class="ic-top">
              <span class="ic-emoji">${r.icon}</span>
              <div>
                <div class="ic-title">${r.name}</div>
                <span class="ic-tag">${unlocked ? '✔ 已开放版图' : '🔒 待扩建版图'} · ${r.subtitle}</span>
              </div>
            </div>
            <div class="ic-desc" style="margin-top:7px;"><strong>区域设施与产出：</strong>${r.unlockList}</div>
          </div>
          <div>
            ${reqHtml}
          </div>
        `;
        const btn = document.createElement('button');
        btn.className = 'card-btn' + (unlocked ? ' secondary' : '');
        if (unlocked) {
          btn.textContent = '⚡ 传送至该区域';
          btn.onclick = () => {
            closeModal();
            state.px = r.tpX; state.pz = r.tpZ; state.py = world.getWalkHeight(state.px, state.pz);
            AUDIO.playDash();
            spawnShockwave(state.px, state.py, state.pz, 0x62d8ff, 3.6);
            showToast(`⚡ 已抵达【${r.name}】`);
          };
        } else {
          const ready = canUnlockRegion(r);
          btn.disabled = !ready;
          btn.textContent = ready ? '🔨 立即扩建并开启新版图！' : '尚未满足成就或建材条件';
          btn.onclick = () => unlockRegionNow(r.id);
        }
        card.lastElementChild.appendChild(btn);
        grid.appendChild(card);
      });



      body.appendChild(grid);
    });
  }

  // =========================================================================
  // 2. AUTHENTIC 4-STATION MANOR KITCHEN (`🍳 真实四灶厨房`)
  // =========================================================================
  const elCookQteHud = document.getElementById('cook-qte-hud');
  const elCookQteZone = document.getElementById('cook-qte-zone');
  const elCookNeedle = document.getElementById('cook-qte-needle');
  const cookLive = { active: false, rec: null, phase: 'none', timer: 0, needlePos: 50, zoneMin: 30, zoneMax: 70 };

  function checkRecipeIngredients(rec) {
    const chips = [];
    let ok = true;
    for (const [k, need] of Object.entries(rec.req || {})) {
      const have = state.bag[k] || 0;
      if (have < need) ok = false;
      chips.push({ text: `${ITEMS[k].icon}${ITEMS[k].name} ${have}/${need}`, ok: have >= need });
    }
    if (rec.autoFlour) {
      const fHave = state.bag.flour || 0;
      const wHave = state.bag.wheat || 0;
      const total = fHave + wHave;
      if (total < rec.autoFlour) ok = false;
      chips.push({
        text: fHave >= rec.autoFlour ? `🥣面粉 ${fHave}/${rec.autoFlour}` : `🥣面粉(小麦自动磨) ${total}/${rec.autoFlour}`,
        ok: total >= rec.autoFlour
      });
    }
    if (rec.autoButter) {
      const bHave = state.bag.butter || 0;
      const mHave = state.bag.milk || 0;
      const total = bHave + mHave;
      if (total < rec.autoButter) ok = false;
      chips.push({
        text: bHave >= rec.autoButter ? `🧈黄油 ${bHave}/${rec.autoButter}` : `🧈黄油(鲜奶自动打) ${total}/${rec.autoButter}`,
        ok: total >= rec.autoButter
      });
    }
    return { ok, chips };
  }

  let kitchenSeasoning = '';
  function openKitchenModal(defaultTab) {
    if (state.mounted) toggleFoxMount(false);
    const kLv = life?.getUpgrade ? life.getUpgrade('kitchen') : 1;
    const cLv = life?.getChefLevel ? life.getChefLevel() : 1;
    const tabs = [
      { id: 'all',     label: '🍽️ 全部菜谱' },
      { id: 'fry',     label: '🍳 煎炒' },
      { id: 'soup',    label: '🍲 慢炖' },
      { id: 'bake',    label: '🔥 烘焙' },
      { id: 'lab',     label: '🧪 创意试菜' },
      { id: 'counter', label: '🍽️ 招牌外卖柜' },
      { id: 'prep',    label: '🔪 备料' }
    ];
    const kNames = ['', '暖木厨房 Lv.1', '星级铜灶 Lv.2', '皇家御膳殿 Lv.3'];
    openModal(`庄园大厨房 · ${kNames[kLv] || 'Lv.' + kLv} · 厨艺 Lv.${cLv}`, tabs, defaultTab || 'all', (body, tabId) => {
      // Quick header bar with upgrade shortcut
      const topBar = document.createElement('div');
      topBar.style.cssText = 'display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;padding:7px 11px;border-radius:12px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,223,160,0.2);font-size:12px;';
      topBar.innerHTML = `<span>厨艺熟练度 Lv.${cLv} · 厨房 Lv.${kLv}/3（${kLv >= 3 ? '售价+35%·双倍出锅率UP' : kLv === 2 ? '售价+15%·火候区加宽' : '升级厨房可解锁甜品与御膳大餐'}）</span>`;
      const upBtn = document.createElement('button');
      upBtn.className = 'tab-pill active';
      upBtn.style.cssText = 'padding:4px 10px;font-size:12px;';
      upBtn.textContent = kLv < 3 ? '⬆ 升级厨房与庄园设施' : '🏦 庄园运营总览';
      upBtn.onclick = () => { if (life?.openEstateHub) life.openEstateHub('upgrade'); };
      topBar.appendChild(upBtn);
      body.appendChild(topBar);

      if (tabId === 'lab') {
        if (life?.renderChefLab) life.renderChefLab(body);
        return;
      }
      if (tabId === 'counter') {
        if (life?.renderDishCounter) life.renderDishCounter(body);
        return;
      }
      if (tabId !== 'prep') {
        const sBar = document.createElement('div');
        sBar.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:10px;padding:8px 10px;border-radius:12px;background:rgba(255,223,160,0.08);border:1px solid rgba(255,223,160,0.22);font-size:12px;';
        sBar.innerHTML = '<span style="color:#ffdf96;font-weight:700;">点睛秘料（可选·秘制售价+30%、送礼好感+4）：</span>';
        const spiceOpts = [['', '不加料'], ['herb', '迷迭香'], ['maple', '枫糖'], ['resin', '雪松脂'], ['night_shroom', '夜光灵菇'], ['ice_flower', '冰晶花']];
        if (kitchenSeasoning && !(state.bag[kitchenSeasoning] > 0)) kitchenSeasoning = '';
        spiceOpts.forEach(([sid, label]) => {
          const cnt = sid ? (state.bag[sid] || 0) : 1;
          const b = document.createElement('button');
          b.className = 'tab-pill' + (kitchenSeasoning === sid ? ' active' : '');
          b.style.cssText = 'padding:4px 9px;font-size:11.5px;';
          b.disabled = sid && cnt < 1;
          b.textContent = sid ? `${label}(×${cnt})` : label;
          b.onclick = () => { kitchenSeasoning = sid; openKitchenModal(tabId); };
          sBar.appendChild(b);
        });
        body.appendChild(sBar);
      }
      const grid = document.createElement('div');
      grid.className = 'card-grid';

      if (tabId === 'prep') {
        const preps = [
          { out: 'flour',  inId: 'wheat', desc: '在实木切配台将 1 份金穗小麦研磨成细腻《麦香面粉》，供石窑烘焙酥派与松饼。' },
          { out: 'butter', inId: 'milk',  desc: '将 1 瓶牧场鲜牛奶搅打提炼成《香浓黄油》，供铁锅香煎鲷鱼排增香。' }
        ];
        preps.forEach((pr) => {
          const outIt = ITEMS[pr.out], inIt = ITEMS[pr.inId];
          const haveIn = state.bag[pr.inId] || 0;
          const card = document.createElement('div');
          card.className = 'info-card';
          card.innerHTML = `
            <div>
              <div class="ic-top">
                <span class="ic-emoji">${outIt.icon}</span>
                <div>
                  <div class="ic-title">${outIt.name}（库存 ×${state.bag[pr.out] || 0}）</div>
                  <span class="ic-tag">🔪 备菜切配台 · 即时加工</span>
                </div>
              </div>
              <div class="ic-desc" style="margin-top:6px;">${pr.desc}</div>
            </div>
            <div>
              <div class="ic-reqs" style="margin-bottom:6px;">
                <span class="req-chip ${haveIn >= 1 ? 'ok' : 'miss'}">原料：${inIt.icon}${inIt.name} ${haveIn}/1</span>
              </div>
            </div>
          `;
          const btn = document.createElement('button');
          btn.className = 'card-btn';
          btn.disabled = haveIn < 1;
          btn.textContent='加工 · 4 秒';btn.onclick=()=>life.prep(pr);
          card.lastElementChild.appendChild(btn);
          grid.appendChild(card);
        });
        body.appendChild(grid);
        return;
      }

      COOK_RECIPES.filter((r) => (tabId === 'all' || r.station === tabId) && (!r.hidden || (life?.hasUnlockedRecipe && life.hasUnlockedRecipe(r.id)))).forEach((rec) => {
        const reqKLv = rec.reqKitchenLv || 1;
        const lockedByKitchen = kLv < reqKLv;
        const dish = ITEMS[rec.id];
        const stMeta = STATION_META[rec.station];
        const check = checkRecipeIngredients(rec);
        const nightPrice = Math.round(dish.sell * 1.5);
        const card = document.createElement('div');
        card.className = 'info-card' + (check.ok ? ' highlight' : '');
        card.innerHTML = `
          <div>
            <div class="ic-top">
              <span class="ic-emoji">${dish.icon}</span>
              <div>
                <div class="ic-title">${dish.name}</div>
                <span class="ic-tag">${stMeta.icon} ${stMeta.name}</span>
              </div>
            </div>
            <div class="ic-desc" style="margin-top:6px;">
              ${rec.logicDesc} · ${dish.buffName}<br>夜市价 ${nightPrice}
            </div>
          </div>
          <div>
            <div class="ic-reqs" style="margin-bottom:7px;">
              ${check.chips.map((c) => `<span class="req-chip ${c.ok ? 'ok' : 'miss'}">${c.text}</span>`).join('')}
            </div>
          </div>
        `;
        const btn = document.createElement('button');
        btn.className = 'card-btn';
        btn.disabled = lockedByKitchen || !check.ok;
        btn.textContent = lockedByKitchen ? `需升级厨房至 Lv.${reqKLv} 解锁` : (check.ok ? '开火 · ' + life.duration(rec) + ' 秒' : '食材不足');
        btn.onclick = () => beginLive3DCooking(rec);
        card.lastElementChild.appendChild(btn);
        grid.appendChild(card);
      });
      body.appendChild(grid);
    });
  }

  function beginLive3DCooking(rec) {
    if(state.mode!=='modal'||!checkRecipeIngredients(rec).ok)return;
    let spiceUsed = '';
    if (kitchenSeasoning) {
      const reqNeed = (rec.req && rec.req[kitchenSeasoning]) ? rec.req[kitchenSeasoning] : 0;
      if ((state.bag[kitchenSeasoning] || 0) >= reqNeed + 1) spiceUsed = kitchenSeasoning;
    }
    life.reserve(rec, spiceUsed);
    for (const [k, need] of Object.entries(rec.req || {})) state.bag[k] -= need;
    if (spiceUsed) state.bag[spiceUsed] -= 1;
    if (rec.autoFlour) {
      if ((state.bag.flour || 0) >= rec.autoFlour) state.bag.flour -= rec.autoFlour;
      else state.bag.wheat -= rec.autoFlour;
    }
    if (rec.autoButter) {
      if ((state.bag.butter || 0) >= rec.autoButter) state.bag.butter -= rec.autoButter;
      else state.bag.milk -= rec.autoButter;
    }

    closeModal();
    state.mode = 'cooking_3d';
    life.beginCook(rec);saveProgress();
    // Position Yangyang in front of the exact matching 3D Kitchen Station!
    let targetPos = world.kitchenRig.fryPos;
    if (rec.station === 'fry') {
      state.px = -5.2; state.pz = -42.0; state.yaw = -Math.PI * 0.5;
      targetPos = world.kitchenRig.fryPos;
    } else if (rec.station === 'soup') {
      state.px = -4.5; state.pz = -44.0; state.yaw = Math.PI;
      targetPos = world.kitchenRig.soupPos;
    } else {
      state.px = -1.8; state.pz = -44.0; state.yaw = Math.PI;
      targetPos = world.kitchenRig.bakePos;
    }
    state.py = world.getWalkHeight(state.px, state.pz);
    princess.root.position.set(state.px, state.py, state.pz);
    princess.root.rotation.y = state.yaw;

    // Widen QTE golden zone if wearing Royal Chef outfit or Sous-Chef 小桃 is hired!
    const wide = princess.getOutfitIndex() === 2 || isSousChefHired() || life?.fortune === 'cook' || (life?.getUpgrade && life.getUpgrade('kitchen') >= 2) || (life?.getChefLevel && life.getChefLevel() >= 3);
    cookLive.zoneMin = wide ? 22 : 30;
    cookLive.zoneMax = wide ? 78 : 70;
    elCookQteZone.style.left = `${cookLive.zoneMin}%`;
    elCookQteZone.style.width = `${cookLive.zoneMax - cookLive.zoneMin}%`;

    cookLive.active = true; cookLive.rec = rec; cookLive.phase = 'tossing'; cookLive.timer = 0;
    cookLive.stationTarget = targetPos.clone();

    const handStart = new THREE.Vector3(state.px, state.py + 1.05, state.pz);
    rec.tossModels.forEach((mId, idx) => {
      setTimeout(() => {
        if(!cookLive.active||cookLive.rec!==rec)return;
        princess.triggerAction('cheer', 0.42);
        AUDIO.playChop();
        launch3DPropArc(mId, handStart, cookLive.stationTarget, 0.44, 1.25, () => {
          AUDIO.playSizzle();
          spawnBurst(cookLive.stationTarget.x, cookLive.stationTarget.y + 0.15, cookLive.stationTarget.z, 0xffc857, 10, 0.8);
          spawnShockwave(cookLive.stationTarget.x, cookLive.stationTarget.y, cookLive.stationTarget.z, 0xffa63d, 1.3);
        });
      }, idx * 190);
    });

    setTimeout(() => {
      if (state.mode !== 'cooking_3d'||cookLive.rec!==rec) return;
      cookLive.phase = 'stirring'; cookLive.timer = 0;
      princess.setPoseMode('cooking_stir');
      elCookQteHud.classList.remove('hidden');
    }, rec.tossModels.length * 190 + 380);
  }

  function finishLive3DCooking() {
    if (state.mode !== 'cooking_3d' || cookLive.phase !== 'stirring') return;
    if(!life.serve())return;elCookQteHud.classList.add('hidden');
    cookLive.phase = 'done';

    const isPerfect=cookLive.perfect;
    const kLvNow = life?.getUpgrade ? life.getUpgrade('kitchen') : 1;
    const bonusBatch = kLvNow >= 3 && Math.random() < 0.35 ? 1 : 0;
    const qty = (isPerfect ? 2 : 1) + bonusBatch;
    const dishId = cookLive.rec.id;
    const dish = ITEMS[dishId];

    life.settle();addItem(dishId, qty);
    state.stats.cooked += 1;
    state.mood = Math.min(100, state.mood + 14);

    // Update 3D display dish on Kitchen Center Serving Counter!
    while (world.kitchenRig.servedDishSlot.children.length) {
      world.kitchenRig.servedDishSlot.remove(world.kitchenRig.servedDishSlot.children[0]);
    }
    world.kitchenRig.servedDishSlot.add(MODELS.createDish3D(dishId, 0.98));

    const stP = cookLive.stationTarget;
    spawnShockwave(stP.x, stP.y, stP.z, 0xffcf48, 3.2);
    spawnBurst(stP.x, stP.y + 0.4, stP.z, 0xffcf48, 22, 1.25, true);
    addCamShake(isPerfect ? 0.18 : 0.10);
    AUDIO.playFanfare();

    princess.setPoseMode('stand');
    state.yaw = 0; princess.root.rotation.y = 0;
    princess.triggerHoldShowcase(MODELS.createDish3D(dishId, 1.32), 1.5);
    spawnFloatingText(state.px, state.py + 1.9, state.pz, `${isPerfect ? '⭐三星臻品 ' : ''}${dish.icon}${dish.name} ×${qty}!`, isPerfect);

    life.cooked(isPerfect, dishId, qty);addXp(isPerfect?36:22);
    setTimeout(() => {
      cookLive.active = false;
      if (state.mode === 'cooking_3d') state.mode = 'play';
    }, 1450);
  }

  // =========================================================================
  // 3. ROYAL AQUARIUM COLLECTION & ROD UPGRADE (`🏛️ 皇家水族收藏馆`)
  // =========================================================================
  function getDailyAquariumDividend() {
    return state.aquariumFish.reduce((sum, fid) => sum + (ITEMS[fid]?.dailyDiv || 8), 0);
  }

  function openAquariumModal() {
    const allFishIds = Object.keys(ITEMS).filter((k) => ITEMS[k].cat === 'fish');
    const tabs = [
      { id: 'exhibit', label: `🏛️ 水族展馆 (${state.aquariumFish.length}/${allFishIds.length})` },
      { id: 'gear',    label: '🎣 渔具工坊（精工钓竿）' }
    ];
    openModal(`🏛️ 皇家水族收藏馆 · 每日门票分红 💰${getDailyAquariumDividend()}/天`, tabs, 'exhibit', (body, tabId) => {
      const grid = document.createElement('div');
      grid.className = 'card-grid';

      if (tabId === 'gear') {
        const card = document.createElement('div');
        card.className = 'info-card highlight';
        const hasCry = (state.bag.crystal || 0) >= 3;
        const hasWood = (state.bag.wood || 0) >= 4;
        const hasCoin = state.coins >= 120;
        card.innerHTML = `
          <div>
            <div class="ic-top">
              <span class="ic-emoji">🎣</span>
              <div>
                <div class="ic-title">精工星辉碳素钓竿</div>
                <span class="ic-tag">${state.rodUpgraded ? '✔ 已装备最高级钓竿' : '🔒 深海大鱼解锁必备'}</span>
              </div>
            </div>
            <div class="ic-desc" style="margin-top:7px;">
              升级后不仅咬钩速度提升 40%，更可在【古港深海礁石】钓起<strong>🌟星银皇鲑、🪼琉璃海月水母、👑黄金龙王鲷</strong>等深海珍稀水产！
            </div>
          </div>
          <div>
            ${state.rodUpgraded ? '' : `
              <div class="ic-reqs" style="margin-bottom:7px;">
                <span class="req-chip ${hasWood ? 'ok' : 'miss'}">🪵暖木 ${state.bag.wood || 0}/4</span>
                <span class="req-chip ${hasCry ? 'ok' : 'miss'}">💎紫晶矿 ${state.bag.crystal || 0}/3</span>
                <span class="req-chip ${hasCoin ? 'ok' : 'miss'}">💰 ${state.coins}/120</span>
              </div>
            `}
          </div>
        `;
        const btn = document.createElement('button');
        btn.className = 'card-btn';
        btn.disabled = state.rodUpgraded || !(hasCry && hasWood && hasCoin);
        btn.textContent = state.rodUpgraded ? '✔ 已升级精工星辉钓竿' : '🔨 立即升级精工钓竿';
        btn.onclick = () => {
          state.bag.wood -= 4; state.bag.crystal -= 3; state.coins -= 120;
          state.rodUpgraded = true;
          princess.setRodUpgraded(true);
          AUDIO.playFanfare();
          spawnShockwave(state.px, state.py, state.pz, 0x4ce8ff, 4.2);
          showToast('🎣 已升级【精工星辉钓竿】！现在可前往古港深海礁石垂钓珍稀大鱼！');
          addXp(45);
          openAquariumModal();
        };
        card.lastElementChild.appendChild(btn);
        grid.appendChild(card);
        body.appendChild(grid);
        return;
      }

      allFishIds.forEach((fid) => {
        const f = ITEMS[fid];
        const donated = state.aquariumFish.includes(fid);
        const inBag = state.bag[fid] || 0;
        const card = document.createElement('div');
        card.className = 'info-card' + (donated ? ' highlight' : '');
        card.innerHTML = `
          <div>
            <div class="ic-top">
              <span class="ic-emoji">${f.icon}</span>
              <div>
                <div class="ic-title">${f.name} ${inBag > 0 ? `(背包×${inBag})` : ''}</div>
                <span class="ic-tag">${donated ? `🏛️ 展缸游动中 · 分红+💰${f.dailyDiv}/天` : '未收藏'}</span>
              </div>
            </div>
            <div class="ic-desc" style="margin-top:6px;">
              <strong>出没：</strong>${f.spotName} · ${f.timeTag}${f.reqRod ? ' · 🔒精工钓竿' : ''}<br/>
              <strong>用途：</strong>${f.useText}
            </div>
          </div>
          <div></div>
        `;
        const btn = document.createElement('button');
        btn.className = 'card-btn' + (donated ? ' secondary' : '');
        if (donated) {
          btn.disabled = true;
          btn.textContent = `✔ 已入驻水族馆 (首收奖 💰${f.aquariumBonus} 已领)`;
        } else {
          btn.disabled = inBag <= 0;
          btn.textContent = inBag > 0 ? `🏛️ 捐献收藏（领首收奖 💰${f.aquariumBonus}）` : '背包暂无此鱼';
          btn.onclick = () => {
            state.bag[fid]--;
            state.aquariumFish.push(fid);
            state.coins += f.aquariumBonus;
            world.syncAquariumFishModels(state.aquariumFish);
            AUDIO.playFanfare();
            spawnShockwave(world.aquariumInfo.centerX, world.aquariumInfo.y + 0.5, world.aquariumInfo.centerZ, 0x4ce8ff, 5.0);
            showToast(`🏛️ 【${f.name}】已入驻皇家水族馆3D展缸！获得首收奖金 💰${f.aquariumBonus}`);
            addXp(40);
            openAquariumModal();
          };
        }
        card.lastElementChild.appendChild(btn);
        grid.appendChild(card);
      });
      body.appendChild(grid);
    });
  }

  // =========================================================================
  // 4. SEASIDE NIGHT TAVERN (`🍻 海风夜市小酒馆` — 18:00-06:00 1.5x Night Market!)
  // =========================================================================
  function openNightTavernModal() {
    const night = isNightTime();
    openModal(
      `🍻 海风夜市小酒馆 · ${night ? '🌙 夜市火热营业中（料理 1.5× 高价收购！）' : '☀️ 白昼备市期（18:00后开夜市享1.5倍高价）'}`,
      null, null,
      (body) => {
        const dishIds = Object.keys(ITEMS).filter((k) => ITEMS[k].cat === 'dish');
        const grid = document.createElement('div');
        grid.className = 'card-grid';

        dishIds.forEach((did) => {
          const d = ITEMS[did];
          const count = state.bag[did] || 0;
          const mult = (night ? 1.5 : 1.05) * getSellMultiplier();
          const price = Math.round(d.sell * mult);
          const card = document.createElement('div');
          card.className = 'info-card' + (count > 0 ? ' highlight' : '');
          card.innerHTML = `
            <div>
              <div class="ic-top">
                <span class="ic-emoji">${d.icon}</span>
                <div>
                  <div class="ic-title">${d.name}（库存 ×${count}）</div>
                  <span class="ic-tag">${night ? `🌙 夜市热卖价 💰${price}/份` : `白昼收购价 💰${price}/份`}</span>
                </div>
              </div>
              <div class="ic-desc" style="margin-top:6px;">${d.useText}</div>
            </div>
            <div></div>
          `;
          const btn = document.createElement('button');
          btn.className = 'card-btn';
          btn.disabled = count <= 0;
          btn.textContent = count > 0 ? `🍻 上桌招待食客 (+💰${price})` : '去庄园厨房烹饪此菜';
          btn.onclick = () => {
            state.bag[did]--;
            const spiced = life?.consumeSeasoned && life.consumeSeasoned(did);
            const finalPay = spiced ? Math.round(price * 1.3) : price;
            state.coins += finalPay;
            if (night) state.stats.tavernSold += 1;
            AUDIO.playCoin();
            spawnFloatingText(state.px, state.py + 1.8, state.pz, `🍻 ${spiced ? '★秘制赞不绝口 ' : '食客好评 '}+💰${finalPay}!`, night || spiced);
            addXp(night ? 24 : 12);
            openNightTavernModal();
          };
          card.lastElementChild.appendChild(btn);
          grid.appendChild(card);
        });
        body.appendChild(grid);
      }
    );
  }

  // =========================================================================
  // 5. SERVANT RECRUITMENT (`👥 佣人`) & PET SHOP (`🐾 宠物`)
  // =========================================================================
  function openServantsModal(){life.watch.roster('work')}
  function openPetShopModal() {
    openModal(`🐾 团团的萌宠培育小栈 · 金币 💰${state.coins}`, null, null, (body) => {
      const grid = document.createElement('div');
      grid.className = 'card-grid';

      pets.forEach((pet) => {
        const owned = state.ownedPets.includes(pet.id);
        const active = state.activePetId === pet.id;
        const card = document.createElement('div');
        card.className = 'info-card' + (active ? ' highlight' : '');
        card.innerHTML = `
          <div>
            <div class="ic-top">
              <span class="ic-emoji">${pet.icon}</span>
              <div>
                <div class="ic-title">${pet.name}</div>
                <span class="ic-tag">${active ? '✨ 当前贴身跟随中' : owned ? '✔ 已领养' : `领养费 💰${pet.cost}`}</span>
              </div>
            </div>
            <div class="ic-desc" style="margin-top:7px;"><strong>专属能力：</strong>${pet.perk}</div>
          </div>
          <div></div>
        `;
        const btn = document.createElement('button');
        btn.className = 'card-btn' + (active ? ' secondary' : '');
        if (!owned) {
          btn.disabled = state.coins < pet.cost;
          btn.textContent = state.coins >= pet.cost ? `🐾 购买领养（💰${pet.cost}）` : `金币不足（需 💰${pet.cost}）`;
          btn.onclick = () => {
            state.coins -= pet.cost;
            state.ownedPets.push(pet.id);
            state.activePetId = pet.id;
            pet.happyTimer = 1.6;
            AUDIO.playFanfare();
            spawnShockwave(pet.x, world.getWalkHeight(pet.x, pet.z), pet.z, 0xff85b8, 3.5);
            showToast(`🐾 成功领养【${pet.name}】！现已贴身跟随并激活专属能力！`);
            addXp(40);
            openPetShopModal();
          };
        } else {
          btn.textContent = active ? (pet.id === 'fox' ? '🦊 点击立刻骑乘出发！' : '✔ 正在跟随主人') : '🐾 切换为当前跟随伙伴';
          btn.onclick = () => {
            if (active && pet.id === 'fox') {
              closeModal();
              toggleFoxMount(true);
              return;
            }
            if (state.mounted) toggleFoxMount(false);
            state.activePetId = pet.id;
            AUDIO.playCatchFirefly();
            showToast(`🐾 已切换【${pet.name}】跟随同行！`);
            saveProgress();
            openPetShopModal();
          };
        }
        card.lastElementChild.appendChild(btn);
        grid.appendChild(card);
      });
      body.appendChild(grid);
    });
  }

  // =========================================================================
  // 6. HARBOR & AGRONOMIST MARKETS + CATEGORIZED BACKPACK + 5-TAB HANDBOOK!
  // =========================================================================
  function openMarketModal(shopType,section="buy") {
    const isAgro = shopType === 'agronomist';
    const title = isAgro ? `🌱 青禾的森语农艺良种店 · 💰${state.coins}` : `⚓ 奥文船长的晨曦港商行 · 💰${state.coins}`;
    const tabs = [
      { id: 'buy',  label: isAgro ? '🌱 购买水田/花圃良种' : '🛒 采购旱地种子与食材补给' },
      { id: 'sell', label: '💰 出售背包农渔特产' }
    ];
    openModal(title, tabs, section, (body, tabId) => {
      const grid = document.createElement('div');
      grid.className = 'card-grid';

      if (tabId === 'buy') {
        const goods = isAgro
          ? [
              { id: 'seed_rice' }, { id: 'seed_lotus' },
              { id: 'seed_cotton' }, { id: 'seed_herb' }, { id: 'seed_tulip' }
            ]
          : [
              { id: 'seed_wheat' }, { id: 'seed_tomato' }, { id: 'seed_pumpkin' }, { id: 'seed_berry' },
              { id: 'milk', customBuy: 32 }, { id: 'herb', customBuy: 30 }, { id: 'cotton', customBuy: 32 },
              { special: 'flask', name: '提灯火油瓶', icon: '🏮', cost: 8, desc: '按 [1] 随时补充提灯火油，用于点亮全岛引航星灯。' }
            ];

        goods.forEach((g) => {
          if (g.special === 'flask') {
            const card = document.createElement('div');
            card.className = 'info-card';
            card.innerHTML = `
              <div>
                <div class="ic-top"><span class="ic-emoji">🏮</span><div><div class="ic-title">提灯火油瓶 (拥有×${state.flasks})</div><span class="ic-tag">掌灯消耗品</span></div></div>
                <div class="ic-desc" style="margin-top:6px;">${g.desc}</div>
              </div>
              <div></div>
            `;
            const btn = document.createElement('button');
            btn.className = 'card-btn';
            btn.disabled = state.coins < g.cost;
            btn.textContent = `购买 1 瓶（💰${g.cost}）`;
            btn.onclick = () => { state.coins -= g.cost; state.flasks++; AUDIO.playTrade(); saveProgress(); openMarketModal(shopType,tabId); };
            card.lastElementChild.appendChild(btn);
            grid.appendChild(card);
            return;
          }
          const it = ITEMS[g.id];
          const cost = g.customBuy || it.buy || 10;
          const card = document.createElement('div');
          card.className = 'info-card';
          card.innerHTML = `
            <div>
              <div class="ic-top">
                <span class="ic-emoji">${it.icon}</span>
                <div>
                  <div class="ic-title">${it.name} (背包×${state.bag[g.id] || 0})</div>
                  <span class="ic-tag">${it.soil ? SOIL_NAMES[it.soil] : '厨房/织坊补给'}</span>
                </div>
              </div>
              <div class="ic-desc" style="margin-top:6px;">${it.useText}</div>
            </div>
            <div></div>
          `;
          const btn = document.createElement('button');
          btn.className = 'card-btn';
          btn.disabled = state.coins < cost;
          btn.textContent = `购买 1 份（💰${cost}）`;
          btn.onclick = () => { state.coins -= cost; addItem(g.id, 1); AUDIO.playTrade(); saveProgress(); openMarketModal(shopType,tabId); };
          card.lastElementChild.appendChild(btn);
          grid.appendChild(card);
        });
      } else {
        const sellMult = getSellMultiplier();
        const ownedKeys = Object.keys(state.bag).filter((k) => (state.bag[k] || 0) > 0 && ITEMS[k] && ITEMS[k].cat !== 'seed');
        if (!ownedKeys.length) {
          body.innerHTML = `<div style="padding:24px;text-align:center;color:#d6c8b4;">背包中暂无可出售的农渔产品或料理</div>`;
          return;
        }
        ownedKeys.forEach((k) => {
          const it = ITEMS[k];
          const unitPrice = Math.round(it.sell * sellMult);
          const needAq = it.cat === 'fish' && !state.aquariumFish.includes(k);
          const card = document.createElement('div');
          card.className = 'info-card';
          card.innerHTML = `
            <div>
              <div class="ic-top">
                <span class="ic-emoji">${it.icon}</span>
                <div>
                  <div class="ic-title">${it.name} ×${state.bag[k]}</div>
                  <span class="ic-tag">${needAq ? '🏛️ 皇家水族馆尚未收藏！' : `收购单价 💰${unitPrice}`}</span>
                </div>
              </div>
              <div class="ic-desc" style="margin-top:6px;">${it.useText}</div>
            </div>
            <div></div>
          `;
          const btn = document.createElement('button');
          btn.className = 'card-btn';
          btn.textContent = `卖出 1 份 (+💰${unitPrice})`;
          btn.onclick = () => {
            state.bag[k]--;
            state.coins += unitPrice;
            AUDIO.playCoin();
            saveProgress();
            openMarketModal(shopType,tabId);
          };
          card.lastElementChild.appendChild(btn);
          grid.appendChild(card);
        });
      }
      body.appendChild(grid);
    });
  }

  function openBackpackModal(defaultTab){life.bag(defaultTab)}

  // 5-TAB ILLUSTRATED ISLAND HANDBOOK (`📖 手账 [J]`)
  function openHandbookModal(defaultTab) {
    const tabs = [
      { id: 'ach',   label: `🏆 主线与成就 (${state.unlockedAchievements.length}/${ACHIEVEMENTS.length})` },
      { id: 'fish',  label: `🐟 钓鱼与收藏图鉴 (${state.aquariumFish.length}/8)` },
      { id: 'crops', label: '🌾 分区种植与畜牧指南' },
      { id: 'cook',  label: '🍳 厨房食谱' },
      { id: 'roles', label: '👥 昼夜玩法与NPC分工' }
    ];
    openModal('海岛图鉴', tabs, defaultTab || 'ach', (body, tabId) => {
      const grid = document.createElement('div');
      grid.className = 'card-grid';

      if (tabId === 'ach') {
        ACHIEVEMENTS.forEach((a) => {
          const done = state.unlockedAchievements.includes(a.id);
          const card = document.createElement('div');
          card.className = 'info-card' + (done ? ' highlight' : '');
          card.innerHTML = `
            <div class="ic-top">
              <span class="ic-emoji">${a.icon}</span>
              <div>
                <div class="ic-title">${a.name}</div>
                <span class="ic-tag">${done ? `✔ 已达成 (+💰${a.reward})` : `待达成 · 奖励 💰${a.reward}`}</span>
              </div>
            </div>
            <div class="ic-desc">${a.desc}（达成成就可用于解锁下一片海岛版图！）</div>
          `;
          grid.appendChild(card);
        });
      } else if (tabId === 'fish') {
        Object.keys(ITEMS).filter((k) => ITEMS[k].cat === 'fish').forEach((fid) => {
          const f = ITEMS[fid];
          const donated = state.aquariumFish.includes(fid);
          const card = document.createElement('div');
          card.className = 'info-card' + (donated ? ' highlight' : '');
          card.innerHTML = `
            <div class="ic-top">
              <span class="ic-emoji">${f.icon}</span>
              <div>
                <div class="ic-title">${f.name}</div>
                <span class="ic-tag">${donated ? '🏛️ 水族馆已收藏' : '🏛️ 可捐献水族馆收藏'}</span>
              </div>
            </div>
            <div class="ic-desc">
              <strong>钓点：</strong>${f.spotName}<br/>
              <strong>时段：</strong>${f.timeTag}<br/>
              <strong>钓竿：</strong>${f.reqRod ? '🔒 需升级【精工星辉钓竿】' : '✔ 普通初始钓竿即可'}<br/>
              <strong>用途：</strong>${f.useText}
            </div>
          `;
          grid.appendChild(card);
        });
      } else if (tabId === 'crops') {
        ['wheat', 'tomato', 'pumpkin', 'berry', 'rice', 'lotus', 'cotton', 'herb', 'tulip', 'egg', 'milk', 'night_shroom'].forEach((cid) => {
          const c = ITEMS[cid];
          const seedKey = 'seed_' + cid;
          const soilStr = ITEMS[seedKey] ? SOIL_NAMES[ITEMS[seedKey].soil] : c.source;
          const card = document.createElement('div');
          card.className = 'info-card';
          card.innerHTML = `
            <div class="ic-top">
              <span class="ic-emoji">${c.icon}</span>
              <div>
                <div class="ic-title">${c.name}</div>
                <span class="ic-tag">${soilStr}</span>
              </div>
            </div>
            <div class="ic-desc"><strong>具体用途：</strong>${c.useText}</div>
          `;
          grid.appendChild(card);
        });
      } else if (tabId === 'cook') {
        COOK_RECIPES.forEach((rec) => {
          const d = ITEMS[rec.id];
          const st = STATION_META[rec.station];
          const card = document.createElement('div');
          card.className = 'info-card';
          card.innerHTML = `
            <div class="ic-top">
              <span class="ic-emoji">${d.icon}</span>
              <div>
                <div class="ic-title">${d.name}</div>
                <span class="ic-tag">${st.icon} ${st.name} · 夜市💰${Math.round(d.sell * 1.5)}</span>
              </div>
            </div>
            <div class="ic-desc">
              ${rec.logicDesc}<br/>
              <span style="color:#9ef2c4;">${d.buffName}</span>
            </div>
          `;
          grid.appendChild(card);
        });
      } else {
        const guides = [
          { icon: '☀️', title: '白昼时段 (06:00 - 18:00)', tag: '农牧·建设·日光鱼类', desc: '农田受阳光滋养生长加快35%；鸡舍产鸡蛋、奶牛棚产鲜奶；浅湾出没青斑海鲈，森语荷塘出没收藏级赤金锦鲤。' },
          { icon: '🌙', title: '星夜时段 (18:00 - 06:00)', tag: '夜钓·夜市酒馆·灵菇萤火', desc: '荷塘与古港深海出没【月光晶虾、星银皇鲑、琉璃水母】；林间长出【夜光灵菇】与飞舞萤火虫；【海风酒馆夜市】开张，售卖料理享 1.5 倍高额金币！' },
          { icon: '🎩', title: '总管·顾伯 & 营造大匠·言初', tag: '晨曦家园湾常驻', desc: '顾伯负责主线指引与招募4类自动干活的庄园佣人；言初负责桥梁版图扩建与家园自由建造。' },
          { icon: '🐾', title: '培育师·团团 & 船长·奥文', tag: '萌宠领养 & 港务贸易', desc: '找团团可购买灵狐(可骑乘)、招财猫、牧羊柴犬、星夜雪鸮4种技能萌宠；找奥文船长买卖旱地种子与补给。' },
          { icon: '🌱', title: '农艺师·青禾 & 馆长·博雅 & 星澜', tag: '扩建区域专属NPC', desc: '解锁森语农庄后找青禾买水田香米与香草花种；解锁古港后找博雅捐鱼进水族馆、升级精工钓竿；解锁北境后协助星澜重燃大灯塔！' }
        ];
        guides.forEach((g) => {
          const card = document.createElement('div');
          card.className = 'info-card highlight';
          card.innerHTML = `
            <div class="ic-top"><span class="ic-emoji">${g.icon}</span><div><div class="ic-title">${g.title}</div><span class="ic-tag">${g.tag}</span></div></div>
            <div class="ic-desc">${g.desc}</div>
          `;
          grid.appendChild(card);
        });
      }
      body.appendChild(grid);
    });
  }

  // =========================================================================
  // ZONE-AWARE PLANTING DOCK, TAILOR DOCK & HOMESTEAD SANDBOX BUILD DOCK
  // =========================================================================
  const elSeedDock = document.getElementById('seed-dock');
  const elSeedTitle = document.getElementById('seed-dock-title');
  const elSeedCards = document.getElementById('seed-cards');

  function openSeedStrip(plot) {
    closeAllDocks();
    state.mode = 'planting_strip';
    state.activePlot = plot;
    keys.clear();

    const sType = plot.soilType || 'dryland';
    elSeedTitle.textContent = `${SOIL_NAMES[sType]} · 选择适宜种子（没种子也可直接用金币播种）`;
    elSeedCards.innerHTML = '';

    const matchingSeeds = Object.keys(ITEMS).filter((k) => ITEMS[k].cat === 'seed' && ITEMS[k].soil === sType);
    matchingSeeds.forEach((sid, idx) => {
      const it = ITEMS[sid];
      const cropIt = ITEMS[it.crop];
      const owned = state.bag[sid] || 0;
      const card = document.createElement('div');
      card.className = 'dock-card';
      card.innerHTML = `
        <div class="dc-key">${idx + 1}</div>
        <div class="dc-icon">${cropIt.icon}</div>
        <div class="dc-title">${cropIt.name}</div>
        <div class="dc-sub">${owned > 0 ? `背包种子 ×${owned}` : `直接购种 💰${it.buy}`}</div>
        <div class="dc-buff">${cropIt.useText.slice(0, 18)}…</div>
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
    else { showToast(`💰 购种需 ${it.buy} 金币`); return; }

    closeAllDocks();
    state.mode = 'play';

    const targets = [plot];
    if (princess.getOutfitIndex() === 1 || state.level >= 2) {
      world.farmPlots.forEach((p) => {
        if (p !== plot && p.active && p.soilType === plot.soilType && p.stage === 0 && Math.hypot(p.x - plot.x, p.z - plot.z) <= 3.4) {
          if ((state.bag[sid] || 0) > 0) { state.bag[sid]--; targets.push(p); }
        }
      });
    }

    princess.triggerAction('water', 0.82);
    AUDIO.playCatchFirefly();
    const startV = new THREE.Vector3(state.px, state.py + 0.95, state.pz);
    targets.forEach((tp) => {
      launch3DPropArc(it.crop, startV, new THREE.Vector3(tp.x, tp.y + 0.25, tp.z), 0.32, 0.85, () => {
        tp.cropType = it.crop; tp.stage = 1; tp.watered = true; tp.growTimer = 0;
        world.refreshPlotVisual(tp);
        spawnBurst(tp.x, tp.y + 0.35, tp.z, 0x5cd6ff, 10, 0.8);
      });
    });
    addXp(8 * targets.length);
  }

  const elTailorDock = document.getElementById('tailor-dock');
  const elTailorCards = document.getElementById('tailor-cards');
  const tailorLive = { active: false, ribbons: [] };

  function openTailorDock() {
    state.yaw=0;
    closeAllDocks();
    if (state.mounted) toggleFoxMount(false);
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
          if ((state.bag[k] || 0) < n) canCraft = false;
          reqStr.push(`${ITEMS[k].icon}${n}`);
        }
        if (rec.reqAnyFish) {
          if (countAnyFish() < rec.reqAnyFish) canCraft = false;
          reqStr.push(`🐟${rec.reqAnyFish}`);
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
        <div class="dc-sub">${owned ? (wearing ? '✨ 当前穿着' : '✔ 点击换装') : reqStr.join(' ')}</div>
        <div class="dc-buff">${rec.perk}</div>
      `;
      card.onclick = () => {
        if (owned) {
          princess.setOutfit(rec.idx);
          princess.triggerAction('twirl', 0.95);
          AUDIO.playCatchFirefly();
          spawnShockwave(state.px, state.py, state.pz, 0xff9ec8, 2.6);
          showToast(`👗 已换上【${rec.name}】：${rec.perk}`);
          saveProgress();
          closeAllDocks();
          state.mode = 'play';
          return;
        }
        if (!canCraft) { showToast(`织造需：${reqStr.join(' ')}`); return; }
        for (const [k, n] of Object.entries(rec.cost)) state.bag[k] -= n;
        if (rec.reqAnyFish) consumeOneFish();
        if (rec.coins) state.coins -= rec.coins;

        elTailorDock.classList.add('hidden');
        state.mode = 'tailoring_3d';
        tailorLive.active = true;
        princess.setPoseMode('tailor_spin');
        tailorLive.ribbons = [0xff7eb3, 0xffcf5c, 0x62d8ff].map((col, i) => {
          const torus = new THREE.Mesh(
            new THREE.TorusGeometry(0.66, 0.03, 8, 28, Math.PI * 1.35),
            new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.85 })
          );
          torus.position.set(state.px, state.py + 0.5 + i * 0.34, state.pz);
          torus.rotation.x = Math.PI * 0.42 + i * 0.2;
          scene.add(torus);
          return torus;
        });

        setTimeout(() => {
          tailorLive.ribbons.forEach((r) => { scene.remove(r); r.geometry.dispose(); r.material.dispose(); });
          tailorLive.ribbons = [];
          tailorLive.active = false;
          state.unlockedOutfits.push(rec.idx);
          princess.setPoseMode('stand');
          princess.setOutfit(rec.idx);
          princess.triggerAction('twirl', 1.15);
          AUDIO.playFanfare();
          spawnShockwave(state.px, state.py, state.pz, 0xff85b8, 4.4);
          showToast(`👑 成功织造并换上【${rec.name}】！`);
          addXp(45);
          state.mode = 'play';
        }, 1350);
      };
      elTailorCards.appendChild(card);
    });
    elTailorDock.classList.remove('hidden');
  }

  // Homestead Build Mode [F]
  const elBuildDock = document.getElementById('build-dock');
  const elBuildCards = document.getElementById('build-cards');
  const elBtnBuild = document.getElementById('btn-build');

  const buildCursor = new THREE.Group();
  buildCursor.visible = false;
  const cursorRing = new THREE.Mesh(
    new THREE.RingGeometry(0.85, 1.06, 32),
    new THREE.MeshBasicMaterial({ color: 0x62f2a8, transparent: true, opacity: 0.78, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  cursorRing.rotation.x = -Math.PI * 0.5; cursorRing.position.y = 0.08;
  buildCursor.add(cursorRing);
  const cursorPreviewSlot = new THREE.Group();
  buildCursor.add(cursorPreviewSlot);
  scene.add(buildCursor);

  function refreshBuildPreviewMesh() {
    while (cursorPreviewSlot.children.length) cursorPreviewSlot.remove(cursorPreviewSlot.children[0]);
    const k = state.buildSelected;
    let m = null;
    if (k === 'sprinkler') m = MODELS.createSprinklerTower3D(0.95);
    else if (k === 'bench') m = MODELS.createBench3D(0.95);
    else if (k === 'firework') m = MODELS.createFireworkTube3D(0.95);
    else if (k === 'plot') m = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.2, 1.75), new THREE.MeshBasicMaterial({ color: 0x7ef2a8, transparent: true, opacity: 0.55 }));
    else if (k === 'lantern') m = MODELS.createSkyLantern3D(1.1);
    else if (k === 'heater') m = MODELS.createHeater3D(0.95);
    else if (k === 'swing') m = MODELS.createSwing3D(0.95);
    else if (k === 'turret') m = MODELS.createTurret3D(0.95);
    else if (k === 'observatory') m = MODELS.createObservatory3D(0.95);
    else if (k === 'arch') m = MODELS.createArch3D(0.95);
    else m = MODELS.createTulip3D(1.8);
    cursorPreviewSlot.add(m);
  }

  function openBuildDock() {
    if(life?.watch.wet)return;
    if(Math.abs(state.px)>48||Math.abs(state.pz)>54)return showToast('回到家园再建造吧');
    if (state.mode === 'building') { closeAllDocks(); state.mode = 'play'; return; }
    if(state.mounted)toggleFoxMount(false);closeAllDocks();
    state.mode = 'building';
    elBtnBuild.classList.add('active-toggle');
    state.cursorX = state.px + Math.sin(state.yaw) * 2.5;
    state.cursorZ = state.pz + Math.cos(state.yaw) * 2.5;
    refreshBuildPreviewMesh();
    buildCursor.visible = true;
    renderBuildCards();
    elBuildDock.classList.remove('hidden');
  }

  function canAffordSandbox(b) {
    return state.coins >= (b.cost || 0)
      && (state.bag.wood || 0) >= (b.wood || 0)
      && (state.bag.crystal || 0) >= (b.crystal || 0)
      && (state.bag.pearl || 0) >= (b.pearl || 0)
      && (state.bag.bloom || 0) >= (b.bloom || 0);
  }
  function sandboxCostLabel(b) {
    const parts = [`💰${b.cost}`, `🪵${b.wood}`];
    if (b.crystal) parts.push(`💎${b.crystal}`);
    if (b.pearl) parts.push(`🦪${b.pearl}`);
    if (b.bloom) parts.push(`🌸${b.bloom}`);
    return parts.join(' ');
  }
  function renderBuildCards() {
    elBuildCards.innerHTML = '';
    SANDBOX_CATALOG.forEach((b, idx) => {
      const sel = state.buildSelected === b.kind;
      const can = canAffordSandbox(b);
      const card = document.createElement('div');
      card.className = 'dock-card' + (sel ? ' active-wear' : '') + (!can ? ' disabled' : '');
      card.innerHTML = `
        <div class="dc-key">${idx < 9 ? idx + 1 : ''}</div>
        <div class="dc-icon">${b.icon}</div>
        <div class="dc-title">${b.name}</div>
        <div class="dc-sub">${sandboxCostLabel(b)}</div>
        <div class="dc-buff">${b.tag}</div>
      `;
      card.onclick = () => { state.buildSelected = b.kind; refreshBuildPreviewMesh(); renderBuildCards(); };
      elBuildCards.appendChild(card);
    });
  }

  function confirmPlaceSandboxItem() {
    if (state.mode !== 'building') return;
    const itemDef = SANDBOX_CATALOG.find((x) => x.kind === state.buildSelected);
    if (!itemDef) return;
    if(Math.abs(state.cursorX)>47||Math.abs(state.cursorZ)>52||Math.hypot(state.px-state.cursorX,state.pz-state.cursorZ)>24)return showToast('请在主岛已解锁区域内建造');
    if(world.placedSandboxItems.some(o=>Math.hypot(o.x-state.cursorX,o.z-state.cursorZ)<1.25)||world.farmPlots.some(o=>Math.hypot(o.x-state.cursorX,o.z-state.cursorZ)<1.7))return showToast('这里太挤了');
    const wy = world.getWalkHeight(state.cursorX, state.cursorZ);
    if (wy < 0.35) { showToast('🌊 请放置在已解锁的陆地草坪或城堡庭院上'); return; }
    if (!canAffordSandbox(itemDef)) {
      showToast(`建材不足，需要：${sandboxCostLabel(itemDef)}`);
      return;
    }
    state.coins -= itemDef.cost;
    state.bag.wood -= itemDef.wood;
    if (itemDef.crystal) state.bag.crystal -= itemDef.crystal;
    if (itemDef.pearl) state.bag.pearl -= itemDef.pearl;
    if (itemDef.bloom) state.bag.bloom -= itemDef.bloom;
    world.placeSandboxObject(itemDef.kind, state.cursorX, state.cursorZ, state.buildRotY);
    state.stats.built += 1;
    updateLitCount();
    AUDIO.playBoing();
    spawnShockwave(state.cursorX, wy, state.cursorZ, 0x6ef2a8, 2.6);
    spawnBurst(state.cursorX, wy + 0.6, state.cursorZ, 0xffd257, 14, 1.0, true);
    spawnFloatingText(state.cursorX, wy + 1.4, state.cursorZ, `${itemDef.icon} 已建造${itemDef.name}!`, true);
    addXp(18);
    renderBuildCards();
    saveProgress();
  }

  function deleteNearestSandboxItem() {
    const tx = state.mode === 'building' ? state.cursorX : state.px;
    const tz = state.mode === 'building' ? state.cursorZ : state.pz;
    const rem = world.removeNearestSandboxObject(tx, tz, 3.2);
    if (!rem) { showToast('附近没有自建设施可拆除'); return; }
    const def = SANDBOX_CATALOG.find((x) => x.kind === rem.kind);
    const refund=Math.floor((def?.cost||0)*7/10),reclaimed=Math.floor((def?.wood||0)*7/10);
    state.coins+=refund;if(reclaimed)addItem('wood',reclaimed);
    updateLitCount();
    AUDIO.playCoin();
    spawnFloatingText(rem.x, rem.y + 1.2, rem.z, `回收 +${refund} 金 · 暖木 ×${reclaimed}`, false);
    renderBuildCards();
    saveProgress();
  }

  function closeAllDocks() {
    elSeedDock.classList.add('hidden');
    elTailorDock.classList.add('hidden');
    elBuildDock.classList.add('hidden');
    elCookQteHud.classList.add('hidden');
    elModal.classList.add('hidden');
    elBtnBuild.classList.remove('active-toggle');
    buildCursor.visible = false;
  }

  // =========================================================================
  // 3D WORLD NAMETAGS FOR NPCS, WORKING SERVANTS & EXPANSION GATES!
  // =========================================================================
  const ORDER_POOL = ['tomato', 'pumpkin', 'egg', 'fish_bream', 'fish_bass', 'dish_tomato_egg', 'dish_fish_soup', 'dish_apple_pie'];
  villagers.forEach((v,i)=>v.order={itemId:ORDER_POOL[i%ORDER_POOL.length],bonusMult:2.1});

  const gateTagMap = {};
  REGION_DEFS.filter((r) => r.id !== 'region_home').forEach((r) => {
    const dom = document.createElement('div');
    dom.className = 'gate-world-tag';
    dom.onclick = () => openRegionMapModal();
    worldTagLayer.appendChild(dom);
    gateTagMap[r.id] = dom;
  });

  function refreshVillagerOrderDom(){}

  function deliverVillagerOrder(v) {
    const wantId = v.order.itemId;
    if ((state.bag[wantId] || 0) <= 0) return false;
    state.bag[wantId]--;
    state.orderStreak += 1;
    state.stats.orders += 1;
    const it = ITEMS[wantId];
    const pay = Math.round(it.sell * v.order.bonusMult * getSellMultiplier());

    state.coins+=pay;
    v.order.itemId = ORDER_POOL[Math.floor(Math.random()*ORDER_POOL.length)];
    addXp(30);
    princess.triggerAction('wave', 0.9);
    launch3DPropArc(wantId, new THREE.Vector3(state.px, state.py + 1.0, state.pz), new THREE.Vector3(v.x, v.y + 1.0, v.z), 0.38, 0.95, () => {
      v.hopTimer = 1.1;
      AUDIO.playFanfare();
      spawnShockwave(v.x, v.y, v.z, 0xffcf48, 3.2);
      spawnBurst(v.x, v.y + 1.2, v.z, 0xff7eb3, 18, 1.0, true);

      spawnFloatingText(v.x, v.y + 1.8, v.z, `💖 完成${v.name}心愿 +💰${pay}`, true);

      villagers.forEach(refreshVillagerOrderDom);
    });
    return true;
  }

  function interactVillager(npc){ life.talk(npc); }
  function service(npc){
    if (npc.role === 'steward') openServantsModal();
    else if (npc.role === 'carpenter') openRegionMapModal();
    else if (npc.role === 'pet_shop') openPetShopModal();
    else if (npc.role === 'dock_trader') openMarketModal('captain');
    else if (npc.role === 'agronomist') openMarketModal('agronomist');
    else if (npc.role === 'curator') openAquariumModal();
    else if (npc.role === 'lighthouse_keeper') tryRestoreGrandLighthouse();
  }

  function tryRestoreGrandLighthouse() {
    if (state.lighthouseRestored) {
      launchFirework(30.5, 13.0, -34.5);
      spawnSkyLantern(29.0, 6.0, -33.0);
      showToast('🗼 百年观星大灯塔正璀璨闪耀，全岛售卖收益永久 +25%！');
      return;
    }
    const hasCry = (state.bag.crystal || 0) >= 4;
    const hasFlask = state.flasks >= 2;
    if (!hasCry || !hasFlask) {
      showToast(`🗼 重燃百年观星大灯塔需：💎紫晶矿×4(当前${state.bag.crystal || 0}) + 🏮火油瓶×2(当前${state.flasks})`);
      return;
    }
    state.bag.crystal -= 4;
    state.flasks -= 2;
    state.lighthouseRestored = true;
    world.setLighthouseRestored(true);
    AUDIO.playFanfare();
    addCamShake(0.28);
    for (let i = 0; i < 4; i++) {
      setTimeout(() => {
        launchFirework(30.5 + (i - 1.5) * 3, 12.0, -34.5);
        spawnSkyLantern(28.0 + i * 1.5, 5.5, -32.5);
      }, i * 260);
    }
    spawnShockwave(30.5, 4.0, -34.5, 0xffd24c, 9.0);
    showToast('🎊 百年观星大灯塔重燃光芒！全岛永久贸易收益 +25%，达成终章荣耀！');
    addXp(120);
    evaluateAchievements();
    saveProgress();
  }

  // =========================================================================
  // FARMING, RANCHING (EGGS/MILK), MINING, NIGHT SHROOMS & FISHING!
  // =========================================================================
  function harvestSinglePlot(p, byServant) {
    const cType = p.cropType;
    if (!cType) return;
    p.cropType = null; p.stage = 0; p.watered = p.soilType === 'paddy'; p.growTimer = 0;
    world.refreshPlotVisual(p);
    state.stats.harvested += 1;
    const isCrit = !byServant && Math.random() < getHarvestCritChance();
    const qty = isCrit ? 4 : 2;
    if (byServant) {
      addItem(cType, 2);
      spawnBurst(p.x, p.y + 0.4, p.z, 0x7ef2a8, 8, 0.7);
      spawnFloatingText(p.x, p.y + 1.2, p.z, `👩‍🌾 农夫收菜 +2${ITEMS[cType].icon}`, false);
      evaluateAchievements();
    } else {
      spawnLootDrops(p.x, p.y + 0.3, p.z, cType, qty, isCrit);
      addXp(14);
    }
  }

  function interactFarmPlot(plot) {
    if (plot.stage === 0) {
      openSeedStrip(plot);
    } else if (plot.stage < 3 && !plot.watered) {
      const radius = (princess.getOutfitIndex() === 1 || state.level >= 2) ? 3.8 : 1.3;
      world.farmPlots.forEach((p) => {
        if (p.active && p.cropType && p.stage < 3 && !p.watered && Math.hypot(p.x - plot.x, p.z - plot.z) <= radius) {
          p.watered = true; world.refreshPlotVisual(p);
          spawnBurst(p.x, p.y + 0.45, p.z, 0x5cd6ff, 10, 0.8);
        }
      });
      princess.triggerAction('water', 0.82);
      AUDIO.playTrade();
      spawnShockwave(plot.x, plot.y, plot.z, 0x5cd6ff, radius);
    } else if (plot.stage === 3) {
      princess.triggerAction('cheer', 0.72);
      AUDIO.playLightLantern();
      harvestSinglePlot(plot, false);
    }
  }

  function interactChickenCoop() {
    const coop = world.chickenCoop;
    if (coop.eggReady) {
      coop.eggReady = false; coop.fed=false;
      coop.eggBasket.visible = false;
      coop.timer = 45.0;
      state.stats.ranched += 1;
      const bonus = state.activePetId === 'dog' && Math.random() < 0.45 ? 1 : 0;
      princess.triggerAction('cheer', 0.75);
      AUDIO.playCatchFirefly();
      const cLv = life?.getUpgrade ? life.getUpgrade('coop') : 1;
      spawnLootDrops(coop.x, coop.y + 0.5, coop.z, 'egg', cLv * 2 + bonus, bonus > 0 || cLv > 1);
      addXp(18);
    } else if (coop.fed) {
      showToast('已投喂，约 '+Math.ceil(coop.timer)+' 秒后收取鸡蛋');
    } else if (state.bag.wheat>0) {
      state.bag.wheat--;coop.fed=true;
      coop.timer=Math.max(1,coop.timer*.48);
      princess.triggerAction('water',.8);AUDIO.playTrade();
      showToast('喂过母鸡了，约 '+Math.ceil(coop.timer)+' 秒后再来');saveProgress();
    } else showToast('鸡蛋还没准备好，投喂小麦可缩短等待');
  }

  function interactDairyBarn() {
    const barn = world.dairyBarn;
    if (barn.milkReady) {
      barn.milkReady = false; barn.fed=false;
      barn.milkChurn.visible = false;
      barn.timer = 50.0;
      state.stats.ranched += 1;
      const bonus = state.activePetId === 'dog' && Math.random() < 0.45 ? 1 : 0;
      princess.triggerAction('cheer', 0.75);
      AUDIO.playCatchFirefly();
      const bLv = life?.getUpgrade ? life.getUpgrade('barn') : 1;
      spawnLootDrops(barn.x, barn.y + 0.6, barn.z, 'milk', bLv * 2 + bonus, bonus > 0 || bLv > 1);
      addXp(22);
    } else if (barn.fed) {
      showToast('已投喂，约 '+Math.ceil(barn.timer)+' 秒后收取鲜奶');
    } else if (state.bag.wheat>0) {
      state.bag.wheat--;barn.fed=true;
      barn.timer=Math.max(1,barn.timer*.48);
      princess.triggerAction('water',.8);AUDIO.playTrade();
      showToast('喂过奶牛了，约 '+Math.ceil(barn.timer)+' 秒后再来');saveProgress();
    } else showToast('鲜奶还没准备好，投喂小麦可缩短等待');
  }

  function hitResourceNode(node, type) {
    state.yaw = Math.atan2(node.x - state.px, node.z - state.pz);
    princess.root.rotation.y = state.yaw;
    princess.triggerAction('swing_tool', 0.48);
    const dmg = state.level >= 3 ? 2 : 1;
    addCamShake(0.11);

    node.hp -= dmg;
    node.bounce = 1.0;
    if (type === 'wood') {
      AUDIO.playChop();
      spawnBurst(node.x, node.y + 0.5, node.z, 0xd49b63, 10, 0.8);
      if (node.hp <= 0) {
        node.respawn = 22.0; node.group.visible = false;
        const isCrit = Math.random() < getMiningCritChance();
        spawnLootDrops(node.x, node.y + 0.3, node.z, 'wood', isCrit ? 4 : 2, isCrit);
        addXp(14);
      }
    } else {
      AUDIO.playMineHit();
      spawnBurst(node.x, node.y + 0.6, node.z, 0xc982ff, 12, 0.9, true);
      if (node.hp <= 0) {
        node.respawn = 26.0; node.group.visible = false;
        state.stats.mined += 1;
        const isCrit = Math.random() < getMiningCritChance();
        spawnShockwave(node.x, node.y, node.z, 0xb86bff, 3.0);
        spawnLootDrops(node.x, node.y + 0.35, node.z, 'crystal', isCrit ? 3 : 2, isCrit);
        addXp(20);
      }
    }
  }

  // FISHING WITH CLEAR DAY/NIGHT & DEEP-SEA ROD LOGIC!
  const fishingLineGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
  const fishingLine = new THREE.Line(fishingLineGeo, new THREE.LineBasicMaterial({ color: 0xe6dec8, transparent: true, opacity: 0.82 }));
  fishingLine.visible = false;
  scene.add(fishingLine);

  const bobberGroup = new THREE.Group();
  bobberGroup.add(new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), new THREE.MeshBasicMaterial({ color: 0xf04d58 })));
  const bobTop = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffe6a3 }));
  bobTop.position.y = 0.08; bobberGroup.add(bobTop);
  bobberGroup.visible = false;
  scene.add(bobberGroup);

  function startFishing(spot) {
    if (spot.id === 'reef' && !state.rodUpgraded) {
      showToast('🔒 古港深海礁石水流湍急，请先找水族馆【馆长·博雅】升级精工星辉钓竿！');
      return;
    }
    closeAllDocks();
    if (state.mounted) toggleFoxMount(false);
    state.mode = 'fishing';
    keys.clear();
    fishState.spot = spot;
    fishState.phase = 'waiting';
    fishState.usedBait = false;
    if ((state.bag.bait || 0) > 0) {
      state.bag.bait -= 1;
      fishState.usedBait = true;
    }
    const fastMult = (hasAnglerPerk() || fishState.usedBait) ? 0.42 : 0.82;
    fishState.timer = (1.3 + Math.random() * 1.1) * fastMult;
    fishState.bobX = spot.waterX; fishState.bobZ = spot.waterZ;

    state.yaw = Math.atan2(spot.waterX - state.px, spot.waterZ - state.pz);
    princess.root.rotation.y = state.yaw;
    princess.setPoseMode('fishing');

    bobberGroup.position.set(spot.waterX, 0.05, spot.waterZ);
    bobberGroup.visible = true;
    fishingLine.visible = true;
    AUDIO.playTrade();
    spawnBurst(spot.waterX, 0.15, spot.waterZ, 0x62d8ff, 8, 0.65);
    showToast(`🎣 ${spot.name}（${spot.desc}）`);
  }

  function reelFishing() {
    if (state.mode !== 'fishing') return;
    bobberGroup.visible = false;
    fishingLine.visible = false;
    princess.setPoseMode('stand');

    if (fishState.phase === 'bite') {
      state.stats.fished += 1;
      const night = isNightTime();
      const roll = Math.random() + (hasAnglerPerk() ? 0.16 : 0) + (fishState.usedBait ? 0.25 : 0) + (life?.weather === '暴雨' ? 0.22 : 0);
      const spId = fishState.spot.id;

      let caughtId = 'fish_bream';
      if (spId === 'harbor') {
        if (!night && roll > 0.58) caughtId = 'fish_bass';
        else if (roll > 0.82) caughtId = 'fish_crab';
        else caughtId = 'fish_bream';
      } else if (spId === 'pond') {
        if (night) caughtId = roll > 0.32 ? 'fish_shrimp' : 'fish_crab';
        else caughtId = roll > 0.38 ? 'fish_koi' : 'fish_crab';
      } else {
        // Deep-Sea Reef (Region 3, Upgraded Rod)
        if (roll > 0.92) caughtId = 'fish_dragon';
        else if (night) caughtId = roll > 0.52 ? 'fish_salmon' : 'fish_jelly';
        else caughtId = roll > 0.55 ? 'fish_dragon' : 'fish_salmon';
      }

      const fInfo = ITEMS[caughtId];
      const isNewCollect = !state.aquariumFish.includes(caughtId);
      addItem(caughtId, 1);
      AUDIO.playFanfare(); addCamShake(0.16);
      spawnShockwave(fishState.bobX, 0.05, fishState.bobZ, 0x52dcff, 3.5);
      spawnBurst(fishState.bobX, 0.25, fishState.bobZ, 0x7ae8ff, 18, 1.1, true);

      launch3DPropArc(caughtId, new THREE.Vector3(fishState.bobX, 0.1, fishState.bobZ), new THREE.Vector3(state.px, state.py + 1.55, state.pz), 0.42, 1.8, () => {
        state.yaw = state.camYaw; princess.root.rotation.y = state.yaw;
        princess.triggerHoldShowcase(MODELS.createFish3D(caughtId, 1.32), 1.5);
        spawnFloatingText(state.px, state.py + 1.95, state.pz, `🎣 钓获【${fInfo.name}】${isNewCollect ? ' 🏛️可收藏!' : ''}`, true);
        showToast(`🎣 钓获 ${fInfo.icon}${fInfo.name}｜${fInfo.useText}`);
      });
      addXp(28);
    }
    state.mode = 'play';
  }

  function eatItemIn3D(itemId) {
    if ((state.bag[itemId] || 0) <= 0) return;
    const it = ITEMS[itemId];
    if(state.mounted)toggleFoxMount(false);state.bag[itemId]--;
    const spiced = it.cat === 'dish' && life?.consumeSeasoned && life.consumeSeasoned(itemId);
    const mult = spiced ? 1.25 : 1.0;
    state.hunger = Math.min(100, state.hunger + Math.round((it.hunger || 15) * mult));
    state.mood = Math.min(100, state.mood + Math.round((it.mood || 12) * mult));
    state.energy = Math.min(100, state.energy + Math.round((it.energy || 15) * mult));
    if (it.buff) state.activeBuff = { type: it.buff, name: (spiced ? '★秘制 ' : '') + it.buffName, timer: spiced ? 240 : 180 };

    closeAllDocks();
    state.mode = 'play';
    state.yaw = state.camYaw; princess.root.rotation.y = state.yaw;
    life.mouth(itemId);
    AUDIO.playLightLantern();
    spawnShockwave(state.px, state.py, state.pz, 0xff8cb6, 2.6);
    spawnFloatingText(state.px, state.py + 1.8, state.pz, it.buffName ? `😋 ${it.buffName}` : `😋 体力心情恢复!`, true);
    saveProgress();
  }

  // =========================================================================
  // SLEEP IN MANOR BED & DAILY ISLAND PROSPERITY SETTLEMENT!
  // =========================================================================
  const elSleepCurtain = document.getElementById('sleep-curtain');
  const elSleepSummary = document.getElementById('sleep-summary-box');

  function sleepInRoyalBed() {
    if (life && life.openSleepMenu) { life.openSleepMenu(); return; }
    executeFullSleep(8 * 60 + 30);
  }

  function executeFullSleep(wakeMinutes) {
    if(life.watch.fighting)return showToast('海防警报还在响');
    if (state.mode !== 'play') return;
    closeAllDocks();
    if (state.mounted) toggleFoxMount(false);
    state.mode = 'sleeping_anim';
    keys.clear();
    state.px = 5.2; state.pz = -43.2; state.py = 5.02; state.yaw = 0;
    princess.root.position.set(state.px, state.py, state.pz);
    princess.root.rotation.y = 0;
    princess.setPoseMode('sleeping');

    const lanternBonus = 15 + state.litCount * 5;
    const aqDiv = getDailyAquariumDividend();
    const lhBonus = state.lighthouseRestored ? 50 : 0;
    const vaultDiv = life?.watch?.vaultInterest ? life.watch.vaultInterest() : 0;
    const obsCount = (world.observatories || []).filter((o) => o.active).length;
    const obsBonus = obsCount * 35;
    const totalIncome = lanternBonus + aqDiv + lhBonus + vaultDiv + obsBonus;

    elSleepSummary.innerHTML = `
      🏮 星灯引航津贴 (${state.litCount}盏点亮)：<strong>+💰${lanternBonus}</strong><br/>
      🏛️ 皇家水族馆门票分红 (${state.aquariumFish.length}种馆藏)：<strong>+💰${aqDiv}</strong><br/>
      ${vaultDiv ? `🏦 皇家金库每日利息：<strong>+💰${vaultDiv}</strong><br/>` : ''}
      ${obsBonus ? `🔭 星象观景台津贴 (${obsCount}座)：<strong>+💰${obsBonus}</strong><br/>` : ''}
      ${lhBonus ? `🗼 百年观星灯塔繁荣津贴：<strong>+💰${lhBonus}</strong><br/>` : ''}
      🌾 浇过水的作物成熟了，牧场和矿木也已恢复。
    `;

    AUDIO.playBell();
    elSleepCurtain.classList.remove('hidden');
    requestAnimationFrame(() => elSleepCurtain.classList.add('active'));

    setTimeout(() => {
      if (getHour() >= 6) state.day++;
      life.sleep();
      state.clockMinutes = typeof wakeMinutes === 'number' ? wakeMinutes : (8 * 60 + 30);
      state.energy = 100; state.mood = 100; state.oil = 1.0;
      state.coins += totalIncome;

      world.farmPlots.forEach((pl) => { if (pl.active && pl.watered && pl.cropType && pl.stage < 3) { pl.stage = 3; world.refreshPlotVisual(pl); } });
      world.chickenCoop.eggReady = true; world.chickenCoop.eggBasket.visible = true;
      world.dairyBarn.milkReady = true; world.dairyBarn.milkChurn.visible = true;
      world.appleTrees.forEach((at) => { at.hasApples = true; at.fruitsGroup.visible = true; });
      world.nightMushrooms.forEach((nm) => { nm.pickedToday = false; });
      world.woodNodes.forEach((wn) => { wn.hp = wn.maxHp; wn.respawn = 0; wn.group.visible = true; });
      world.oreNodes.forEach((on) => { on.hp = on.maxHp; on.respawn = 0; on.group.visible = true; });
      world.pearlNodes.forEach((pn) => { pn.ready = true; pn.respawn = 0; pn.group.visible = true; });

      state.px = 3.2; state.pz = -42.4; state.py = world.getWalkHeight(state.px, state.pz);
      princess.setPoseMode('stand');
      princess.root.position.set(state.px, state.py, state.pz);
      princess.triggerAction('wave', 1.0);
      saveProgress();

      elSleepCurtain.classList.remove('active');
      setTimeout(() => {
        elSleepCurtain.classList.add('hidden');
        state.mode = 'play';
        showToast(state.clockMinutes < 360 ? `🌅 第 ${state.day} 天 05:20 · ZZJ 在晨曦栈桥等你一起看日出！(昨日进账 +💰${totalIncome})` : `☀️ 第 ${state.day} 天清晨！昨日海岛经营结算进账 +💰${totalIncome}`); if (state.clockMinutes < 360) triggerQuestGuide({ x: 18.6, z: 15.2, name: '晨曦栈桥 · 与 ZZJ 看日出' });
      }, 550);
    }, 2200);
  }

  // =========================================================================
  // MASTER [E] INTERACT DISPATCHER
  // =========================================================================
  function interactNearest() {
    if (state.mode === 'building') { confirmPlaceSandboxItem(); return; }
    if (state.mode === 'cooking_3d') { finishLive3DCooking(); return; }
    if (state.mode === 'fishing') { reelFishing(); return; }
    if (state.mode !== 'play' || !state.nearTarget) return;
    const t=state.nearTarget;
    if(state.pyOff>0)return;
    if(state.mounted)toggleFoxMount(false);
    if(t.type==='winter')return t.obj.use();
    if(['wood','ore','fish_spot','plot'].includes(t.type)&&state.energy<4)return showToast('先歇一会儿吧');
    if(['wood','ore','fish_spot'].includes(t.type))state.energy-=3;
    if (t.type === 'region_gate') openRegionMapModal();
    else if (t.type === 'kitchen_station') openKitchenModal(t.obj.station);
    else if (t.type === 'kitchen_counter') openKitchenModal('counter');
    else if (t.type === 'loom' || t.type === 'wardrobe') openTailorDock();
    else if (t.type === 'bed') sleepInRoyalBed();
    else if (t.type === 'coop') interactChickenCoop();
    else if (t.type === 'barn') interactDairyBarn();
    else if (t.type === 'aquarium') openAquariumModal();
    else if (t.type === 'tavern') openNightTavernModal();
    else if (t.type === 'lighthouse') tryRestoreGrandLighthouse();
    else if (t.type === 'future_compass') {
      life.ferry();
    } else if (t.type === 'firework_tube') {
      launchFirework(t.obj.x, t.obj.y + 0.6, t.obj.z);
      spawnShockwave(t.obj.x, t.obj.y, t.obj.z, 0xff7eb3, 2.5);
    } else if (t.type === 'plot') interactFarmPlot(t.obj);
    else if (t.type === 'wood') hitResourceNode(t.obj, 'wood');
    else if (t.type === 'ore') hitResourceNode(t.obj, 'ore');
    else if (t.type === 'pearl') {
      t.obj.ready = false; t.obj.respawn = 35; t.obj.group.visible = false;
      princess.triggerAction('cheer', 0.75); AUDIO.playLightLantern();
      spawnLootDrops(t.obj.x, t.obj.y + 0.25, t.obj.z, 'pearl', 1, false);
      addXp(18);
    } else if (t.type === 'night_shroom') {
      t.obj.pickedToday = true; t.obj.group.visible = false;
      const qty = state.activePetId === 'owl' ? 2 : 1;
      princess.triggerAction('cheer', 0.75); AUDIO.playCatchFirefly();
      spawnLootDrops(t.obj.x, t.obj.y + 0.25, t.obj.z, 'night_shroom', qty, qty > 1);
      addXp(22);
    } else if (t.type === 'apple_tree') {
      const tree = t.obj;
      tree.hasApples = false; tree.fruitsGroup.visible = false; tree.regrowTimer = 32.0;
      princess.triggerAction('cheer', 0.75); AUDIO.playChop();
      spawnLootDrops(tree.x, tree.y + 1.5, tree.z, 'apple', 2, false);
      addXp(14);
    } else if (t.type === 'fish_spot') startFishing(t.obj);
    else if (t.type === 'pet') {
      const pet = t.obj;
      if (!state.ownedPets.includes(pet.id)) {
        openPetShopModal();
        return;
      }
      pet.happyTimer = 1.5;
      state.mood = Math.min(100, state.mood + 15);
      princess.triggerAction('wave', 0.9);
      AUDIO.playCatchFirefly();
      spawnBurst(pet.x, world.getWalkHeight(pet.x, pet.z) + 0.6, pet.z, 0xff7da8, 12, 0.8, true);
      spawnFloatingText(pet.x, world.getWalkHeight(pet.x, pet.z) + 1.1, pet.z, `${pet.icon} 亲密互动 +15心情!`, true);
    } else if (t.type === 'lantern') {
      const lan = t.obj;
      const cost = life?.weather === '极光' ? 0 : (lan.lit ? 0.06 : 0.11);
      if (state.oil < cost) {
        if (state.flasks > 0) { state.flasks--; state.oil = Math.min(1, state.oil + 0.55); }
        else if (state.fireflies > 0) { const n = Math.min(3, state.fireflies); state.fireflies -= n; state.oil = Math.min(1, state.oil + n * 0.15); }
        else { showToast('🔥 提灯火油不足，可去港务商行买火油或在夜晚捕捉萤火虫！'); return; }
      }
      const wasLit = lan.lit;
      state.oil = Math.max(0, state.oil - cost);
      lan.lit = true; lan.oil = 1.0;
      princess.triggerAction('cheer', 0.72);
      AUDIO.playLightLantern();
      spawnShockwave(lan.x, lan.y, lan.z, 0xffc857, 3.4);
      spawnBurst(lan.lightPos.x, lan.lightPos.y, lan.lightPos.z, 0xffc65c, 16, 1.1, true);
      spawnSkyLantern(lan.x, lan.y + 2.4, lan.z);
      updateLitCount();
      if (!wasLit) {
        const activeTotal = world.lanterns.filter((l) => state.regions[l.region]).length;
        spawnFloatingText(lan.x, lan.y + 2.4, lan.z, `🏮 点亮星灯 ${state.litCount}/${activeTotal}`, true);
        addXp(22);
      }
      evaluateAchievements();
      saveProgress();
    } else if (t.type === 'npc') {
      interactVillager(t.obj);
    }
  }

  // =========================================================================
  // AUTONOMOUS WORKING SERVANTS AI (Farming, Mining/Chopping, Night Lighting, Tavern Service!)
  // =========================================================================
  function updateWorkingServants(dt, time, isNight) {
    servants.forEach((srv) => {
      
      if(!srv.hired||!srv.working){srv.group.visible=false;return}
      if(life.watch.inBattle&&Math.hypot(srv.x+1,srv.z-37)<9)return
      srv.group.visible=true
      srv.workTimer -= dt;
      if (srv.workTimer <= 0) {
        if (srv.job === 'srv_farmer') {
          srv.workTimer = 3.6;
          if (!isNight) {
            // Find unwatered or ripe plot, or ready coop/barn!
            const targetPlot = world.farmPlots.find((p) => p.active && ((p.cropType && p.stage < 3 && !p.watered) || p.stage === 3));
            if (targetPlot) {
              srv.targetX = targetPlot.x + 0.6; srv.targetZ = targetPlot.z + 0.6;
              if (targetPlot.stage === 3) {
                harvestSinglePlot(targetPlot, true);
                srv.statusText = '🌾 自动收菜中';
              } else {
                targetPlot.watered = true;
                world.refreshPlotVisual(targetPlot);
                spawnBurst(targetPlot.x, targetPlot.y + 0.4, targetPlot.z, 0x5cd6ff, 8, 0.7);
                srv.statusText = '💧 自动浇水中';
              }
            } else if (world.chickenCoop.eggReady) {
              world.chickenCoop.eggReady = false; world.chickenCoop.eggBasket.visible = false; world.chickenCoop.timer = 45.0;
              addItem('egg', 2); state.stats.ranched += 1;
              srv.targetX = world.chickenCoop.x; srv.targetZ = world.chickenCoop.z;
              srv.statusText = '🥚 收鸡蛋 +2';
              spawnFloatingText(srv.x, srv.y + 1.5, srv.z, '👩‍🌾 拾取鸡蛋 +2🥚', false);
              evaluateAchievements();
            } else if (state.regions.region_grove && world.dairyBarn.milkReady) {
              world.dairyBarn.milkReady = false; world.dairyBarn.milkChurn.visible = false; world.dairyBarn.timer = 50.0;
              addItem('milk', 2); state.stats.ranched += 1;
              srv.targetX = world.dairyBarn.x; srv.targetZ = world.dairyBarn.z;
              srv.statusText = '🥛 挤鲜奶 +2';
              spawnFloatingText(srv.x, srv.y + 1.5, srv.z, '👩‍🌾 收集鲜奶 +2🥛', false);
              evaluateAchievements();
            } else {
              srv.statusText = '🌱 巡视农庄中';
            }
          } else {
            srv.statusText = '🌙 夜间休整中';
            srv.targetX = srv.homeX; srv.targetZ = srv.homeZ;
          }
        } else if (srv.job === 'srv_miner') {
          srv.workTimer = 5.0;
          if (!isNight) {
            const ore = world.oreNodes.find((o) => state.regions[o.region] && o.hp > 0);
            const wood = world.woodNodes.find((w) => state.regions[w.region] && w.hp > 0);
            const node = Math.random() < 0.45 && ore ? ore : (wood || ore);
            if (node) {
              srv.targetX = node.x + 0.7; srv.targetZ = node.z + 0.7;
              node.hp = 0; node.respawn = 24.0; node.group.visible = false;
              const isOre = world.oreNodes.includes(node);
              addItem(isOre ? 'crystal' : 'wood', 1);
              srv.statusText = isOre ? '⛏️ 采得紫晶+1' : '🪓 伐得暖木+1';
              spawnFloatingText(srv.x, srv.y + 1.5, srv.z, isOre ? '👷 +1💎紫晶' : '👷 +1🪵暖木', false);
            }
          } else {
            srv.statusText = '🌙 工坊休整中';
            srv.targetX = srv.homeX; srv.targetZ = srv.homeZ;
          }
        } else if (srv.job === 'srv_lighter') {
          srv.workTimer = 4.2;
          const unlit = world.lanterns.find((l) => state.regions[l.region] && (!l.lit || l.oil < 0.6));
          if (unlit && (isNight || getHour() >= 16.5)) {
            srv.targetX = unlit.x + 0.6; srv.targetZ = unlit.z + 0.6;
            unlit.lit = true; unlit.oil = 1.0;
            updateLitCount();
            spawnShockwave(unlit.x, unlit.y, unlit.z, 0xffc857, 2.8);
            srv.statusText = `🏮 点亮${unlit.name}`;
            evaluateAchievements();
          } else if (isNight) {
            state.fireflies += 1;
            state.oil = Math.min(1, state.oil + 0.1);
            srv.statusText = '✨ 巡夜捕萤+1';
          } else {
            srv.statusText = '☀️ 保养灯具中';
          }
        } else if (srv.job === 'srv_chef') {
          srv.workTimer = 5.5;
          if (isNight && state.regions.region_harbor) {
            srv.targetX = world.tavernInfo.x; srv.targetZ = world.tavernInfo.z;
            // Automatically sell 1 surplus dish (if player has >=2 of a dish, or >=1 dish) at 1.5x Night Market rate!
            const dishKey = Object.keys(state.bag).find((k) => ITEMS[k]?.cat === 'dish' && state.bag[k] > 1);
            if (dishKey) {
              state.bag[dishKey]--;
              const earn = Math.round(ITEMS[dishKey].sell * 1.5 * getSellMultiplier());
              state.coins += earn;
              state.stats.tavernSold += 1;
              srv.statusText = `🍻 夜市售出${ITEMS[dishKey].icon}+💰${earn}`;
              spawnFloatingText(srv.x, srv.y + 1.5, srv.z, `🧑‍🍳 夜市出餐 +💰${earn}`, true);
              evaluateAchievements();
            } else {
              srv.statusText = '🍻 夜市迎客中';
            }
          } else {
            srv.targetX = srv.homeX; srv.targetZ = srv.homeZ;
            srv.statusText = '🍳 厨房备菜增幅中';
          }
        }
      }

      // Smoothly walk servant toward targetX/targetZ
      const dx = srv.targetX - srv.x, dz = srv.targetZ - srv.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.25) {
        const step = Math.min(dist, 3.6 * dt);
        srv.x += (dx / dist) * step;
        srv.z += (dz / dist) * step;
        srv.group.rotation.y = Math.atan2(dx, dz);
      }
      srv.y = Math.max(0.2, world.getWalkHeight(srv.x, srv.z));
      const bob = dist > 0.25 ? Math.abs(Math.sin(time * 9.0 + srv.phase)) * 0.08 : 0;
      srv.group.position.set(srv.x, srv.y + bob, srv.z);

      const rig=srv.group.userData.rig;
      const stride=dist>.25?Math.sin(time*9+srv.phase)*.51:0;
      for(let i=0;i<2;i++){
        const k=i?stride:-stride;
        rig.arms[i].rotation.set(k-.38,0,0);rig.legs[i].position.z=.07-.21*k;
      }
      life.watch.react(srv,dt,time);
    });
  }

  // =========================================================================
  // UI WIRING, KEYBOARD, MOUSE & TOUCH JOYSTICK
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
  const elXpText = document.getElementById('xp-text');
  const elBuffPill = document.getElementById('buff-pill');
  const elDayBadge = document.getElementById('day-badge');
  const elClock = document.getElementById('clock-text');
  const elPhaseIcon = document.getElementById('phase-icon');
  const elPhaseTip = document.getElementById('phase-tip');
  const elSlotFlask = document.getElementById('count-flask');
  const elSlotFirefly = document.getElementById('count-firefly');
  const elSlotCoin = document.getElementById('count-coin');
  const elPrompt = document.getElementById('interact-prompt');
  const elToast = document.getElementById('toast-banner');

  let toastTimeout = null;
  function showToast(msg) {
    elToast.textContent = msg;
    elToast.classList.add('visible');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => elToast.classList.remove('visible'), 3000);
  }

  document.getElementById('cook-qte-btn').onclick = finishLive3DCooking;
  elPrompt.onclick = () => { if (state.mode === 'play' && state.interactTarget) triggerInteract(); };
  document.getElementById('seed-dock-close').onclick = () => { closeAllDocks(); state.mode = 'play'; };
  document.getElementById('tailor-dock-close').onclick = () => { closeAllDocks(); state.mode = 'play'; };
  document.getElementById('build-dock-close').onclick = () => { closeAllDocks(); state.mode = 'play'; };
  document.getElementById('btn-build-rot').onclick = () => { state.buildRotY += Math.PI * 0.25; buildCursor.rotation.y = state.buildRotY; };
  document.getElementById('btn-build-del').onclick = deleteNearestSandboxItem;

  function advanceDayPhase(){life.settings()}

  const keys = new Set();
  let dragging = false, dragMoved = false, lastMouseX = 0, lastMouseY = 0;

  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const code = e.code;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) e.preventDefault();
    if (e.repeat) return;

    if (state.mode === 'title') { if(document.getElementById('btn-start').disabled)return; if (code === 'Enter' || code === 'Space') startGame(); return; }
    if(life.key(code))return;
    if (state.mode === 'cooking_3d') { if (code === 'Space' || code === 'KeyE') finishLive3DCooking(); return; }
    if (state.mode === 'tailoring_3d' || state.mode === 'sleeping_anim') return;

    if (state.mode === 'building') {
      if (code === 'Escape' || code === 'KeyF') { closeAllDocks(); state.mode = 'play'; return; }
      if (code === 'KeyE') { confirmPlaceSandboxItem(); return; }
      if (code === 'KeyR') { state.buildRotY += Math.PI * 0.25; buildCursor.rotation.y = state.buildRotY; return; }
      if (code === 'KeyX' || code === 'Delete' || code === 'Backspace') { deleteNearestSandboxItem(); return; }
      const bMatch = code.match(/^Digit([1-9])$/);
      if (bMatch) {
        const idx = parseInt(bMatch[1], 10) - 1;
        if (elBuildCards.children[idx]) elBuildCards.children[idx].click();
        return;
      }
    }

    if (['planting_strip', 'tailor_dock'].includes(state.mode)) {
      if (code === 'Escape' || code === 'KeyE') { closeAllDocks(); state.mode = 'play'; return; }
      const dMatch = code.match(/^Digit([1-5])$/);
      if (dMatch) {
        const idx = parseInt(dMatch[1], 10) - 1;
        const container = state.mode === 'planting_strip' ? elSeedCards : elTailorCards;
        if (container.children[idx]) container.children[idx].click();
        return;
      }
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(code)) { closeAllDocks(); state.mode = 'play'; }
      else return;
    }

    if (state.mode === 'modal') {
      if (['Escape', 'KeyB', 'KeyJ', 'KeyM','F2'].includes(code)) closeModal();
      return;
    }
    if (state.mode === 'fishing') { if (['KeyE', 'Space', 'Escape'].includes(code)) reelFishing(); return; }

    if (code === 'KeyE') { interactNearest(); return; }
    if (code === 'Space') { triggerJump(); return; }
    if(code==='KeyV'){triggerPetalDash();return;}
    if (code === 'KeyJ') { openHandbookModal('ach'); return; }
    if (code === 'KeyM') { openRegionMapModal(); return; }
    if (code === 'KeyB') { openBackpackModal('all'); return; }
    if (code === 'KeyF') { openBuildDock(); return; }
    if (code === 'KeyC') { openTailorDock(); return; }
    if (code === 'KeyR') { toggleFoxMount(); return; }
    if (code === 'KeyT') { advanceDayPhase(); return; }
    if (code === 'KeyZ') {
      if(!life.firework())return;princess.triggerAction('twirl',1.0);
      launchFirework(state.px + (Math.random() - 0.5) * 3, state.py + 0.8, state.pz - 2);
      spawnShockwave(state.px, state.py, state.pz, 0xff85b8, 2.8);
      return;
    }
    if (code === 'Digit1') {
      if (state.flasks > 0) { state.flasks--; state.oil = Math.min(1, state.oil + 0.55); AUDIO.playTrade(); showToast('🏮 已补充提灯火油'); }
      return;
    }
    if (code === 'Digit2') {
      if (state.fireflies > 0) { const n = Math.min(3, state.fireflies); state.fireflies -= n; state.oil = Math.min(1, state.oil + n * 0.15); AUDIO.playCatchFirefly(); }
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
      if (t > 1 && t < 65) {
        state.cursorX = THREE.MathUtils.clamp(camera.position.x + rayDir.x * t, -42, 42);
        state.cursorZ = THREE.MathUtils.clamp(camera.position.z + rayDir.z * t, -50, 48);
      }
    }
  }

  canvas.addEventListener('mousedown', (e) => {
    if (state.mode === 'cooking_3d') { finishLive3DCooking(); return; }
    if (state.mode === 'fishing') { reelFishing(); return; }
    if (state.mode !== 'play' && state.mode !== 'building') return;
    dragging = true; dragMoved = false; lastMouseX = e.clientX; lastMouseY = e.clientY;
  });
  window.addEventListener('mousemove', (e) => {
    if (state.mode === 'building' && !dragging) updateBuildCursorFromMouse(e.clientX, e.clientY);
    if (!dragging) return;
    const dx = e.clientX - lastMouseX, dy = e.clientY - lastMouseY;
    if (Math.hypot(dx, dy) > 4) dragMoved = true;
    state.camYaw -= dx * 0.0055;
    state.camPitch = THREE.MathUtils.clamp(state.camPitch + dy * 0.0045, life.inside()?-.74:-.22, 1.03);
    lastMouseX = e.clientX; lastMouseY = e.clientY;
  });
  window.addEventListener('mouseup', (e) => {
    if (dragging && !dragMoved && state.mode === 'building' && e.target === canvas) {
      updateBuildCursorFromMouse(e.clientX, e.clientY);
      confirmPlaceSandboxItem();
    }
    dragging = false;
  });
  canvas.addEventListener('wheel', (e) => {
    if (state.mode !== 'play' && state.mode !== 'building') return;
    state.camDist = THREE.MathUtils.clamp(state.camDist + e.deltaY * 0.008, 4.2, 28.0);
  }, { passive: true });

  // Touch Virtual Joystick
  const elJoy = document.getElementById('touch-joy');
  const elKnob = document.getElementById('touch-knob');
  let joyVecX = 0, joyVecY = 0, joyTouchId = null;

  elJoy.addEventListener('touchstart', (e) => {
    e.preventDefault();
    joyTouchId = e.changedTouches[0].identifier;
  }, { passive: false });

  elJoy.addEventListener('touchmove', (e) => {
    e.preventDefault();
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (t.identifier === joyTouchId) {
        const rect = elJoy.getBoundingClientRect();
        let dx = t.clientX - (rect.left + rect.width * 0.5), dy = t.clientY - (rect.top + rect.height * 0.5);
        const maxR = 34, d = Math.hypot(dx, dy);
        if (d > maxR) { dx = (dx / d) * maxR; dy = (dy / d) * maxR; }
        elKnob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
        joyVecX = dx / maxR; joyVecY = -dy / maxR;
      }
    }
  }, { passive: false });

  const resetJoy = (e) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === joyTouchId) {
        joyTouchId = null; joyVecX = 0; joyVecY = 0;
        elKnob.style.transform = 'translate(-50%, -50%)';
      }
    }
  };
  elJoy.addEventListener('touchend', resetJoy);
  elJoy.addEventListener('touchcancel', resetJoy);

  let camTouchId = null, lastTouchX = 0, lastTouchY = 0, pinchDist = 0;
  canvas.addEventListener('touchstart', (e) => {
    if (state.mode === 'cooking_3d') { finishLive3DCooking(); return; }
    if (state.mode === 'fishing') { reelFishing(); return; }
    if (e.touches.length === 2) {
      pinchDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      return;
    }
    const t = e.changedTouches[0];
    if (state.mode === 'building') { updateBuildCursorFromMouse(t.clientX, t.clientY); confirmPlaceSandboxItem(); return; }
    if (camTouchId === null) {
      camTouchId = t.identifier; lastTouchX = t.clientX; lastTouchY = t.clientY;
    }
  }, { passive: true });
  canvas.addEventListener('touchmove', (e) => {
    if (e.touches.length === 2 && pinchDist > 0) {
      const nd = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      state.camDist = THREE.MathUtils.clamp(state.camDist - (nd - pinchDist) * 0.025, 4.2, 28.0);
      pinchDist = nd;
      return;
    }
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (t.identifier === camTouchId) {
        state.camYaw -= (t.clientX - lastTouchX) * 0.006;
        state.camPitch = THREE.MathUtils.clamp(state.camPitch + (t.clientY - lastTouchY) * 0.005, life.inside()?-.74:-.22, 1.03);
        lastTouchX = t.clientX; lastTouchY = t.clientY;
      }
    }
  }, { passive: true });
  const endCamTouch = (e) => {
    if (e.touches.length < 2) pinchDist = 0;
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === camTouchId) camTouchId = null;
    }
  };
  canvas.addEventListener('touchend', endCamTouch, { passive: true });
  canvas.addEventListener('touchcancel', endCamTouch, { passive: true });

  function startGame() {
    AUDIO.init();
    state.mode = 'play';
    elTitle.classList.add('hidden');
    elHud.classList.remove('hidden');
    life.start();
  }

  document.getElementById('btn-start').onclick = startGame;
  document.getElementById('btn-journal').onclick = () => openHandbookModal('ach');
  document.getElementById('btn-map').onclick = openRegionMapModal;
  document.getElementById('btn-servants').onclick = openServantsModal;
  document.getElementById('btn-pets').onclick = openPetShopModal;
  document.getElementById('btn-bag').onclick = () => openBackpackModal('all');
  document.getElementById('btn-build').onclick = openBuildDock;
  document.getElementById('btn-tailor').onclick = openTailorDock;
  document.getElementById('btn-time').onclick = advanceDayPhase;
  document.getElementById('btn-mute').onclick = () => {
    AUDIO.init();
    document.getElementById('btn-mute').textContent = AUDIO.toggleMute() ? '🔇' : '🎵';
  };
  document.getElementById('btn-dash').onclick = triggerPetalDash;
  document.getElementById('btn-jump').onclick = triggerJump;
  document.getElementById('btn-mount').onclick = () => toggleFoxMount();
  document.getElementById('btn-firework').onclick = () => window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyZ' }));
  document.getElementById('slot-flask').onclick = () => window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Digit1' }));
  document.getElementById('slot-firefly').onclick = () => window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Digit2' }));
  document.getElementById('slot-coin').onclick = () => openBackpackModal('all');
  elPrompt.onclick = ()=>state.resting?life.rise():interactNearest();

  function updateLitCount() {
    let c = 0;
    for (const l of world.lanterns) if (state.regions[l.region] && l.lit) c++;
    state.litCount = c;
  }

  function updateHud() {
    const activeLanternTotal = world.lanterns.filter((l) => state.regions[l.region]).length;
    elLitCount.textContent = `${state.litCount}/${activeLanternTotal}`;
    elOilFill.style.width = `${Math.round(state.oil * 100)}%`;
    elMoodFill.style.width = `${Math.round(state.mood)}%`;
    elHungerFill.style.width = `${Math.round(state.hunger)}%`;
    elEnergyFill.style.width = `${Math.round(state.energy)}%`;
    elLevelBadge.textContent = `🌟 声望 Lv.${state.level}`;
    elXpFill.style.width = `${Math.min(100, Math.round((state.xp / state.xpNext) * 100))}%`;
    elXpText.textContent = `${state.xp}/${state.xpNext}`;

    if (state.activeBuff) {
      elBuffPill.textContent = `${state.activeBuff.name} · ${state.activeBuff.timer >= 90 ? Math.ceil(state.activeBuff.timer / 60) + '分' : Math.ceil(state.activeBuff.timer) + '秒'}`;
      elBuffPill.classList.remove('hidden');
    } else elBuffPill.classList.add('hidden');

    const wrapped = ((Math.floor(state.clockMinutes) % 1440) + 1440) % 1440;
    const stepped = Math.floor(wrapped / 10) * 10, h24 = Math.floor(stepped / 60), m = stepped % 60;
    elDayBadge.textContent = `第${state.day}天`;
    elClock.textContent = `${h24 < 10 ? '0' + h24 : h24}:${m < 10 ? '0' + m : m}`;
    if (h24 >= 6 && h24 < 17) {
      elPhaseIcon.textContent = '☀️';
      elPhaseTip.textContent = '白昼：农牧高产·日间鱼类·集市营业';
    } else if (h24 >= 17 && h24 < 19) {
      elPhaseIcon.textContent = '🌅';
      elPhaseTip.textContent = '黄昏：掌灯巡礼·庄园晚炊做菜';
    } else {
      elPhaseIcon.textContent = '🌙';
      elPhaseTip.textContent = '星夜：夜钓奇鱼·酒馆夜市1.5×·夜光灵菇';
    }

    elSlotFlask.textContent = state.flasks;
    elSlotFirefly.textContent = state.fireflies;
    elSlotCoin.textContent = state.coins;
  }

  function resolveStaticColliders(x, z, pad = 0.36) {
    for (let iter = 0; iter < 3; iter++) {
      let moved = false;
      for (const c of world.colliders) {
        if (c.region && !state.regions[c.region]) continue;
        if (c.box) {
          if (x > c.minX - pad && x < c.maxX + pad && z > c.minZ - pad && z < c.maxZ + pad) {
            const dl = Math.abs(x - (c.minX - pad)), dr = Math.abs((c.maxX + pad) - x);
            const db = Math.abs(z - (c.minZ - pad)), dt = Math.abs((c.maxZ + pad) - z);
            const m = Math.min(dl, dr, db, dt);
            if (m === dl) x = c.minX - pad; else if (m === dr) x = c.maxX + pad; else if (m === db) z = c.minZ - pad; else z = c.maxZ + pad;
            moved = true;
          }
        } else {
          const dx = x - c.x, dz = z - c.z, dist = Math.hypot(dx, dz), minDist = c.r + pad;
          if (dist < minDist) {
            const nx = dist > 0.0001 ? dx / dist : 1, nz = dist > 0.0001 ? dz / dist : 0;
            x = c.x + nx * minDist; z = c.z + nz * minDist;
            moved = true;
          }
        }
      }
      if (!moved) break;
    }
    return [x, z];
  }

  function tryMovePlayer(nx, nz) {
    const stepDist = Math.hypot(nx - state.px, nz - state.pz);
    const subSteps = Math.max(1, Math.min(6, Math.ceil(stepDist / 0.20)));
    let x = state.px, z = state.pz;
    const dxStep = (nx - state.px) / subSteps, dzStep = (nz - state.pz) / subSteps;
    const solidExtras = (typeof life !== 'undefined' && life?.getSolidActors) ? life.getSolidActors() : [];
    for (let sIdx = 0; sIdx < subSteps; sIdx++) {
      x += dxStep; z += dzStep;
      [x, z] = resolveStaticColliders(x, z, 0.36);
      // Solid volume collision against visible NPCs, servants, guests & combat units
      const actors = [villagers, servants, solidExtras];
      for (const list of actors) {
        if (!list) continue;
        for (const a of list) {
          if (!a || !a.group || !a.group.visible) continue;
          if (a.hug > 0) continue;
          if (Math.abs((a.y ?? state.py) - state.py) > 1.55) continue;
          const adx = x - a.x, adz = z - a.z, ad = Math.hypot(adx, adz);
          const minD = a.role === 'chief' ? 0.84 : 0.68;
          if (ad < minD && ad > 0.0001) {
            const push = minD - ad;
            x += (adx / ad) * push;
            z += (adz / ad) * push;
          }
        }
      }
      [x, z] = resolveStaticColliders(x, z, 0.36);
    }
    const h = world.getWalkHeight(x, z);
    if (h < 0.38) return life.watch.swim(x, z);
    state.px = x; state.pz = z; state.py = Math.max(0.15, h);
    return true;
  }

  // =========================================================================
  // 24H VIBRANT STORYBOOK ATMOSPHERE (Rich Sky Blues & Sunsets, Zero Whiteout!)
  // =========================================================================
  const PALETTES_24H = [
    { h: 0.0,   top: '#1c214d', mid: '#382f66', hor: '#634369', sun: '#8b93cc', fog: '#24234a', cloud: '#413966', sunInt: 0.74, hemiInt: 0.84, star: 0.96, glow: 0.14 },
    { h: 6.0,   top: '#3c629c', mid: '#b57594', hor: '#eba87a', sun: '#f2b27e', fog: '#a37f96', cloud: '#ebbfa8', sunInt: 1.15, hemiInt: 0.94, star: 0.14, glow: 0.58 },
    { h: 10.0,  top: '#2668c9', mid: '#569ee6', hor: '#9cccf0', sun: '#f7deb0', fog: '#82b6d9', cloud: '#ebd9c0', sunInt: 1.38, hemiInt: 0.98, star: 0.0,  glow: 0.38 },
    { h: 15.5,  top: '#2f70cc', mid: '#66a7e6', hor: '#dec7a2', sun: '#f5d29a', fog: '#98bbd4', cloud: '#edd8bc', sunInt: 1.34, hemiInt: 0.96, star: 0.0,  glow: 0.45 },
    { h: 18.25, top: '#4e3f78', mid: '#c4607b', hor: '#eb9d57', sun: '#f29e5c', fog: '#8c5a78', cloud: '#e89b7e', sunInt: 1.20, hemiInt: 0.92, star: 0.30, glow: 0.72 },
    { h: 20.8,  top: '#1f2352', mid: '#3e3269', hor: '#6b4568', sun: '#8b93cc', fog: '#282652', cloud: '#463c6b', sunInt: 0.76, hemiInt: 0.85, star: 0.96, glow: 0.18 },
    { h: 24.0,  top: '#1c214d', mid: '#382f66', hor: '#634369', sun: '#8b93cc', fog: '#24234a', cloud: '#413966', sunInt: 0.74, hemiInt: 0.84, star: 0.96, glow: 0.14 }
  ];
  const cA = new THREE.Color(), cB = new THREE.Color();
  function lerpHex(a, b, t, out) { cA.set(a); cB.set(b); return out.copy(cA).lerp(cB, t); }

  function updateAtmosphere(time) {
    const hour = state.mode==='title'?10.5:getHour();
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
    const starA = THREE.MathUtils.lerp(p0.star, p1.star, t);
    world.skyUniforms.uStarAlpha.value = starA;
    world.skyUniforms.uSunGlow.value = THREE.MathUtils.lerp(p0.glow, p1.glow, t);

    world.rainbowGroup.visible = starA < 0.45;
    world.auroraUniforms.uTime.value = time;
    world.auroraUniforms.uAlpha.value = THREE.MathUtils.smoothstep(starA, 0.3, 0.88);

    const nightMix = (hour >= 19.0 || hour <= 5.5) ? 0.85 : (hour > 16.5 ? (hour - 16.5) / 2.5 * 0.65 : 0.0);
    AUDIO.setNightMood(nightMix > 0.5);
    world.waterUniforms.uTime.value = time;
    world.waterUniforms.uNightMix.value = nightMix;
    lerpHex(p0.fog, p1.fog, t, world.waterUniforms.uHaze.value);
    lerpHex(p0.fog, p1.fog, t, scene.fog.color);
    lerpHex(p0.sun, p1.sun, t, sunLight.color);
    sunLight.intensity = THREE.MathUtils.lerp(p0.sunInt, p1.sunInt, t);
    hemiLight.intensity=THREE.MathUtils.lerp(p0.hemiInt,p1.hemiInt,t);
    life.light(starA);

    const sunAngle = ((hour - 6.0) / 12.0) * Math.PI;
    sunLight.position.set(state.px + Math.cos(sunAngle) * 28, state.py + Math.max(13, Math.sin(sunAngle) * 32), state.pz - 28);
    sunLight.target.position.set(state.px, state.py, state.pz);
    sunLight.target.updateMatrixWorld();

    world.windmillSails.rotation.z = -time * 0.65;
    world.boatGroup.position.y = 0.08 + Math.sin(time * 1.7) * 0.045;
    world.boatGroup.rotation.z = Math.sin(time * 1.3) * 0.04;
    if (world.lighthouseInfo.beamPivot.visible) {
      world.lighthouseInfo.beamPivot.rotation.y = time * 0.65;
    }
    if (world.futureHorizonBeacon.orb) {
      world.futureHorizonBeacon.orb.rotation.y = time * 1.8;
      world.futureHorizonBeacon.orb.position.y = 1.35 + Math.sin(time * 2.5) * 0.10;
    }
    if (world.tavernInfo.light) {
      world.tavernInfo.light.intensity = nightMix > 0.25 ? 2.2 : 0.0;
    }

    // Animate Aquarium Donated 3D Fish Swimming in Circular Orbits!
    world.aquariumFishAnchors.forEach((af) => {
      af.angle += 0.016 * af.speed;
      af.mesh.position.set(Math.cos(af.angle) * af.radius, af.yOff + Math.sin(time * 2.0 + af.angle) * 0.12, Math.sin(af.angle) * af.radius);
      af.mesh.rotation.y = -af.angle + Math.PI * 0.5;
    });

    // Animate Ranch Chickens & Dairy Cows
    world.chickenCoop.hens.forEach((h) => {
      h.mesh.position.y = Math.abs(Math.sin(time * 4.2 + h.phase)) * 0.05;
      h.mesh.rotation.x = Math.sin(time * 6.5 + h.phase) * 0.12;
    });
    world.dairyBarn.cows.forEach((cw) => {
      cw.mesh.rotation.z = Math.sin(time * 1.5 + cw.phase) * 0.03;
    });

    // Kitchen Station Flames
    if (world.kitchenRig.flameMesh) {
      const roaring = cookLive.active ? 1.7 : 1.0;
      world.kitchenRig.flameMesh.scale.set(roaring, roaring * (0.85 + Math.sin(time * 16) * 0.22), roaring);
    }
    if (world.loomRig.wheelMesh) world.loomRig.wheelMesh.rotation.z -= (tailorLive.active ? 13.0 : 0.5) * 0.016;

    return { isDaytime: hour >= 6.5 && hour < 17.8, starA };
  }

  // Ambient Fireflies, Sakura Petals & Chimney Smoke
  const fireflyList = [];
  for (let i = 0; i < 32; i++) {
    const anchor = world.blossomCenters[i % world.blossomCenters.length];
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: PAL.textures.fireflyGlow, color: i % 3 === 0 ? 0xffe475 : 0xcfff70,
      transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false
    }));
    sp.scale.set(0.48, 0.48, 1);
    scene.add(sp);
    fireflyList.push({
      sprite: sp, anchorX: anchor.x + (Math.random() - 0.5) * 4.6, anchorZ: anchor.z + (Math.random() - 0.5) * 4.6,
      radius: 0.9 + Math.random() * 2.2, speed: 0.65 + Math.random() * 0.85, phase: Math.random() * 6.28,
      heightOff: 0.55 + Math.random() * 0.95, caughtCooldown: 0
    });
  }
  const petals = [];
  const petalGeo = new THREE.PlaneGeometry(0.11, 0.075);
  const petalMat = new THREE.MeshBasicMaterial({ color: 0xf7a8c4, side: THREE.DoubleSide, transparent: true, opacity: 0.82 });
  for (let i = 0; i < 64; i++) {
    const anchor = world.blossomCenters[i % world.blossomCenters.length];
    const m = new THREE.Mesh(petalGeo, petalMat);
    m.position.set(anchor.x + (Math.random() - 0.5) * 6, anchor.y + Math.random() * 3, anchor.z + (Math.random() - 0.5) * 6);
    scene.add(m);
    petals.push({ mesh: m, anchor, vy: 0.34 + Math.random() * 0.28, phase: Math.random() * 10 });
  }

  // =========================================================================
  // MAIN SIMULATION LOOP
  // =========================================================================
  let dustTimer = 0, steamTimer = 0, afterimageTimer = 0, meteorShowerTimer = 4.5, guideSpawnTimer = 0, questRefreshTimer = 0;
  const rodTipVec = new THREE.Vector3();

  function tick(dt, time) {
    const { isDaytime, starA } = updateAtmosphere(time);
    if(['title','modal','dialog'].includes(state.mode))dt=0;
    const nightNow = isNightTime();

    if (state.activeBuff && !['title','modal','dialog'].includes(state.mode)) { state.activeBuff.timer -= dt; if (state.activeBuff.timer <= 0) state.activeBuff = null; }
    if (state.camShake > 0) state.camShake = Math.max(0, state.camShake - dt * 1.4);
    if (state.dashCooldown > 0) state.dashCooldown = Math.max(0, state.dashCooldown - dt);

    // Night Shooting Stars & Night-Only Spirit Mushrooms Visibility!
    if (starA > 0.5) {
      meteorShowerTimer -= dt;
      if (meteorShowerTimer <= 0) { meteorShowerTimer = 3.8 + Math.random() * 4.5; spawnShootingStar(); }
    }
    world.nightMushrooms.forEach((nm) => {
      nm.group.visible = nightNow && !nm.pickedToday && !!state.regions[nm.region];
      if (nm.group.visible) nm.group.rotation.y = Math.sin(time * 1.5 + nm.id) * 0.2;
    });

    // Golden Stardust Quest Pathfinder Trail
    if (state.guideTimer > 0 && state.guideTarget) {
      state.guideTimer -= dt;
      guideSpawnTimer -= dt;
      if (guideSpawnTimer <= 0) {
        guideSpawnTimer = 0.22;
        const dx = state.guideTarget.x - state.px, dz = state.guideTarget.z - state.pz;
        const dist = Math.hypot(dx, dz);
        if (dist < 2.6) {
          state.guideTimer = 0;
        } else {
          for (let step = 1; step <= 4; step++) {
            const d = Math.min(dist, step * 1.85);
            const gx = state.px + (dx / dist) * d;
            const gz = state.pz + (dz / dist) * d;
            const gy = Math.max(0.4, world.getWalkHeight(gx, gz)) + 0.35 + step * 0.06;
            spawnBurst(gx, gy, gz, 0xffd24c, 1, 0.22, true);
          }
        }
      }
    }

    // Periodic Quest UI sync
    questRefreshTimer -= dt;
    if (questRefreshTimer <= 0) {
      questRefreshTimer = 1.0;
      renderQuestCard();
    }

    for(const g of Object.values(world.regionGates))if(g.sign)g.sign.crystal.rotation.y=time*2;

    // Build Cursor
    if (state.mode === 'building') {
      const cy = Math.max(0.1, world.getWalkHeight(state.cursorX, state.cursorZ));
      buildCursor.position.set(state.cursorX, cy, state.cursorZ);
      cursorRing.material.color.setHex(cy >= 0.35 ? 0x62f2a8 : 0xf0546e);
    }

    // Auto-Sprinkler Towers
    world.sprinklerTowers.forEach((sp) => {
      if (sp.group.userData.rotor) sp.group.userData.rotor.rotation.y += dt * 3.6;
      sp.timer -= dt;
      if (sp.timer <= 0) {
        sp.timer = 1.2;
        const a = Math.random() * Math.PI * 2;
        spawnBurst(sp.x + Math.cos(a) * 0.35, sp.y + 1.2, sp.z + Math.sin(a) * 0.35, 0x5cd6ff, 2, 0.75);
        world.farmPlots.forEach((pl) => {
          if (pl.active && pl.cropType && pl.stage < 3 && Math.hypot(pl.x - sp.x, pl.z - sp.z) <= 7.5) {
            if (!pl.watered) { pl.watered = true; world.refreshPlotVisual(pl); }
            pl.growTimer += 1.2;
          }
        });
      }
    });

    // Ranch Timers (Coop & Dairy Barn regeneration)
    if (!world.chickenCoop.eggReady) {
      world.chickenCoop.timer -= dt;
      if (world.chickenCoop.timer <= 0) { world.chickenCoop.eggReady = true; world.chickenCoop.eggBasket.visible = true; }
    }
    if (state.regions.region_grove && !world.dairyBarn.milkReady) {
      world.dairyBarn.timer -= dt;
      if (world.dairyBarn.timer <= 0) { world.dairyBarn.milkReady = true; world.dairyBarn.milkChurn.visible = true; }
    }

    // Autonomous Working Servants!
    if(dt>0)updateWorkingServants(dt, time, nightNow);

    // Fireworks, Sky Lanterns & Transient Meshes
    for (let i = fireworkRockets.length - 1; i >= 0; i--) {
      const rk = fireworkRockets[i];
      rk.age += dt;
      rk.sprite.position.x += rk.vx * dt; rk.sprite.position.y += rk.vy * dt; rk.sprite.position.z += rk.vz * dt;
      rk.vy -= 4.5 * dt;
      rk.trailTimer -= dt;
      if (rk.trailTimer <= 0) { rk.trailTimer = 0.045; spawnBurst(rk.sprite.position.x, rk.sprite.position.y, rk.sprite.position.z, 0xffcf5c, 1, 0.22); }
      if (rk.age >= rk.fuse) {
        const p = rk.sprite.position;
        rk.cols.forEach((col, ci) => spawnBurst(p.x, p.y, p.z, col, 13, 2.2 - ci * 0.35, true));
        scene.remove(rk.sprite); rk.sprite.material.dispose(); fireworkRockets.splice(i, 1);
      }
    }
    for (let i = skyLanterns.length - 1; i >= 0; i--) {
      const sl = skyLanterns[i];
      sl.age += dt;
      sl.mesh.position.y += dt * 1.35;
      sl.mesh.position.x += Math.sin(time * 0.8 + sl.phase) * 0.3 * dt;
      if (sl.age >= sl.life) { scene.remove(sl.mesh); skyLanterns.splice(i, 1); }
    }
    for (let i = transientMeshes.length - 1; i >= 0; i--) {
      const tm = transientMeshes[i];
      tm.age += dt;
      if (tm.age >= tm.life) { scene.remove(tm.mesh); tm.mesh.geometry.dispose(); tm.mat.dispose(); transientMeshes.splice(i, 1); }
      else tm.mat.opacity = (1 - tm.age / tm.life) * 0.65;
    }

    // Cooking QTE & Tailoring Ribbons
    if (state.mode === 'cooking_3d' && cookLive.phase === 'stirring') {
      cookLive.timer += dt;
      life.heat();
      steamTimer -= dt;
      if (steamTimer <= 0 && cookLive.stationTarget) {
        steamTimer = 0.16;
        spawnBurst(cookLive.stationTarget.x, cookLive.stationTarget.y + 0.25, cookLive.stationTarget.z, 0xffd98a, 2, 0.45);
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
      fp.mesh.rotation.y += dt * 7.0;
      if (p >= 1) { scene.remove(fp.mesh); flyingProps.splice(i, 1); if (fp.onArrive) fp.onArrive(); }
    }

    // Clock Progression
    if (['play','building','fishing','cooking_3d','preparing'].includes(state.mode)) {
      state.clockMinutes+=dt*0.68;
      if (state.clockMinutes >= 1440) {
        state.clockMinutes -= 1440;
        state.day += 1;
        world.nightMushrooms.forEach((nm) => { nm.pickedToday = false; });
      }
      state.hunger=Math.max(0,state.hunger-dt*.086);
      if (state.activePetId === 'dog') state.mood = Math.min(100, state.mood + dt * 0.8);
    }

    // Resource Nodes Respawn
    [world.woodNodes, world.oreNodes].forEach((arr) => arr.forEach((n) => {
      if (!state.regions[n.region]) return;
      if (n.hp <= 0) { n.respawn -= dt; if (n.respawn <= 0) { n.hp = n.maxHp; n.group.visible = true; } }
      else if (n.bounce > 0) { n.bounce = Math.max(0, n.bounce - dt * 5.0); const s = 1 + Math.sin(n.bounce * Math.PI * 2) * 0.22; n.group.scale.set(s, 2 - s, s); }
      else n.group.scale.set(1, 1, 1);
    }));
    world.pearlNodes.forEach((n) => { if (state.regions[n.region] && !n.ready) { n.respawn -= dt; if (n.respawn <= 0) { n.ready = true; n.group.visible = true; } } });

    // Magnetic Loot Drops
    const magnetRange = (state.activePetId === 'fox' || state.mounted) ? 9.5 : 5.5;
    for (let i = lootDrops.length - 1; i >= 0; i--) {
      const ld = lootDrops[i];
      ld.age += dt;
      ld.group.rotation.y += dt * 4.0;
      if (ld.age < 0.34) {
        ld.vy -= 12.2 * dt;
        ld.group.position.x += ld.vx * dt; ld.group.position.y += ld.vy * dt; ld.group.position.z += ld.vz * dt;
        const gy = Math.max(0.2, world.getWalkHeight(ld.group.position.x, ld.group.position.z)) + 0.22;
        if (ld.group.position.y < gy) { ld.group.position.y = gy; ld.vy = Math.abs(ld.vy) * 0.42; }
      } else {
        const dx = state.px - ld.group.position.x, dy = (state.py + state.pyOff + 0.78) - ld.group.position.y, dz = state.pz - ld.group.position.z;
        const dist = Math.hypot(dx, dy, dz);
        if (dist > magnetRange && ld.age < 2.2) continue;
        const spd = (13.0 + ld.age * 16.0) * dt;
        if (dist <= spd + 0.28) {
          scene.remove(ld.group);
          lootDrops.splice(i, 1);
          AUDIO.playCoin();
          if (ld.type === 'coins') {
            state.coins += ld.qty;
            spawnFloatingText(state.px, state.py + 1.45, state.pz, `💰 +${ld.qty}`, false);
          } else {
            addItem(ld.type, ld.qty);
            const it = ITEMS[ld.type];
            spawnFloatingText(state.px, state.py + 1.45, state.pz, `+${ld.qty} ${it.icon}${it.name}`, false);
          }
          villagers.forEach(refreshVillagerOrderDom);
          evaluateAchievements();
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
      sw.mat.opacity = (1 - p) * 0.68;
    }

    // Farm Growth (35% faster in Sunny Daytime!)
    const farmLv = life?.getUpgrade ? life.getUpgrade('farm') : 1;
    const sunMult = (isDaytime ? 1.35 : 0.95) * (farmLv === 3 ? 1.75 : farmLv === 2 ? 1.35 : 1.0);
    for (const pl of world.farmPlots) {
      if (pl.active && pl.cropType && !pl.watered && farmLv >= 2) { pl.watered = true; world.refreshPlotVisual(pl); }
      if (pl.active && pl.cropType && pl.watered && pl.stage < 3) {
        pl.growTimer += dt * sunMult;
        if (pl.growTimer >= 7.2) {
          pl.growTimer = 0; pl.stage = Math.min(3, pl.stage + 1);
          world.refreshPlotVisual(pl);
          spawnBurst(pl.x, pl.y + 0.4, pl.z, 0xa8f26e, 7, 0.55);
          if (pl.stage === 3) spawnShockwave(pl.x, pl.y, pl.z, 0x98f25e, 2.0);
        }
      }
    }
    for (const at of world.appleTrees) {
      if (state.regions[at.region] && !at.hasApples) {
        at.regrowTimer -= dt;
        if (at.regrowTimer <= 0) { at.hasApples = true; at.fruitsGroup.visible = true; }
      }
    }

    // Fishing Update
    for (const fs of world.fishingSpots) {
      if (!state.regions[fs.region]) continue;
      fs.swimmers.forEach((sw) => {
        sw.angle += dt * sw.speed;
        sw.mesh.position.set(fs.waterX + Math.cos(sw.angle) * sw.r, -0.06, fs.waterZ + Math.sin(sw.angle) * sw.r);
        sw.mesh.rotation.z = -sw.angle;
      });
    }
    if (state.mode === 'fishing') {
      princess.getRodTipWorld(rodTipVec);
      fishState.timer -= dt;
      if (fishState.phase === 'waiting' && fishState.timer <= 0) {
        fishState.phase = 'bite'; fishState.timer = 2.8;
        AUDIO.playCatchFirefly(); addCamShake(0.10);
        spawnShockwave(fishState.bobX, 0.05, fishState.bobZ, 0x62e0ff, 2.4);
        spawnBurst(fishState.bobX, 0.2, fishState.bobZ, 0x82e8ff, 12, 0.85);
      } else if (fishState.phase === 'bite' && fishState.timer <= 0) {
        fishState.phase = 'waiting'; fishState.timer = 1.4;
      }
      const bobY = fishState.phase === 'bite' ? -0.14 + Math.sin(time * 24) * 0.11 : 0.04 + Math.sin(time * 3.5) * 0.03;
      bobberGroup.position.set(fishState.bobX, bobY, fishState.bobZ);
      const arr = fishingLine.geometry.attributes.position.array;
      arr[0] = rodTipVec.x; arr[1] = rodTipVec.y; arr[2] = rodTipVec.z;
      arr[3] = fishState.bobX; arr[4] = bobY + 0.06; arr[5] = fishState.bobZ;
      fishingLine.geometry.attributes.position.needsUpdate = true;
    }

    // Player Jump Physics
    if (state.mode === 'play' || state.mode === 'building') {
      if (state.pyOff > 0 || state.pyVel !== 0) {
        state.pyVel -= 18.5 * dt;
        state.pyOff += state.pyVel * dt;
        if(state.pyOff<=0){state.pyOff=state.pyVel=state.jumps=state.flip=0;state.landing=.25; AUDIO.playStep(.82)}
      }
    }

    state.sprinting=false;
    if (state.mode === 'play' || state.mode === 'building') {
      if (keys.has('KeyQ')) state.camYaw += dt * 1.6;
      const keyFwd = (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);
      const keyStr = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
      const fwd = Math.abs(joyVecY) > 0.08 ? joyVecY : keyFwd;
      const str = Math.abs(joyVecX) > 0.08 ? joyVecX : keyStr;

      if(fwd||str)life.rise();
      if (state.dashTimer > 0) {
        state.dashTimer -= dt;
        tryMovePlayer(state.px + state.dashDirX * 16.5 * dt, state.pz + state.dashDirZ * 16.5 * dt);
        state.speed = 1.3;
        afterimageTimer -= dt;
        if (afterimageTimer <= 0) { afterimageTimer = 0.06; spawnDashAfterimage(state.px, state.py + state.pyOff, state.pz); }
      } else if (Math.abs(fwd) > 0.01 || Math.abs(str) > 0.01) {
        const len = Math.max(1, Math.hypot(fwd, str));
        let speedBonus = hasSpeedPerk() ? 1.22 : 1.0;
        if (state.mounted) speedBonus *= 1.40;
        const moveSpd=life.pace(dt)*speedBonus;

        const sinY = Math.sin(state.camYaw), cosY = Math.cos(state.camYaw);
        const vx = (-sinY * (fwd / len) + cosY * (str / len)) * moveSpd;
        const vz = (-cosY * (fwd / len) - sinY * (str / len)) * moveSpd;

        const prevX = state.px, prevZ = state.pz;
        if (!tryMovePlayer(state.px + vx * dt, state.pz + vz * dt)) {
          if (!tryMovePlayer(state.px + vx * dt, state.pz)) tryMovePlayer(state.px, state.pz + vz * dt);
        }
        state.speed = THREE.MathUtils.clamp(Math.hypot(state.px - prevX, state.pz - prevZ) / Math.max(dt, 0.001) / 4.8, 0, 1.3);

        const targetYaw = Math.atan2(vx, vz);
        let diff = targetYaw - state.yaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        state.turnRate = diff * 8.0;
        state.yaw += diff * Math.min(1, dt * 13.5);

        if (state.mode === 'building') {
          state.cursorX = state.px + Math.sin(state.yaw) * 2.5;
          state.cursorZ = state.pz + Math.cos(state.yaw) * 2.5;
        }

        dustTimer -= dt;
        if (!life.watch.wet && dustTimer <= 0 && state.speed > 0.35 && state.pyOff < 0.1) {
          dustTimer = 0.22;
          spawnBurst(state.px, state.py + 0.08, state.pz, 0xdec4a6, 2, 0.28);
        }
      } else {
        state.speed *= Math.pow(0.05, dt);
        state.turnRate *= Math.pow(0.05, dt);
      }
    } else {
      state.speed = 0; state.turnRate = 0;
    }

    life.step(dt,time);princess.root.position.set(state.px,state.py+state.pyOff,state.pz);
    princess.root.rotation.y = state.yaw;
    princess.update(dt, time, state.speed, state.turnRate, state.oil, isDaytime);
    life.pose(dt,time);
    // Manor Cutaway & Automatic Castle Double Doors
    state.insideCastle=life.inside();
    state.cutawayBlend += ((state.insideCastle ? 1.0 : 0.0) - state.cutawayBlend) * Math.min(1, dt * 7.5);
    world.castleCutawayMats.forEach((m) => { m.opacity = THREE.MathUtils.lerp(1.0, 0.08, state.cutawayBlend); m.depthWrite = state.cutawayBlend < 0.15; });
    if (world.castleRoofProps) world.castleRoofProps.forEach((o) => { o.visible = state.cutawayBlend < 0.45; });
    if (world.castleDoors && world.castleDoors.leftPivot) {
      const zz = villagers.find((v) => v.id === 'zzj');
      const dPlayer = Math.hypot(state.px, state.pz + 36.3);
      const dZzj = zz && zz.group.visible ? Math.hypot(zz.x, zz.z + 36.3) : 99;
      const targetOpen = (dPlayer < 4.3 || dZzj < 3.6) ? 1.0 : 0.0;
      world.castleDoors.open += (targetOpen - world.castleDoors.open) * Math.min(1, Math.max(dt, 0.016) * 6.5);
      world.castleDoors.leftPivot.rotation.y = -world.castleDoors.open * 1.38;
      world.castleDoors.rightPivot.rotation.y = world.castleDoors.open * 1.38;
    }

    // Pets Update (Active companion follows player; others play at Pet Pavilion!)
    pets.forEach((p) => {
      if(life.pet(p,dt,time))return;
      if (p.id === 'fox' && state.mounted) {
        p.x = state.px; p.z = state.pz;
        const hop = state.speed > 0.1 ? Math.abs(Math.sin(time * 13.0)) * 0.12 : 0;
        p.group.position.set(state.px, state.py + state.pyOff + hop, state.pz);
        p.group.rotation.y = state.yaw;
        if (p.tail) p.tail.rotation.y = Math.sin(time * 12.0) * 0.5;
        return;
      }
      if (p.happyTimer > 0) {
        p.happyTimer -= dt;
        p.group.rotation.y += dt * 9.0;
        p.group.position.y = world.getWalkHeight(p.x, p.z) + Math.abs(Math.sin(time * 12)) * 0.22;
      } else if (state.activePetId === p.id && state.ownedPets.includes(p.id)) {
        if(life.watch.wet&&!p.isFlying)return;
        const targetX = state.px - Math.sin(state.yaw) * 1.45;
        const targetZ = state.pz - Math.cos(state.yaw) * 1.45;
        const dx = targetX - p.x, dz = targetZ - p.z, dist = Math.hypot(dx, dz);
        if (dist > 0.22) {
          const fSpd = Math.min(dist * 5.0, 7.8) * dt;
          p.x += (dx / dist) * fSpd; p.z += (dz / dist) * fSpd;
          p.group.rotation.y = Math.atan2(dx, dz);
        }
        const flyOff = p.isFlying ? 0.65 + Math.sin(time * 4.5) * 0.14 : Math.abs(Math.sin(time * 10.0)) * (dist > 0.25 ? 0.10 : 0);
        p.group.position.set(p.x, world.getWalkHeight(p.x, p.z) + flyOff, p.z);
      } else {
        p.phase += dt * 0.65;
        p.x = p.homeX + Math.cos(p.phase) * 0.95; p.z = p.homeZ + Math.sin(p.phase * 0.8) * 0.95;
        p.group.rotation.y = Math.atan2(-Math.sin(p.phase), Math.cos(p.phase * 0.8));
        const flyOff = p.isFlying ? 0.45 + Math.sin(time * 3.8 + p.phase) * 0.10 : 0;
        p.group.position.set(p.x, world.getWalkHeight(p.x, p.z) + flyOff, p.z);
      }
      if (p.tail) p.tail.rotation.y = Math.sin(time * 8.5 + p.phase) * 0.38;
    });

    // Lanterns, Fireflies & Star Coins
    for (const lan of world.lanterns) {
      if (!state.regions[lan.region]) continue;
      if (lan.lit) {
        const strength = (0.35 + 0.65 * lan.oil) * (0.93 + 0.07 * Math.sin(time * 8.0 + lan.phase)) * (isDaytime ? 0.35 : 1.0);
        lan.glassMat.color.setHex(0xffdf8c); lan.glassMat.emissive.setHex(0xf09529); lan.glassMat.emissiveIntensity = 1.45 * strength;
        lan.glowSprite.material.opacity = 0.78 * strength; lan.poolMat.opacity = isDaytime ? 0.05 : 0.36 * strength; lan.unlitSprite.material.opacity = 0.0;
      } else {
        lan.glassMat.color.setHex(0x64738a); lan.glassMat.emissiveIntensity = 0.0;
        lan.glowSprite.material.opacity = 0.0; lan.poolMat.opacity = 0.0;
        lan.unlitSprite.material.opacity = isDaytime ? 0.14 : (0.35 + 0.22 * Math.sin(time * 3.0 + lan.phase));
      }
    }
    const litSorted = world.lanterns.filter((l) => state.regions[l.region] && l.lit).sort((a, b) => ((a.x - state.px) ** 2 + (a.z - state.pz) ** 2) - ((b.x - state.px) ** 2 + (b.z - state.pz) ** 2));
    for (let i = 0; i < world.pointLightPool.length; i++) {
      const pl = world.pointLightPool[i];
      if (i < litSorted.length && !isDaytime) { pl.position.copy(litSorted[i].lightPos); pl.intensity = 1.9 * (0.4 + 0.6 * litSorted[i].oil); }
      else pl.intensity = 0;
    }

    const fireflyGrab = state.activePetId === 'owl' ? 5.2 : 1.65;
    for (const ff of fireflyList) {
      if (ff.caughtCooldown > 0) { ff.caughtCooldown -= dt; ff.sprite.visible = false; continue; }
      ff.sprite.visible = !isDaytime;
      if (isDaytime) continue;
      const a = time * ff.speed + ff.phase;
      const fx = ff.anchorX + Math.cos(a) * ff.radius, fz = ff.anchorZ + Math.sin(a * 1.3) * ff.radius;
      const fy = world.getTerrainHeight(fx, fz) + ff.heightOff + Math.sin(time * 2.4 + ff.phase) * 0.20;
      ff.sprite.position.set(fx, fy, fz);
      ff.sprite.material.opacity = 0.55 + 0.40 * Math.sin(time * 5.0 + ff.phase);
      if (state.mode === 'play' && Math.hypot(fx - state.px, fz - state.pz) < fireflyGrab) {
        ff.caughtCooldown = 12.0; state.oil = Math.min(1.0, state.oil + 0.14); state.fireflies += 1;
        AUDIO.playCatchFirefly();
        spawnBurst(fx, fy, fz, 0xd8ff70, 8, 0.7, true);
        spawnFloatingText(fx, fy + 0.3, fz, state.activePetId === 'owl' ? '🦉 雪鸮捕萤 +1✨' : '✨ 萤火虫 +1', false);
      }
    }
    for (const c of world.collectibles) {
      if (c.collected) { c.respawnTimer -= dt; if (c.respawnTimer <= 0) { c.collected = false; c.group.visible = true; } continue; }
      c.group.rotation.y = time * 2.4 + c.phase; c.group.position.y = c.y + Math.sin(time * 2.8 + c.phase) * 0.08;
      if (state.mode === 'play' && Math.hypot(c.x - state.px, c.z - state.pz) < (state.activePetId === 'fox' ? 3.5 : 1.55)) {
        c.collected = true; c.respawnTimer = 25.0; c.group.visible = false;
        state.coins += 5; AUDIO.playCoin();
        spawnBurst(c.x, c.y, c.z, 0xffd24c, 7, 0.65, true);
        spawnFloatingText(c.x, c.y + 0.3, c.z, '💰 +5', false);
      }
    }

    life.people(dt,time);

    // NEAREST INTERACTABLE SCAN (Crystal-Clear Descriptive Prompts!)
    state.nearTarget = null;
    if (state.mode === 'play' && !state.resting && state.pyOff<=0) {
      let best = 2.95;
      const check = (dist, type, obj, label) => { if (dist < best) { best = dist; state.nearTarget = { type, obj, dist, label }; } };
      life.scan(check);
      // Region Expansion Gates
      REGION_DEFS.filter((r) => r.id !== 'region_home').forEach((r) => {
        if (!state.regions[r.id] && world.regionGates[r.id]) {
          const g = world.regionGates[r.id].sign;
          check(Math.hypot(g.x - state.px, g.z - state.pz), 'region_gate', r, `[E] 🗺️ 查看并扩建【${r.name}】`);
        }
      });

      // 4 Kitchen Stations + Bedroom + Tailor Loom
      ['prepTable', 'fryStove', 'soupPot', 'bakeOven'].forEach((k) => {
        const st = world.castleStations[k];
        check(Math.hypot(st.x - state.px, st.z - state.pz), 'kitchen_station', st, `[E] 🍳 打开${st.label}（四灶料理厨房）`);
      });
      check(Math.hypot(-3.4 - state.px, -38.6 - state.pz), 'kitchen_counter', null, '[E] 🍽️ 招牌私房外卖柜（上架自动售卖）');
      check(Math.hypot(world.castleStations.loom.x - state.px, world.castleStations.loom.z - state.pz), 'loom', null, '[E] 👗 皇家织坊·织衣与换装');
      check(Math.hypot(world.castleStations.wardrobe.x - state.px, world.castleStations.wardrobe.z - state.pz), 'wardrobe', null, '[E] 👗 衣橱·换装');
      check(Math.hypot(world.castleStations.bed.x - state.px, world.castleStations.bed.z - state.pz), 'bed', null, '[E] 🛏️ 就寝休息（结算今日经营分红）');

      // Ranch Coop & Dairy Barn
      const coop = world.chickenCoop;
      check(Math.hypot(coop.x - state.px, coop.z - state.pz), 'coop', coop, coop.eggReady ? '[E] 🥚 拾取新鲜鸡蛋' : '[E] 🐔 投喂小麦缩短等待');
      if (state.regions.region_grove) {
        const barn = world.dairyBarn;
        check(Math.hypot(barn.x - state.px, barn.z - state.pz), 'barn', barn, barn.milkReady ? '[E] 🥛 收集牧场鲜牛奶' : '[E] 🐄 投喂小麦缩短等待');
      }

      // Region 3 Aquarium & Night Tavern
      if (state.regions.region_harbor) {
        const aq = world.aquariumInfo;
        check(Math.hypot(aq.x - state.px, aq.z - state.pz), 'aquarium', aq, '[E] 🏛️ 进入皇家水族收藏馆');
        const tv = world.tavernInfo;
        check(Math.hypot(tv.x - state.px, tv.z - state.pz), 'tavern', tv, nightNow ? '[E] 🍻 海风夜市酒馆（1.5×高价售菜！）' : '[E] 🍻 海风小酒馆（18:00开夜市）');
      }

      // Region 4 Grand Lighthouse & Future Horizon Compass
      if (state.regions.region_lighthouse) {
        const lh = world.lighthouseInfo;
        check(Math.hypot(lh.x - state.px, lh.z - state.pz), 'lighthouse', lh, state.lighthouseRestored ? '[E] 🗼 观星大灯塔庆典礼花' : '[E] 🗼 重燃百年观星大灯塔');
        const fc = world.futureHorizonBeacon;
        check(Math.hypot(fc.x - state.px, fc.z - state.pz), 'future_compass', fc, '[E] 🌫️ 查看远海未开放版图罗盘');
      }

      world.fireworkTubes.forEach((ft) => check(Math.hypot(ft.x - state.px, ft.z - state.pz), 'firework_tube', ft, '[E] 🎆 点燃庆典礼花'));

      // Farm Plots
      for (const pl of world.farmPlots) {
        if (!pl.active) continue;
        const d = Math.hypot(pl.x - state.px, pl.z - state.pz);
        if (d < 2.0) {
          const zName = pl.soilType === 'paddy' ? '水田插秧' : pl.soilType === 'garden' ? '花圃栽种' : '旱地播种';
          const lbl = pl.stage === 0 ? `[E] 🌱 ${zName}` : pl.stage === 3 ? `[E] ✨ 收获${ITEMS[pl.cropType].icon}${ITEMS[pl.cropType].name}` : !pl.watered ? '[E] 💧 浇水灌溉' : null;
          if (lbl) check(d, 'plot', pl, lbl);
        }
      }

      // Resource Nodes & Night Mushrooms
      for (const wn of world.woodNodes) if (state.regions[wn.region] && wn.hp > 0) check(Math.hypot(wn.x - state.px, wn.z - state.pz), 'wood', wn, '[E] 🪓 砍伐暖木');
      for (const on of world.oreNodes) if (state.regions[on.region] && on.hp > 0) check(Math.hypot(on.x - state.px, on.z - state.pz), 'ore', on, '[E] ⛏️ 开采紫晶矿');
      for (const pn of world.pearlNodes) if (state.regions[pn.region] && pn.ready) check(Math.hypot(pn.x - state.px, pn.z - state.pz), 'pearl', pn, '[E] 🦪 拾取海珍珠');
      for (const nm of world.nightMushrooms) if (nm.group.visible) check(Math.hypot(nm.x - state.px, nm.z - state.pz), 'night_shroom', nm, '[E] 🌙 采摘夜光灵菇（夜间奇珍）');
      for (const at of world.appleTrees) if (state.regions[at.region] && at.hasApples) check(Math.hypot(at.x - state.px, at.z - state.pz), 'apple_tree', at, '[E] 🍎 摇摘红富士苹果');

      for (const fs of world.fishingSpots) {
        if (state.regions[fs.region]) {
          check(Math.hypot(fs.standX - state.px, fs.standZ - state.pz), 'fish_spot', fs, `[E] 🎣 ${fs.name}抛竿`);
        }
      }

      for (const pet of pets) {
        if (pet.id === 'fox' && state.mounted) continue;
        const owned = state.ownedPets.includes(pet.id);
        check(Math.hypot(pet.x - state.px, pet.z - state.pz), 'pet', pet, owned ? `[E] ❤️ 抚摸${pet.name}` : `[E] 🐾 了解并领养${pet.name}`);
      }
      for (const lan of world.lanterns) {
        if (state.regions[lan.region] && (!lan.lit || lan.oil < 0.78)) {
          check(Math.hypot(lan.x - state.px, lan.z - state.pz), 'lantern', lan, `[E] 🏮 点亮${lan.name}`);
        }
      }
      for (const v of villagers) {
        if (!life.town.available(v)||!v.group.visible) continue;
        const hasWant = v.order && (state.bag[v.order.itemId] || 0) > 0;
        const lbl = hasWant ? `[E] 💖 向${v.name}交付${ITEMS[v.order.itemId].name}` : `[E] 💬 ${v.name}（${v.title}）`;
        check(Math.hypot(v.x - state.px, v.z - state.pz), 'npc', v, lbl);
      }
    }

    if(life.watch.wet){state.nearTarget=null;elPrompt.classList.add('hidden')}else if(state.resting){elPrompt.textContent='E　起身';elPrompt.classList.remove('hidden');}else if (state.mode === 'fishing') {
      elPrompt.textContent = fishState.phase === 'bite' ? '❗ 鱼儿咬钩了！快按 [Space / 点击] 提竿！' : '🎣 静待浮漂下沉咬钩…';
      elPrompt.classList.remove('hidden');
    } else if (state.nearTarget && state.mode === 'play') {
      elPrompt.textContent=life.prompt(state.nearTarget);
      elPrompt.classList.remove('hidden');
    } else {
      elPrompt.classList.add('hidden');
    }

    // Petals & Bursts
    for (const p of petals) {
      p.mesh.position.y -= p.vy * dt; p.mesh.position.x += Math.sin(time * 1.4 + p.phase) * 0.24 * dt; p.mesh.position.z += Math.cos(time * 1.1 + p.phase) * 0.2 * dt;
      p.mesh.rotation.x += dt * 1.5; p.mesh.rotation.y += dt * 1.9;
      if (p.mesh.position.y < p.anchor.y - 2.2) p.mesh.position.set(p.anchor.x + (Math.random() - 0.5) * 6, p.anchor.y + 2.4 + Math.random() * 1.5, p.anchor.z + (Math.random() - 0.5) * 6);
    }
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i]; b.age += dt;
      if (b.age >= b.life) { scene.remove(b.sprite); b.sprite.material.dispose(); bursts.splice(i, 1); continue; }
      b.sprite.position.x += b.vx * dt; b.sprite.position.y += b.vy * dt; b.sprite.position.z += b.vz * dt;
      b.vy -= b.grav * dt; b.sprite.material.opacity = (1 - b.age / b.life) * 0.88;
    }

    // CINEMATIC ADAPTIVE CAMERA
    const sinCam = Math.sin(state.camYaw), cosCam = Math.cos(state.camYaw);
    const shakeX = state.camShake > 0 ? (Math.random() - 0.5) * state.camShake : 0;
    const shakeY = state.camShake > 0 ? (Math.random() - 0.5) * state.camShake : 0;
    const smooth = 1 - Math.pow(0.0012, dt);
    const focusY = state.py + state.pyOff;

    if(life.camera(dt,time)){}else if(state.mode==='title'){
      const sway = Math.sin(time * 0.35) * 0.45;
      camera.position.set(state.px + 1.0 + sway, state.py + 3.5, state.pz + 8.8);
      camera.lookAt(state.px + 0.9, state.py + 1.85, state.pz - 12.0);
    } else if (state.mode === 'cooking_3d') {
      const p=cookLive.stationTarget;
      camera.position.lerp(new THREE.Vector3(state.px+2.2,state.py+2.78,state.pz+3.18),smooth);
      camera.lookAt((state.px+p.x)/2,state.py+.99,(state.pz+p.z)/2);
    } else if (state.mode === 'tailor_dock' || state.mode === 'tailoring_3d') {
      camera.position.x += ((state.px + 0.4) - camera.position.x) * smooth + shakeX;
      camera.position.y += ((state.py + 1.95) - camera.position.y) * smooth + shakeY;
      camera.position.z += ((state.pz + 4.1) - camera.position.z) * smooth;
      camera.lookAt(state.px, state.py + 0.95, state.pz - 0.3);
    } else {
      const effPitch = state.camPitch;
      const effDist = state.insideCastle ? Math.min(state.camDist, 8.4) : state.camDist;
      const horizDist = Math.cos(effPitch) * effDist, vertDist = Math.sin(effPitch) * effDist;
      const desiredCamX = state.px + sinCam * horizDist;
      const desiredCamZ = state.pz + cosCam * horizDist;
      const desiredCamY = Math.max(world.getWalkHeight(desiredCamX, desiredCamZ) + 1.35, focusY + 1.25 + vertDist);

      camera.position.x += (desiredCamX - camera.position.x) * smooth + shakeX;
      camera.position.y += (desiredCamY - camera.position.y) * smooth + shakeY;
      camera.position.z += (desiredCamZ - camera.position.z) * smooth;
      camera.lookAt(state.px - sinCam * 1.1 + cosCam * 0.35, focusY + (state.insideCastle ? 1.15 : 1.5), state.pz - cosCam * (state.insideCastle ? 0.8 : 3.6));
    }

    for (const cg of world.canopyGroups) {
      const op = THREE.MathUtils.smoothstep(camera.position.distanceTo(cg.center), cg.radius * 0.65, cg.radius * 1.35);
      cg.mat.opacity = THREE.MathUtils.lerp(0.20, 1.0, op);
    }

    updateHud();life.hud();
  }

  life=window.winterLife({state,world,scene,camera,renderer,princess,villagers,servants,spawnFloatingText,addCamShake,evaluateAchievements,pets,keys,ITEMS,COOK_RECIPES,STORY_CHAPTERS,AUDIO,MODELS,hemiLight,sunLight,ambientLight,fillLight,cookLive,elCookQteHud,elCookNeedle,elCookQteZone,elBtnClaimChapter,openModal,closeModal,openKitchenModal,openRegionMapModal,openBackpackModal,openHandbookModal,openTailorDock,openBuildDock,openPetShopModal,service,deliverVillagerOrder,eatItemIn3D,triggerQuestGuide,toggleFoxMount,triggerJump,triggerPetalDash,addItem,addXp,getHour,isNightTime,saveProgress,updateLitCount,showToast,spawnBurst,spawnShockwave,launchFirework,spawnSkyLantern,executeFullSleep});
  window.__GAME_STATE__=state;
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
    if(document.hidden)return; tick(dt,now*.001);
    renderer.render(scene,camera);life.rendered();
  }
  requestAnimationFrame(animate);
})();
