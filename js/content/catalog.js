(function (NS) {
  'use strict';

  var THEMES = [
    { id: 'cartoon', title: '原创伙伴', hint: '可爱的小动物朋友', color: '#E24B4A' },
    { id: 'fantasy', title: '梦幻王国', hint: '独角兽和魔法', color: '#A6539E' },
    { id: 'animal', title: '小动物', hint: '毛茸茸的朋友', color: '#D85A30' },
    { id: 'sweet', title: '甜品屋', hint: '甜甜的下午茶', color: '#D4537E' },
    { id: 'insect', title: '小昆虫', hint: '翅膀和壳', color: '#639922' },
    { id: 'plant', title: '小植物', hint: '会开花会长大', color: '#BA7517' }
  ];

  var BRUSHES = [
    { id: 'crayon', title: '蜡笔', hint: '粗粗的，有颗粒' },
    { id: 'marker', title: '马克笔', hint: '平平的，很顺滑' },
    { id: 'watercolor', title: '水彩笔', hint: '淡淡的，透明' },
    { id: 'glitter', title: '亮片笔', hint: '会闪闪发光' }
  ];

  var MATERIALS = [
    {
      id: 'nailong', theme: 'cartoon', title: '团团龙',
      outline: './assets/generated/nailong.webp',
      palette: ['#FBE7A1', '#EF9F27', '#F6C9D8', '#85B7EB'],
      brushes: ['crayon', 'marker', 'glitter'],
      fact: '团团龙是一只圆滚滚的小恐龙。', difficulty: 1
    },
    {
      id: 'kuromi', theme: 'cartoon', title: '月牙猫',
      outline: './assets/generated/kuromi.webp',
      palette: ['#2C2C2A', '#D4537E', '#F6C9D8', '#B79ACF'],
      brushes: ['crayon', 'glitter'],
      fact: '月牙猫爱戴一顶小黑帽。', difficulty: 1
    },
    {
      id: 'judy', theme: 'cartoon', title: '喇叭兔',
      outline: './assets/generated/judy.webp',
      palette: ['#B79ACF', '#85B7EB', '#FBE7A1', '#F6C9D8'],
      brushes: ['marker', 'crayon'],
      fact: '喇叭兔有一对长长的大耳朵。', difficulty: 1
    },
    {
      id: 'pika', theme: 'cartoon', title: '闪电鼠',
      outline: './assets/generated/pika.webp',
      palette: ['#FBE7A1', '#E24B4A', '#2C2C2A', '#85B7EB'],
      brushes: ['crayon', 'glitter'],
      fact: '闪电鼠的尾巴像一道闪电。', difficulty: 1
    },
    {
      id: 'cinnamoroll', theme: 'cartoon', title: '云朵狗',
      outline: './assets/generated/cinnamoroll.webp',
      palette: ['#FFFFFF', '#85B7EB', '#F6C9D8', '#FBE7A1'],
      brushes: ['watercolor', 'crayon'],
      fact: '云朵狗的大耳朵像两片云。', difficulty: 1
    },
    {
      id: 'melody', theme: 'cartoon', title: '粉帽兔',
      outline: './assets/generated/melody.webp',
      palette: ['#F6C9D8', '#FFFFFF', '#FBE7A1', '#85B7EB'],
      brushes: ['watercolor', 'glitter'],
      fact: '粉帽兔最喜欢它的小粉帽。', difficulty: 1
    },
    {
      id: 'cloudpup', theme: 'cartoon', title: '卷尾狗',
      outline: './assets/generated/cloudpup.webp',
      palette: ['#FFFFFF', '#FBE7A1', '#85B7EB', '#F6C9D8'],
      brushes: ['crayon', 'watercolor'],
      fact: '小狗的尾巴卷起来像一朵云。', difficulty: 2
    },
    {
      id: 'starbear', theme: 'cartoon', title: '星星熊',
      outline: './assets/generated/starbear.webp',
      palette: ['#D8B48C', '#FBE7A1', '#F6C9D8', '#85B7EB'],
      brushes: ['crayon', 'marker'],
      fact: '小熊头顶有一颗亮亮的星星。', difficulty: 1
    },
    {
      id: 'unicorn', theme: 'fantasy', title: '独角兽',
      outline: './assets/generated/unicorn.webp',
      palette: ['#F4C0D1', '#B79ACF', '#FBE7A1', '#85B7EB'],
      brushes: ['glitter', 'crayon', 'watercolor'],
      fact: '独角兽是传说里的动物，颜色随你设计。', difficulty: 1
    },
    {
      id: 'mermaid', theme: 'fantasy', title: '美人鱼',
      outline: './assets/generated/mermaid.webp',
      palette: ['#85B7EB', '#A8D8C8', '#F4C0D1', '#FBE7A1'],
      brushes: ['watercolor', 'glitter'],
      fact: '美人鱼住在童话里，海里没有哦。', difficulty: 1
    },
    {
      id: 'princess', theme: 'fantasy', title: '小公主',
      outline: './assets/generated/princess.webp',
      palette: ['#F4C0D1', '#D4537E', '#FBE7A1', '#B79ACF'],
      brushes: ['crayon', 'glitter'],
      fact: '公主的故事有很多版本，你可以画自己的。', difficulty: 1
    },
    {
      id: 'castle', theme: 'fantasy', title: '糖果城堡',
      outline: './assets/generated/castle.webp',
      palette: ['#F4C0D1', '#FBE7A1', '#85B7EB', '#D4537E'],
      brushes: ['marker', 'glitter'],
      fact: '真的城堡有厚厚的墙，用来保护里面的人。', difficulty: 2
    },
    {
      id: 'fairy', theme: 'fantasy', title: '小仙子',
      outline: './assets/generated/fairy.webp',
      palette: ['#A8D8C8', '#F4C0D1', '#FBE7A1', '#B79ACF'],
      brushes: ['glitter', 'watercolor'],
      fact: '小仙子住在故事里，你可以给它画翅膀。', difficulty: 1
    },
    {
      id: 'rainbow', theme: 'fantasy', title: '彩虹和云',
      outline: './assets/generated/rainbow.webp',
      palette: ['#E24B4A', '#EF9F27', '#639922', '#85B7EB'],
      brushes: ['watercolor', 'marker'],
      fact: '彩虹是阳光穿过小水滴变出来的。', difficulty: 1
    },
    {
      id: 'crown', theme: 'fantasy', title: '宝石皇冠',
      outline: './assets/generated/crown.webp',
      palette: ['#FBE7A1', '#D4537E', '#85B7EB', '#B79ACF'],
      brushes: ['glitter', 'marker'],
      fact: '宝石有很多切面，会把光反射到各处。', difficulty: 2
    },
    {
      id: 'star', theme: 'fantasy', title: '微笑小星星',
      outline: './assets/generated/star.webp',
      palette: ['#FBE7A1', '#EF9F27', '#85B7EB', '#F4C0D1'],
      brushes: ['glitter', 'crayon'],
      fact: '星星自己是会发光的大火球。', difficulty: 1
    },
    {
      id: 'icequeen', theme: 'fantasy', title: '冰雪女王',
      outline: './assets/generated/icequeen.webp',
      palette: ['#85B7EB', '#FFFFFF', '#B79ACF', '#FBE7A1'],
      brushes: ['glitter', 'watercolor', 'crayon'],
      fact: '冰是水在很冷的时候结成的，会滑滑的。', difficulty: 2
    },
    {
      id: 'wishprincess', theme: 'fantasy', title: '星愿公主',
      outline: './assets/generated/wishprincess.webp',
      palette: ['#F4C0D1', '#FBE7A1', '#B79ACF', '#85B7EB'],
      brushes: ['glitter', 'crayon'],
      fact: '许愿星是故事里闪闪发亮的小星星。', difficulty: 1
    },
    {
      id: 'roseprincess', theme: 'fantasy', title: '玫瑰公主',
      outline: './assets/generated/roseprincess.webp',
      palette: ['#E24B4A', '#D4537E', '#F4C0D1', '#639922'],
      brushes: ['crayon', 'watercolor'],
      fact: '玫瑰的花瓣一层包着一层。', difficulty: 2
    },
    {
      id: 'moonfairy', theme: 'fantasy', title: '月光仙子',
      outline: './assets/generated/moonfairy.webp',
      palette: ['#B79ACF', '#FBE7A1', '#85B7EB', '#FFFFFF'],
      brushes: ['glitter', 'watercolor'],
      fact: '月亮自己不发光，是反射太阳的光。', difficulty: 2
    },
    {
      id: 'pearlprincess', theme: 'fantasy', title: '珍珠海公主',
      outline: './assets/generated/pearlprincess.webp',
      palette: ['#85B7EB', '#A8D8C8', '#F4C0D1', '#FFFFFF'],
      brushes: ['watercolor', 'glitter'],
      fact: '珍珠长在贝壳里，圆圆的会反光。', difficulty: 2
    },
    {
      id: 'littleangel', theme: 'fantasy', title: '云端小天使',
      outline: './assets/generated/littleangel.webp',
      palette: ['#FFFFFF', '#FBE7A1', '#85B7EB', '#F4C0D1'],
      brushes: ['watercolor', 'glitter'],
      fact: '天使是故事里带翅膀的善良角色。', difficulty: 1
    },
    {
      id: 'flowerfairy', theme: 'fantasy', title: '花仙子',
      outline: './assets/generated/flowerfairy.webp',
      palette: ['#F4C0D1', '#D4537E', '#639922', '#FBE7A1'],
      brushes: ['watercolor', 'crayon'],
      fact: '花朵的颜色来自花瓣里的小色素。', difficulty: 2
    },
    {
      id: 'candywitch', theme: 'fantasy', title: '糖果女巫',
      outline: './assets/generated/candywitch.webp',
      palette: ['#D4537E', '#F4C0D1', '#FBE7A1', '#B79ACF'],
      brushes: ['marker', 'glitter'],
      fact: '女巫是童话里会魔法的人。', difficulty: 2
    },
    {
      id: 'sparkbeast', theme: 'fantasy', title: '电光小兽',
      outline: './assets/generated/sparkbeast.webp',
      palette: ['#FBE7A1', '#EF9F27', '#2C2C2A', '#F4C0D1'],
      brushes: ['crayon', 'glitter'],
      fact: '闪电是天空里一下一下的放电。', difficulty: 1
    },
    {
      id: 'pocketcat', theme: 'fantasy', title: '口袋机器猫',
      outline: './assets/generated/pocketcat.webp',
      palette: ['#85B7EB', '#FFFFFF', '#E24B4A', '#FBE7A1'],
      brushes: ['marker', 'crayon'],
      fact: '铃铛一摇就会叮当响。', difficulty: 1
    },
    {
      id: 'redhero', theme: 'fantasy', title: '红披风小英雄',
      outline: './assets/generated/redhero.webp',
      palette: ['#E24B4A', '#FBE7A1', '#85B7EB', '#2C2C2A'],
      brushes: ['marker', 'crayon'],
      fact: '披风是英雄故事里常见的装扮。', difficulty: 2
    },
    {
      id: 'webhero', theme: 'fantasy', title: '蛛网小英雄',
      outline: './assets/generated/webhero.webp',
      palette: ['#2C2C2A', '#E24B4A', '#85B7EB', '#FBE7A1'],
      brushes: ['crayon', 'marker'],
      fact: '蜘蛛丝很细，却很结实。', difficulty: 2
    },
    {
      id: 'starninja', theme: 'fantasy', title: '星星小忍者',
      outline: './assets/generated/starninja.webp',
      palette: ['#2C2C2A', '#B79ACF', '#E24B4A', '#FBE7A1'],
      brushes: ['marker', 'crayon'],
      fact: '忍者是日本故事里的武士角色。', difficulty: 2
    },
    {
      id: 'magicschoolgirl', theme: 'fantasy', title: '双马尾魔法少女',
      outline: './assets/generated/magicschoolgirl.webp',
      palette: ['#F4C0D1', '#D4537E', '#FBE7A1', '#B79ACF'],
      brushes: ['glitter', 'crayon'],
      fact: '双马尾就是把头发扎成两边两束。', difficulty: 1
    },
    {
      id: 'cowboydoll', theme: 'fantasy', title: '牛仔小娃娃',
      outline: './assets/generated/cowboydoll.webp',
      palette: ['#EF9F27', '#F4C0D1', '#639922', '#85B7EB'],
      brushes: ['crayon', 'marker'],
      fact: '牛仔帽宽宽的边可以挡太阳。', difficulty: 2
    },
    {
      id: 'spacekid', theme: 'fantasy', title: '太空小宇航',
      outline: './assets/generated/spacekid.webp',
      palette: ['#FFFFFF', '#85B7EB', '#2C2C2A', '#FBE7A1'],
      brushes: ['marker', 'glitter'],
      fact: '宇航员在太空要穿厚厚的宇航服。', difficulty: 2
    },
    {
      id: 'rainbowpony', theme: 'fantasy', title: '彩虹小马',
      outline: './assets/generated/rainbowpony.webp',
      palette: ['#F4C0D1', '#EF9F27', '#FBE7A1', '#85B7EB'],
      brushes: ['glitter', 'watercolor'],
      fact: '彩虹有好几种颜色，排成一条弧。', difficulty: 1
    },
    {
      id: 'puddingcat', theme: 'fantasy', title: '布丁小猫',
      outline: './assets/generated/puddingcat.webp',
      palette: ['#FBE7A1', '#EF9F27', '#F4C0D1', '#FFFFFF'],
      brushes: ['watercolor', 'crayon'],
      fact: '布丁软软的，是用牛奶和鸡蛋做的。', difficulty: 1
    },
    {
      id: 'donutpup', theme: 'fantasy', title: '甜圈小狗',
      outline: './assets/generated/donutpup.webp',
      palette: ['#F4C0D1', '#FBE7A1', '#B79ACF', '#FFFFFF'],
      brushes: ['crayon', 'marker'],
      fact: '甜甜圈中间有一个圆圆的洞。', difficulty: 1
    },
    {
      id: 'cottonlamb', theme: 'fantasy', title: '棉花小羊',
      outline: './assets/generated/cottonlamb.webp',
      palette: ['#FFFFFF', '#F4C0D1', '#639922', '#FBE7A1'],
      brushes: ['watercolor', 'crayon'],
      fact: '羊毛剪下来可以织成暖暖的毛衣。', difficulty: 1
    },
    {
      id: 'mushroomsprite', theme: 'fantasy', title: '蘑菇小精灵',
      outline: './assets/generated/mushroomsprite.webp',
      palette: ['#E24B4A', '#FFFFFF', '#639922', '#FBE7A1'],
      brushes: ['crayon', 'watercolor'],
      fact: '蘑菇伞盖下面有细细的褶。', difficulty: 1
    },
    {
      id: 'cherrydoll', theme: 'fantasy', title: '樱桃小娃娃',
      outline: './assets/generated/cherrydoll.webp',
      palette: ['#E24B4A', '#639922', '#F4C0D1', '#FBE7A1'],
      brushes: ['crayon', 'glitter'],
      fact: '樱桃小小的、红红的，吃起来甜甜的。', difficulty: 1
    },
    {
      id: 'gemrobot', theme: 'fantasy', title: '宝石小机器人',
      outline: './assets/generated/gemrobot.webp',
      palette: ['#85B7EB', '#B79ACF', '#FBE7A1', '#A8D8C8'],
      brushes: ['marker', 'glitter'],
      fact: '宝石有很多切面，会闪闪发光。', difficulty: 2
    },
    {
      id: 'cloudbear', theme: 'fantasy', title: '云朵小熊',
      outline: './assets/generated/cloudbear.webp',
      palette: ['#F4C0D1', '#85B7EB', '#FBE7A1', '#FFFFFF'],
      brushes: ['crayon', 'watercolor'],
      fact: '云是很多小水滴聚在一起变成的。', difficulty: 1
    },

    {
      id: 'cat', theme: 'animal', title: '小花猫',
      outline: './assets/generated/cat.webp',
      palette: ['#F0997B', '#EF9F27', '#D4537E', '#5F5E5A'],
      brushes: ['crayon', 'watercolor'], fact: '猫的胡须能量缝隙。', difficulty: 1
    },
    {
      id: 'rabbit', theme: 'animal', title: '小白兔',
      outline: './assets/generated/rabbit.webp',
      palette: ['#F4C0D1', '#FAC775', '#D4537E', '#85B7EB'],
      brushes: ['crayon', 'watercolor'], fact: '兔子的耳朵会散热。', difficulty: 1
    },
    {
      id: 'panda', theme: 'animal', title: '大熊猫',
      outline: './assets/generated/panda.webp',
      palette: ['#2C2C2A', '#F1EFE8', '#639922', '#D85A30'],
      brushes: ['crayon', 'marker'], fact: '熊猫每天要吃很多竹子。', difficulty: 2
    },
    {
      id: 'deer', theme: 'animal', title: '梅花鹿',
      outline: './assets/generated/deer.webp',
      palette: ['#D85A30', '#FBE7A1', '#F1EFE8', '#639922'],
      brushes: ['crayon', 'watercolor'],
      fact: '小鹿身上的白点长大后会慢慢变淡。', difficulty: 1
    },
    {
      id: 'owl', theme: 'animal', title: '猫头鹰',
      outline: './assets/generated/owl.webp',
      palette: ['#BA7517', '#FBE7A1', '#F0997B', '#85B7EB'],
      brushes: ['crayon', 'marker'],
      fact: '猫头鹰的脖子能转过大半圈。', difficulty: 2
    },
    {
      id: 'fox', theme: 'animal', title: '小狐狸',
      outline: './assets/generated/fox.webp',
      palette: ['#EF9F27', '#D85A30', '#F1EFE8', '#F4C0D1'],
      brushes: ['crayon', 'watercolor'],
      fact: '狐狸的尾巴到冬天会更蓬松。', difficulty: 1
    },
    {
      id: 'puppy', theme: 'animal', title: '小狗',
      outline: './assets/generated/puppy.webp',
      palette: ['#FAC775', '#F0997B', '#F4C0D1', '#85B7EB'],
      brushes: ['crayon', 'marker'],
      fact: '小狗鼻子湿湿的，更容易闻到气味。', difficulty: 1
    },
    {
      id: 'flamingo', theme: 'animal', title: '火烈鸟',
      outline: './assets/generated/flamingo.webp',
      palette: ['#F4C0D1', '#D4537E', '#EF9F27', '#85B7EB'],
      brushes: ['watercolor', 'glitter'],
      fact: '火烈鸟吃的小虾和藻让它变粉红。', difficulty: 1
    },

    {
      id: 'icecream', theme: 'sweet', title: '冰淇淋',
      outline: './assets/generated/icecream.webp',
      palette: ['#F4C0D1', '#FBE7A1', '#85B7EB', '#E24B4A'],
      brushes: ['crayon', 'glitter'],
      fact: '冰淇淋遇到热气会融化，要快点吃。', difficulty: 1
    },
    {
      id: 'cupcake', theme: 'sweet', title: '纸杯蛋糕',
      outline: './assets/generated/cupcake.webp',
      palette: ['#F4C0D1', '#FBE7A1', '#D4537E', '#B79ACF'],
      brushes: ['crayon', 'marker'],
      fact: '蛋糕里的小孔是气泡撑出来的。', difficulty: 1
    },
    {
      id: 'donut', theme: 'sweet', title: '甜甜圈',
      outline: './assets/generated/donut.webp',
      palette: ['#F4C0D1', '#FBE7A1', '#D4537E', '#85B7EB'],
      brushes: ['crayon', 'glitter'],
      fact: '甜甜圈中间的小洞是炸出来的。', difficulty: 1
    },
    {
      id: 'strawberry', theme: 'sweet', title: '草莓',
      outline: './assets/generated/strawberry.webp',
      palette: ['#E24B4A', '#639922', '#FBE7A1', '#F4C0D1'],
      brushes: ['marker', 'watercolor'],
      fact: '草莓表面那些小点是它真正的果实。', difficulty: 2
    },
    {
      id: 'macaron', theme: 'sweet', title: '马卡龙',
      outline: './assets/generated/macaron.webp',
      palette: ['#F4C0D1', '#A8D8C8', '#FBE7A1', '#B79ACF'],
      brushes: ['watercolor', 'crayon'],
      fact: '马卡龙两片脆壳中间夹着奶油。', difficulty: 1
    },
    {
      id: 'lollipop', theme: 'sweet', title: '棒棒糖',
      outline: './assets/generated/lollipop.webp',
      palette: ['#F4C0D1', '#85B7EB', '#FBE7A1', '#D4537E'],
      brushes: ['glitter', 'marker'],
      fact: '棒棒糖是硬硬的糖加上一根小棍。', difficulty: 1
    },
    {
      id: 'birthdaycake', theme: 'sweet', title: '生日蛋糕',
      outline: './assets/generated/birthdaycake.webp',
      palette: ['#F4C0D1', '#FBE7A1', '#E24B4A', '#85B7EB'],
      brushes: ['crayon', 'glitter'],
      fact: '吹蜡烛以前，要先在心里许个愿。', difficulty: 2
    },
    {
      id: 'cookie', theme: 'sweet', title: '小饼干',
      outline: './assets/generated/cookie.webp',
      palette: ['#FAC775', '#BA7517', '#F4C0D1', '#5F5E5A'],
      brushes: ['crayon', 'marker'],
      fact: '饼干烤以前是软软的面团。', difficulty: 2
    },

    {
      id: 'butterfly', theme: 'insect', title: '花蝴蝶',
      outline: './assets/generated/butterfly.webp',
      palette: ['#EF9F27', '#D85A30', '#378ADD', '#639922'],
      brushes: ['crayon', 'marker', 'glitter'],
      fact: '蝴蝶用触角闻味道。', difficulty: 1
    },
    {
      id: 'ladybug', theme: 'insect', title: '七星瓢虫',
      outline: './assets/generated/ladybug.webp',
      palette: ['#E24B4A', '#2C2C2A', '#639922', '#FAC775'],
      brushes: ['crayon', 'marker'], fact: '瓢虫背上点数不一样。', difficulty: 1
    },
    {
      id: 'bee', theme: 'insect', title: '小蜜蜂',
      outline: './assets/generated/bee.webp',
      palette: ['#EF9F27', '#2C2C2A', '#FAC775', '#85B7EB'],
      brushes: ['marker', 'glitter'], fact: '蜜蜂跳舞告诉同伴花在哪。', difficulty: 2
    },
    {
      id: 'dragonfly', theme: 'insect', title: '红蜻蜓',
      outline: './assets/generated/dragonfly.webp',
      palette: ['#E24B4A', '#85B7EB', '#FBE7A1', '#639922'],
      brushes: ['watercolor', 'glitter'],
      fact: '蜻蜓能停在空中，还能往后飞。', difficulty: 1
    },
    {
      id: 'firefly', theme: 'insect', title: '萤火虫',
      outline: './assets/generated/firefly.webp',
      palette: ['#FBE7A1', '#639922', '#2C2C2A', '#85B7EB'],
      brushes: ['glitter', 'watercolor'],
      fact: '萤火虫靠肚子上的光找朋友。', difficulty: 1
    },
    {
      id: 'ant', theme: 'insect', title: '小蚂蚁',
      outline: './assets/generated/ant.webp',
      palette: ['#5F5E5A', '#D85A30', '#639922', '#FBE7A1'],
      brushes: ['crayon', 'marker'],
      fact: '蚂蚁靠气味找路，还会碰触角说话。', difficulty: 2
    },
    {
      id: 'caterpillar', theme: 'insect', title: '毛毛虫',
      outline: './assets/generated/caterpillar.webp',
      palette: ['#639922', '#EF9F27', '#F4C0D1', '#BA7517'],
      brushes: ['crayon', 'watercolor'],
      fact: '毛毛虫长大以后会变成蝴蝶。', difficulty: 1
    },
    {
      id: 'mantis', theme: 'insect', title: '小螳螂',
      outline: './assets/generated/mantis.webp',
      palette: ['#639922', '#3B6D11', '#FBE7A1', '#85B7EB'],
      brushes: ['marker', 'crayon'],
      fact: '螳螂的两只前脚像小镰刀。', difficulty: 2
    },

    {
      id: 'sunflower', theme: 'plant', title: '向日葵',
      outline: './assets/generated/sunflower.webp',
      palette: ['#EF9F27', '#BA7517', '#639922', '#85B7EB'],
      brushes: ['crayon', 'glitter'], fact: '向日葵的小花会跟着太阳转。', difficulty: 1
    },
    {
      id: 'cactus', theme: 'plant', title: '仙人掌',
      outline: './assets/generated/cactus.webp',
      palette: ['#639922', '#3B6D11', '#D85A30', '#FAC775'],
      brushes: ['marker', 'watercolor'], fact: '仙人掌的刺是叶子变的。', difficulty: 2
    },
    {
      id: 'mushroom', theme: 'plant', title: '小蘑菇',
      outline: './assets/generated/mushroom.webp',
      palette: ['#E24B4A', '#F1EFE8', '#BA7517', '#639922'],
      brushes: ['crayon', 'glitter'], fact: '蘑菇不是植物，是真菌。', difficulty: 1
    },
    {
      id: 'rose', theme: 'plant', title: '玫瑰花',
      outline: './assets/generated/rose.webp',
      palette: ['#D4537E', '#F4C0D1', '#639922', '#FBE7A1'],
      brushes: ['watercolor', 'crayon'],
      fact: '玫瑰枝上的小刺能保护自己。', difficulty: 1
    },
    {
      id: 'sakura', theme: 'plant', title: '樱花',
      outline: './assets/generated/sakura.webp',
      palette: ['#F4C0D1', '#D4537E', '#FBE7A1', '#85B7EB'],
      brushes: ['watercolor', 'glitter'],
      fact: '樱花大多是先开花，再长叶子。', difficulty: 1
    },
    {
      id: 'tulip', theme: 'plant', title: '郁金香',
      outline: './assets/generated/tulip.webp',
      palette: ['#D4537E', '#E24B4A', '#639922', '#FBE7A1'],
      brushes: ['crayon', 'watercolor'],
      fact: '郁金香白天张开，晚上会合上。', difficulty: 1
    },
    {
      id: 'lavender', theme: 'plant', title: '薰衣草',
      outline: './assets/generated/lavender.webp',
      palette: ['#B79ACF', '#9B72CF', '#639922', '#FBE7A1'],
      brushes: ['watercolor', 'glitter'],
      fact: '薰衣草的花有淡淡的香味。', difficulty: 2
    },
    {
      id: 'clover', theme: 'plant', title: '四叶草',
      outline: './assets/generated/clover.webp',
      palette: ['#639922', '#3B6D11', '#FBE7A1', '#85B7EB'],
      brushes: ['crayon', 'marker'],
      fact: '四叶草很少见，常被当作幸运草。', difficulty: 1
    }
  ];

  NS.Catalog = {
    themes: THEMES,
    brushes: BRUSHES,
    materials: MATERIALS,
    byTheme: function (themeId) {
      return MATERIALS.filter(function (m) { return m.theme === themeId; });
    },
    byId: function (id) {
      for (var i = 0; i < MATERIALS.length; i++) {
        if (MATERIALS[i].id === id) { return MATERIALS[i]; }
      }
      return null;
    }
  };
})(window.NuanDraw = window.NuanDraw || {});
