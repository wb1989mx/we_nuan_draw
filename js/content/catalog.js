(function (NS) {
  'use strict';

  var THEMES = [
    { id: 'insect', title: '小昆虫', hint: '翅膀和壳', color: '#639922' },
    { id: 'animal', title: '小动物', hint: '毛茸茸的朋友', color: '#D85A30' },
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
      id: 'butterfly', theme: 'insect', title: '花蝴蝶',
      outline: './assets/outlines/butterfly.svg',
      palette: ['#EF9F27', '#D85A30', '#378ADD', '#639922'],
      brushes: ['crayon', 'marker', 'glitter'],
      fact: '蝴蝶用触角闻味道。', difficulty: 1
    },
    {
      id: 'ladybug', theme: 'insect', title: '七星瓢虫',
      outline: './assets/outlines/ladybug.svg',
      palette: ['#E24B4A', '#2C2C2A', '#639922', '#FAC775'],
      brushes: ['crayon', 'marker'], fact: '瓢虫背上点数不一样。', difficulty: 1
    },
    {
      id: 'bee', theme: 'insect', title: '小蜜蜂',
      outline: './assets/outlines/bee.svg',
      palette: ['#EF9F27', '#2C2C2A', '#FAC775', '#85B7EB'],
      brushes: ['marker', 'glitter'], fact: '蜜蜂跳舞告诉同伴花在哪。', difficulty: 2
    },
    {
      id: 'cat', theme: 'animal', title: '小花猫',
      outline: './assets/outlines/cat.svg',
      palette: ['#F0997B', '#EF9F27', '#D4537E', '#5F5E5A'],
      brushes: ['crayon', 'watercolor'], fact: '猫的胡须能量缝隙。', difficulty: 1
    },
    {
      id: 'rabbit', theme: 'animal', title: '小白兔',
      outline: './assets/outlines/rabbit.svg',
      palette: ['#F4C0D1', '#FAC775', '#D4537E', '#85B7EB'],
      brushes: ['crayon', 'watercolor'], fact: '兔子的耳朵会散热。', difficulty: 1
    },
    {
      id: 'panda', theme: 'animal', title: '大熊猫',
      outline: './assets/outlines/panda.svg',
      palette: ['#2C2C2A', '#F1EFE8', '#639922', '#D85A30'],
      brushes: ['crayon', 'marker'], fact: '熊猫每天要吃很多竹子。', difficulty: 2
    },
    {
      id: 'sunflower', theme: 'plant', title: '向日葵',
      outline: './assets/outlines/sunflower.svg',
      palette: ['#EF9F27', '#BA7517', '#639922', '#85B7EB'],
      brushes: ['crayon', 'glitter'], fact: '向日葵的小花会跟着太阳转。', difficulty: 1
    },
    {
      id: 'cactus', theme: 'plant', title: '仙人掌',
      outline: './assets/outlines/cactus.svg',
      palette: ['#639922', '#3B6D11', '#D85A30', '#FAC775'],
      brushes: ['marker', 'watercolor'], fact: '仙人掌的刺是叶子变的。', difficulty: 2
    },
    {
      id: 'mushroom', theme: 'plant', title: '小蘑菇',
      outline: './assets/outlines/mushroom.svg',
      palette: ['#E24B4A', '#F1EFE8', '#BA7517', '#639922'],
      brushes: ['crayon', 'glitter'], fact: '蘑菇不是植物，是真菌。', difficulty: 1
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
