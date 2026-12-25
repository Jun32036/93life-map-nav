const spx=q=>'https://shopee.tw/search?keyword='+encodeURIComponent(q);
const momoS=q=>'https://www.momoshop.com.tw/search/searchShop.jsp?keyword='+encodeURIComponent(q);
const GEAR=[
 ['local_laundry_service','洗衣',[
  {id:'bag',lv:1,n:'ELPHECO Packgo 洗走袋',d:'120L、耐重 15KG、防水；背著走樓梯，雙手空出來',p:null,m:'https://www.momoshop.com.tw/goods/GoodsDetail.jsp?i_code=14714013',q:'ELPHECO 洗走袋'},
  {id:'pods',lv:1,n:'ARIEL 4D 抗菌洗衣膠囊 30 顆',d:'一次一顆，只帶需要的顆數；先確認洗衣店是否自動投放洗劑',p:259,m:'https://www.momoshop.com.tw/product/14905019',q:'ARIEL 洗衣膠囊'},
  {id:'netfine',lv:1,n:'COGIT 3D 細網洗衣袋',d:'內褲、襪子；小件留在袋內一起烘',p:null,m:'https://www.momoshop.com.tw/TP/TP0008013/goodsDetail/TP00080130000167',q:'細網 洗衣袋'},
  {id:'netbig',lv:1,n:'大號粗網洗衣袋 1 到 2 個',d:'上衣、褲子，裝七分滿',p:null,ms:'洗衣袋 大號 粗網',q:'洗衣袋 大號 粗網'},
  {id:'rack',lv:3,n:'日創生活 12 夾摺疊曬衣架',d:'可摺疊收納；烘不乾的小件應急晾',p:null,m:'https://www.momoshop.com.tw/TP/TP0000103/goodsDetail/TP00001030000358',q:'摺疊 曬衣架 12夾'},
  {id:'podsbulk',lv:0,n:'ARIEL 大容量袋裝 70–98 顆',d:'一次買足一年份',p:739,m:'https://www.momoshop.com.tw/TP/TP0001308/goodsDetail/TP00013080000264',q:'ARIEL 洗衣球 大容量'}]],
 ['bolt','電器',[
  {id:'ext',lv:1,n:'延長線',d:'房內插座集中在同一面牆，下方只有兩個；簽約時代管建議自備',p:null,ms:'延長線 過載保護',q:'延長線 過載保護'},
  {id:'fan',lv:1,n:'AXL Global 8 吋無線摺疊伸縮風扇',d:'USB 充電、可摺疊，不用找插座',p:1290,m:'https://www.momoshop.com.tw/TP/TP0000496/goodsDetail/TP00004960000196',q:'無線 摺疊 伸縮 風扇'},
  {id:'roommi',lv:1,n:'Roommi 輕量除濕機',d:'3 kg、每日 750 ml、7 坪內；衣服交給洗衣店烘',p:2480,o:'https://www.tk3c.com/product/211894',on:'燦坤',m:'https://www.momoshop.com.tw/product/8089397',q:'Roommi 除濕機'},
  {id:'vac',lv:2,n:'THOMSON USB 手持無線吸塵器 TM-SAV66DU',d:'Type-C 充電、HEPA；床邊、桌面、地板隨手吸',p:888,m:'https://www.momoshop.com.tw/product/15211795',q:'手持 無線 吸塵器 輕量'},
  {id:'fanalt',lv:0,n:'Xiaomi 智慧直流變頻循環扇',d:'底座 20 cm、最低 28.4 dB，需插電',p:null,o:'https://www.mi.com/tw/product/xiaomi-smart-desktop-air-circulation-fan/',on:'小米官網',q:'小米 直流變頻 循環扇'},
  {id:'polo',lv:0,n:'Hysure Polo 空氣清淨除濕機',d:'45W、HEPA，除濕加清淨',p:2690,m:'https://www.momoshop.com.tw/TP/TP0008131/goodsDetail/TP00081310000207',q:'Hysure Polo 除濕機'}]],
 ['lightbulb','夜間與照明',[
  {id:'nightlight',lv:1,n:'圓形磁吸人體感應燈 2 到 3 顆',d:'門口、床邊、浴室，人到就亮',p:48,m:'https://www.momoshop.com.tw/TP/TP0000175/goodsDetail/TP00001750000679',q:'磁吸 人體感應燈'},
  {id:'headlamp',lv:2,n:'KINYO USB 充電輕量頭燈 LED-719',d:'停電、樓梯、找東西時雙手空著',p:null,m:'https://www.momoshop.com.tw/TP/TP0005409/goodsDetail/TP00054090000539',q:'充電 頭燈 輕量'},
  {id:'lightbar',lv:0,n:'Mufasa 人體感應燈條 40 cm',d:'磁吸、三色光',p:219,m:'https://www.momoshop.com.tw/TP/TP0001290/goodsDetail/TP00012900000044',q:'人體感應 燈條 磁吸'}]],
 ['two_wheeler','通勤',[
  {id:'bikelight',lv:1,n:'BV 300 流明自行車前後燈組',d:'USB 充電、IPX4、免工具快拆；白天也開閃爍',p:639,m:'https://www.momoshop.com.tw/product/9993963',q:'自行車燈 前後燈組 USB充電'}]],
 ['umbrella','雨天',[
  {id:'raincoat',lv:1,n:'雨傘王 BigRed 包輕天一件式雨衣',d:'590 g、背後反光條、附收納袋；通勤只有 5–12 分鐘，穿脫快',p:690,m:'https://www.momoshop.com.tw/product/11941635',q:'一件式雨衣 輕量 反光',c:'不進洗衣機、不可烘；掛浴室開暖風機乾燥，髒了用濕布擦或蓮蓬頭沖'},
  {id:'rain2p',lv:0,n:'兩件式雨衣（上衣加雨褲）',d:'風大的冬天比一件式穩，褲管和鞋子比較乾；183 cm 選 XL 以上，雨褲要蓋到鞋面',p:null,ms:'兩件式雨衣 機車 反光',q:'兩件式雨衣 機車 反光',c:'不進洗衣機、不可烘；上衣和雨褲分開掛，內側朝外晾到全乾'},
  {id:'raincoat2',lv:0,n:'SNOWSTORMI GL-S 側開秒穿雨衣',d:'側開、反光條、接縫熱壓',p:980,m:'https://www.momoshop.com.tw/product/13523038',q:'側開 一件式雨衣',c:'不進洗衣機、不可烘；掛浴室開暖風機乾燥'},
  {id:'shoecover',lv:1,n:'防水鞋套（加長、止滑底）',d:'套在球鞋外，依鞋碼選大一號；鞋子不濕就不用處理濕鞋',p:null,ms:'防水鞋套 機車 加長 止滑',q:'防水鞋套 機車 加長 止滑',c:'沖掉泥沙後掛浴室晾乾，不可烘'},
  {id:'seatcover',lv:1,n:'機車坐墊防水套（鬆緊帶）',d:'平常收在車廂，停車時套上、騎之前拆掉；露天車位風大，選有鬆緊帶或扣環的',p:null,ms:'機車 坐墊 防水套 鬆緊帶',q:'機車 坐墊 防水套 鬆緊帶',c:'甩乾後帶回房攤開晾，乾了再收進車廂'},
  {id:'drybag',lv:1,n:'防水收納袋 20L',d:'在一樓把濕雨衣和鞋套裝進去再上樓，樓梯和走廊不滴水',p:null,ms:'防水袋 20L',q:'防水袋 20L',c:'用完翻面擦乾'},
  {id:'doorhook',lv:1,n:'門後掛勾（免釘免貼）',d:'掛在浴室門板上晾雨衣；租約不可釘掛，也不要用會掉漆的黏貼式掛勾',p:null,ms:'門後掛勾 免釘',q:'門後掛勾 免釘'},
  {id:'cartowel',lv:1,n:'超細纖維擦車巾 2 條',d:'一條放車廂擦坐墊和後照鏡，一條放房間替換',p:null,ms:'超細纖維 擦車巾',q:'超細纖維 擦車巾',c:'可洗可烘；不加柔軟精，會變得不吸水'},
  {id:'helmetbag',lv:2,n:'安全帽防水袋',d:'安全帽帶上樓，不掛在車上淋雨',p:null,ms:'安全帽 防水袋',q:'安全帽 防水袋',c:'內襯拆下來手洗，放浴室開乾燥模式；整頂不可進洗衣機或烘衣機'},
  {id:'visor',lv:2,n:'安全帽鏡片防潑水噴劑',d:'雨天視線比較清楚；大約每月補噴一次',p:null,ms:'安全帽 鏡片 防潑水',q:'安全帽 鏡片 防潑水'}],'停在露天車位：坐墊和安全帽不淋濕，濕雨衣不進房間；雨衣一件式或兩件式擇一就好'],
 ['ac_unit','冬天',[
  {id:'windjkt',lv:1,n:'防風防潑水外套（帶反光條）',d:'騎車最外層，深藍或炭灰；L 號先確認袖長到手腕',p:null,ms:'防風 防潑水 外套 男 反光',q:'防風 防潑水 外套 男 反光',c:'少洗；拉鍊拉上、裝粗網袋、不加柔軟精；低溫烘 20 分鐘可以恢復潑水'},
  {id:'fleece',lv:1,n:'刷毛或搖粒絨中層外套',d:'聚酯材質，室內穿、騎車時穿在防風外套裡',p:null,ms:'刷毛外套 男 素色',q:'刷毛外套 男 素色',c:'翻面裝網袋，中低溫烘；不加柔軟精，少和毛巾一起洗，比較不起毛球'},
  {id:'baselayer',lv:1,n:'聚酯保暖內層長袖 2 件',d:'選運動用的聚酯保暖層；多數發熱衣含嫘縈、洗標寫不可烘，買前先看',p:null,ms:'保暖 排汗 長袖 內層 男 聚酯',q:'保暖 排汗 長袖 內層 男',c:'可洗可烘，低溫'},
  {id:'gloves',lv:1,n:'防風防潑水機車手套（可觸控）',d:'手指長，選 L 或 XL；冬天騎車手最先冷',p:null,ms:'機車手套 防風 防潑水 觸控',q:'機車手套 防風 防潑水 觸控',c:'不進洗衣機；濕布擦表面，裡面塞紙巾，放浴室開乾燥模式'},
  {id:'neckwarmer',lv:2,n:'刷毛脖圍',d:'比圍巾安全，不會被風吹開或捲進車輪；可以拉高擋風',p:null,ms:'刷毛 脖圍 素色',q:'刷毛 脖圍 素色',c:'裝細網袋，可洗可烘'},
  {id:'vest',lv:2,n:'化纖保暖背心',d:'比羽絨好照顧，濕了也保暖；穿在外套裡不顯眼',p:null,ms:'保暖背心 男 化纖 輕量',q:'保暖背心 男 輕量',c:'裝粗網袋，低溫烘到完全乾，沒乾透會有味道'},
  {id:'warmsocks',lv:2,n:'厚襪 3 雙',d:'聚酯或混紡；純羊毛烘了會縮，不要買',p:null,ms:'厚襪 男 保暖',q:'厚襪 男 保暖',c:'裝細網袋，跟衣服一起洗烘'},
  {id:'beanie',lv:3,n:'素色毛帽（壓克力纖維）',d:'深藍或炭灰；羊毛材質不能烘',p:null,ms:'毛帽 男 素色',q:'毛帽 男 素色',c:'裝細網袋，低溫烘'},
  {id:'eblanket',lv:3,n:'單人電熱毯（可定時）',d:'房間太冷時用；睡前開、設定自動關，比電暖器省電',p:null,ms:'電熱毯 單人 定時',q:'電熱毯 單人 定時',c:'多數不可機洗、不可烘；上面鋪一層床單，只洗床單'}],'全部選可以進烘衣機的材質：洗標方框裡有圓圈才買，圈內一點用低溫；不能烘的東西掛浴室，開暖風機的乾燥模式'],
 ['cleaning_services','垃圾與清潔',[
  {id:'trashlid',lv:1,n:'日創生活 帶蓋防臭垃圾桶',d:'有蓋、內凹提手',p:75,m:'https://www.momoshop.com.tw/TP/TP0000103/goodsDetail/TP00001030002465',q:'帶蓋 防臭 垃圾桶 小'},
  {id:'foodbags',lv:1,n:'垃圾袋與廚餘密封袋',d:'分類、密封',p:null,ms:'垃圾袋 密封袋',q:'垃圾袋 密封袋'},
  {id:'wipe',lv:1,n:'濕紙巾與清潔抹布',d:'餐後擦桌',p:null,ms:'濕紙巾 抹布',q:'濕紙巾 抹布'},
  {id:'trashalt',lv:0,n:'Dagebeno 滑動開蓋提手垃圾桶',d:'滑蓋、自帶提手',p:null,m:'https://www.momoshop.com.tw/product/13464914',q:'滑蓋 提手 垃圾桶'}]],
 ['bed','睡眠與房間',[
  {id:'moldex',lv:1,n:'MOLDEX BP01 泡棉耳塞',d:'NRR 33 dB，4 枚入',p:69,m:'https://www.momoshop.com.tw/TP/TP0003593/goodsDetail/TP00035930000005',q:'MOLDEX 耳塞'},
  {id:'a30',lv:2,n:'soundcore Sleep A30',d:'睡眠降噪 30 dB、側睡設計',p:5680,m:'https://www.momoshop.com.tw/product/14479901',q:'soundcore Sleep A30'},
  {id:'curtain',lv:3,n:'背膠全遮光窗簾',d:'深色，比窗框各多 10 到 20 cm',p:null,ms:'背膠 全遮光 窗簾',q:'背膠 全遮光 窗簾'},
  {id:'foodbox',lv:3,n:'密封食品收納盒',d:'防乾糧招蟲',p:null,ms:'食品 密封 收納盒',q:'食品 密封 收納盒'}]]
];
const LV=[['替代',''],['先買','g'],['升級','y'],['視需求','p']];
