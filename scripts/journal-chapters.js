const popOrder={clock:0,garden:1,map:2,cafe:3,camera:4,music:5};
// Chapter indices stay stable for the deferred focus content.
const chapters=[
 {label:'专注',en:'FOCUS & NOTES',sub:'番茄钟 · 今日小事',icon:'◷',color:'#d7ad58',keys:['clock','garden']},
 {label:'习惯',en:'LITTLE HABITS',sub:'每日习惯 · 打卡',icon:'✿',color:'#9eb39a',keys:['garden']},
 {label:'心情',en:'MOOD & MUSIC',sub:'心情 · 壁纸 · 音乐',icon:'♫',color:'#ca8c79',keys:['music']},
 {label:'地图',en:'TRAVEL MAP',sub:'旅行地图 · 明信片',icon:'◇',color:'#92b4c0',keys:['map']},
 {label:'咖啡',en:'SLOW CAFE',sub:'咖啡馆 · 配方收藏',icon:'☕',color:'#d5ae65',keys:['cafe']},
 {label:'相册',en:'TRAVEL ALBUM',sub:'旅途照片 · 剪贴页',icon:'▣',color:'#c98f81',keys:['camera']},
 {label:'设置',en:'SETTINGS',sub:'显示 · 音量 · 存档',icon:'⚙',color:'#d9c6a2',keys:[]}
];
// The focus chapter remains registered at index 0 for its later migration.
const chapterBookmarks=[
 {chapter:1,color:'#914e44',edge:'#55302b',thread:'#e1ae75',length:1.04},
 {chapter:2,color:'#c2a078',edge:'#79583d',thread:'#976344',length:.96},
 {chapter:3,color:'#647762',edge:'#3a4c3c',thread:'#d1b084',length:1.10},
 {chapter:4,color:'#657a82',edge:'#394d54',thread:'#cbb393',length:1.00},
 {chapter:5,color:'#a47a49',edge:'#5b412d',thread:'#e3bf8b',length:1.13},
 {chapter:6,color:'#84677a',edge:'#4d3747',thread:'#d5ab88',length:1.03}
];

function chapterNumber(index){return chapterBookmarks.findIndex(bookmark=>bookmark.chapter===index)+1}
