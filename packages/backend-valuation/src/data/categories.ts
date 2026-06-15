import type { Category, AttributeDefinition } from '@recycle/api-contracts';

export const categories: Category[] = [
  {
    id: 'cat-digital',
    name: '数码产品',
    parentId: null,
    level: 1,
    sort: 1,
    icon: '📱',
    description: '手机、电脑、平板等数码产品',
    children: [
      {
        id: 'cat-digital-phone',
        name: '手机',
        parentId: 'cat-digital',
        level: 2,
        sort: 1,
        icon: '📱',
        description: '智能手机回收',
        children: [
          {
            id: 'cat-digital-phone-smartphone',
            name: '智能手机',
            parentId: 'cat-digital-phone',
            level: 3,
            sort: 1,
            description: '智能手机回收估价'
          }
        ]
      },
      {
        id: 'cat-digital-laptop',
        name: '笔记本电脑',
        parentId: 'cat-digital',
        level: 2,
        sort: 2,
        icon: '💻',
        description: '笔记本电脑回收',
        children: [
          {
            id: 'cat-digital-laptop-notebook',
            name: '笔记本',
            parentId: 'cat-digital-laptop',
            level: 3,
            sort: 1,
            description: '笔记本电脑回收估价'
          }
        ]
      },
      {
        id: 'cat-digital-tablet',
        name: '平板电脑',
        parentId: 'cat-digital',
        level: 2,
        sort: 3,
        icon: '📟',
        description: '平板电脑回收',
        children: [
          {
            id: 'cat-digital-tablet-ipad',
            name: '平板',
            parentId: 'cat-digital-tablet',
            level: 3,
            sort: 1,
            description: '平板电脑回收估价'
          }
        ]
      },
      {
        id: 'cat-digital-camera',
        name: '相机',
        parentId: 'cat-digital',
        level: 2,
        sort: 4,
        icon: '📷',
        description: '数码相机回收',
        children: [
          {
            id: 'cat-digital-camera-dslr',
            name: '数码相机',
            parentId: 'cat-digital-camera',
            level: 3,
            sort: 1,
            description: '数码相机回收估价'
          }
        ]
      }
    ]
  },
  {
    id: 'cat-appliance',
    name: '家用电器',
    parentId: null,
    level: 1,
    sort: 2,
    icon: '🏠',
    description: '冰箱、洗衣机、空调等家电',
    children: [
      {
        id: 'cat-appliance-fridge',
        name: '冰箱',
        parentId: 'cat-appliance',
        level: 2,
        sort: 1,
        icon: '🧊',
        description: '冰箱回收',
        children: [
          {
            id: 'cat-appliance-fridge-refrigerator',
            name: '电冰箱',
            parentId: 'cat-appliance-fridge',
            level: 3,
            sort: 1,
            description: '电冰箱回收估价'
          }
        ]
      },
      {
        id: 'cat-appliance-washer',
        name: '洗衣机',
        parentId: 'cat-appliance',
        level: 2,
        sort: 2,
        icon: '🧺',
        description: '洗衣机回收',
        children: [
          {
            id: 'cat-appliance-washer-machine',
            name: '洗衣机',
            parentId: 'cat-appliance-washer',
            level: 3,
            sort: 1,
            description: '洗衣机回收估价'
          }
        ]
      },
      {
        id: 'cat-appliance-ac',
        name: '空调',
        parentId: 'cat-appliance',
        level: 2,
        sort: 3,
        icon: '❄️',
        description: '空调回收',
        children: [
          {
            id: 'cat-appliance-ac-conditioner',
            name: '空调',
            parentId: 'cat-appliance-ac',
            level: 3,
            sort: 1,
            description: '空调回收估价'
          }
        ]
      }
    ]
  },
  {
    id: 'cat-clothing',
    name: '衣物服饰',
    parentId: null,
    level: 1,
    sort: 3,
    icon: '👕',
    description: '旧衣、鞋包等服饰回收',
    children: [
      {
        id: 'cat-clothing-top',
        name: '上衣',
        parentId: 'cat-clothing',
        level: 2,
        sort: 1,
        icon: '👔',
        description: '上衣回收',
        children: [
          {
            id: 'cat-clothing-top-shirt',
            name: 'T恤衬衫',
            parentId: 'cat-clothing-top',
            level: 3,
            sort: 1,
            description: 'T恤衬衫回收估价'
          }
        ]
      },
      {
        id: 'cat-clothing-pants',
        name: '裤装',
        parentId: 'cat-clothing',
        level: 2,
        sort: 2,
        icon: '👖',
        description: '裤子回收',
        children: [
          {
            id: 'cat-clothing-pants-jeans',
            name: '牛仔裤',
            parentId: 'cat-clothing-pants',
            level: 3,
            sort: 1,
            description: '牛仔裤回收估价'
          }
        ]
      },
      {
        id: 'cat-clothing-shoes',
        name: '鞋类',
        parentId: 'cat-clothing',
        level: 2,
        sort: 3,
        icon: '👟',
        description: '鞋子回收',
        children: [
          {
            id: 'cat-clothing-shoes-sneakers',
            name: '运动鞋',
            parentId: 'cat-clothing-shoes',
            level: 3,
            sort: 1,
            description: '运动鞋回收估价'
          }
        ]
      }
    ]
  },
  {
    id: 'cat-book',
    name: '图书文具',
    parentId: null,
    level: 1,
    sort: 4,
    icon: '📚',
    description: '书籍、文具等回收',
    children: [
      {
        id: 'cat-book-textbook',
        name: '教材教辅',
        parentId: 'cat-book',
        level: 2,
        sort: 1,
        icon: '📖',
        description: '教材回收',
        children: [
          {
            id: 'cat-book-textbook-college',
            name: '大学教材',
            parentId: 'cat-book-textbook',
            level: 3,
            sort: 1,
            description: '大学教材回收估价'
          }
        ]
      },
      {
        id: 'cat-book-novel',
        name: '小说文学',
        parentId: 'cat-book',
        level: 2,
        sort: 2,
        icon: '📕',
        description: '小说回收',
        children: [
          {
            id: 'cat-book-novel-fiction',
            name: '文学小说',
            parentId: 'cat-book-novel',
            level: 3,
            sort: 1,
            description: '文学小说回收估价'
          }
        ]
      },
      {
        id: 'cat-book-stationery',
        name: '文具用品',
        parentId: 'cat-book',
        level: 2,
        sort: 3,
        icon: '✏️',
        description: '文具回收',
        children: [
          {
            id: 'cat-book-stationery-pen',
            name: '书写工具',
            parentId: 'cat-book-stationery',
            level: 3,
            sort: 1,
            description: '书写工具回收估价'
          }
        ]
      }
    ]
  }
];

export const attributeDefinitions: AttributeDefinition[] = [
  {
    id: 'attr-brand-phone',
    categoryId: 'cat-digital-phone-smartphone',
    name: '品牌',
    type: 'single_select',
    required: true,
    sort: 1,
    affectsPrice: true,
    options: [
      { id: 'opt-iphone', label: 'Apple/苹果', value: 'apple', priceModifier: 1.5, sort: 1 },
      { id: 'opt-huawei', label: '华为', value: 'huawei', priceModifier: 1.2, sort: 2 },
      { id: 'opt-xiaomi', label: '小米', value: 'xiaomi', priceModifier: 1.0, sort: 3 },
      { id: 'opt-oppo', label: 'OPPO', value: 'oppo', priceModifier: 0.9, sort: 4 },
      { id: 'opt-vivo', label: 'vivo', value: 'vivo', priceModifier: 0.9, sort: 5 },
      { id: 'opt-samsung', label: '三星', value: 'samsung', priceModifier: 1.1, sort: 6 },
      { id: 'opt-other', label: '其他品牌', value: 'other', priceModifier: 0.7, sort: 7 }
    ]
  },
  {
    id: 'attr-condition-phone',
    categoryId: 'cat-digital-phone-smartphone',
    name: '成色',
    type: 'single_select',
    required: true,
    sort: 2,
    affectsPrice: true,
    options: [
      { id: 'opt-excellent', label: '全新未拆', value: 'excellent', priceModifier: 1.0, sort: 1 },
      { id: 'opt-good', label: '95新', value: 'good', priceModifier: 0.85, sort: 2 },
      { id: 'opt-fair', label: '8成新', value: 'fair', priceModifier: 0.65, sort: 3 },
      { id: 'opt-poor', label: '有明显磨损', value: 'poor', priceModifier: 0.4, sort: 4 }
    ]
  },
  {
    id: 'attr-storage-phone',
    categoryId: 'cat-digital-phone-smartphone',
    name: '存储容量',
    type: 'single_select',
    required: true,
    sort: 3,
    affectsPrice: true,
    options: [
      { id: 'opt-64g', label: '64GB', value: '64', priceModifier: 0.7, sort: 1 },
      { id: 'opt-128g', label: '128GB', value: '128', priceModifier: 1.0, sort: 2 },
      { id: 'opt-256g', label: '256GB', value: '256', priceModifier: 1.3, sort: 3 },
      { id: 'opt-512g', label: '512GB', value: '512', priceModifier: 1.6, sort: 4 },
      { id: 'opt-1t', label: '1TB及以上', value: '1tb', priceModifier: 1.9, sort: 5 }
    ]
  },
  {
    id: 'attr-function-phone',
    categoryId: 'cat-digital-phone-smartphone',
    name: '功能状况',
    type: 'multi_select',
    required: false,
    sort: 4,
    affectsPrice: true,
    options: [
      { id: 'opt-screen-ok', label: '屏幕完好', value: 'screen_ok', priceModifier: 0, sort: 1 },
      { id: 'opt-screen-broken', label: '屏幕破损', value: 'screen_broken', priceModifier: -0.3, sort: 2 },
      { id: 'opt-battery-good', label: '电池健康>80%', value: 'battery_good', priceModifier: 0.1, sort: 3 },
      { id: 'opt-battery-bad', label: '电池健康<80%', value: 'battery_bad', priceModifier: -0.1, sort: 4 },
      { id: 'opt-water-damage', label: '进水维修史', value: 'water_damage', priceModifier: -0.4, sort: 5 }
    ]
  },
  {
    id: 'attr-purchase-date',
    categoryId: 'cat-digital-phone-smartphone',
    name: '购买时间',
    type: 'text',
    required: false,
    sort: 5,
    affectsPrice: false,
    description: '如：2023年6月'
  },
  {
    id: 'attr-brand-laptop',
    categoryId: 'cat-digital-laptop-notebook',
    name: '品牌',
    type: 'single_select',
    required: true,
    sort: 1,
    affectsPrice: true,
    options: [
      { id: 'opt-macbook', label: 'Apple/苹果', value: 'apple', priceModifier: 1.6, sort: 1 },
      { id: 'opt-thinkpad', label: 'ThinkPad', value: 'thinkpad', priceModifier: 1.2, sort: 2 },
      { id: 'opt-hp', label: '惠普', value: 'hp', priceModifier: 0.9, sort: 3 },
      { id: 'opt-lenovo', label: '联想', value: 'lenovo', priceModifier: 0.9, sort: 4 },
      { id: 'opt-dell', label: '戴尔', value: 'dell', priceModifier: 1.0, sort: 5 },
      { id: 'opt-asus', label: '华硕', value: 'asus', priceModifier: 0.85, sort: 6 },
      { id: 'opt-other-laptop', label: '其他', value: 'other', priceModifier: 0.7, sort: 7 }
    ]
  },
  {
    id: 'attr-condition-laptop',
    categoryId: 'cat-digital-laptop-notebook',
    name: '成色',
    type: 'single_select',
    required: true,
    sort: 2,
    affectsPrice: true,
    options: [
      { id: 'opt-laptop-excellent', label: '全新未拆', value: 'excellent', priceModifier: 1.0, sort: 1 },
      { id: 'opt-laptop-good', label: '95新', value: 'good', priceModifier: 0.85, sort: 2 },
      { id: 'opt-laptop-fair', label: '8成新', value: 'fair', priceModifier: 0.65, sort: 3 },
      { id: 'opt-laptop-poor', label: '明显磨损', value: 'poor', priceModifier: 0.4, sort: 4 }
    ]
  },
  {
    id: 'attr-ram-laptop',
    categoryId: 'cat-digital-laptop-notebook',
    name: '内存大小',
    type: 'single_select',
    required: true,
    sort: 3,
    affectsPrice: true,
    options: [
      { id: 'opt-ram-8g', label: '8GB', value: '8', priceModifier: 0.7, sort: 1 },
      { id: 'opt-ram-16g', label: '16GB', value: '16', priceModifier: 1.0, sort: 2 },
      { id: 'opt-ram-32g', label: '32GB', value: '32', priceModifier: 1.4, sort: 3 },
      { id: 'opt-ram-64g', label: '64GB及以上', value: '64', priceModifier: 1.8, sort: 4 }
    ]
  },
  {
    id: 'attr-storage-laptop',
    categoryId: 'cat-digital-laptop-notebook',
    name: '硬盘容量',
    type: 'single_select',
    required: true,
    sort: 4,
    affectsPrice: true,
    options: [
      { id: 'opt-ssd-256', label: '256GB SSD', value: '256', priceModifier: 0.75, sort: 1 },
      { id: 'opt-ssd-512', label: '512GB SSD', value: '512', priceModifier: 1.0, sort: 2 },
      { id: 'opt-ssd-1t', label: '1TB SSD', value: '1tb', priceModifier: 1.3, sort: 3 },
      { id: 'opt-ssd-2t', label: '2TB及以上', value: '2tb', priceModifier: 1.6, sort: 4 }
    ]
  },
  {
    id: 'attr-brand-fridge',
    categoryId: 'cat-appliance-fridge-refrigerator',
    name: '品牌',
    type: 'single_select',
    required: true,
    sort: 1,
    affectsPrice: true,
    options: [
      { id: 'opt-haier', label: '海尔', value: 'haier', priceModifier: 1.1, sort: 1 },
      { id: 'opt-midea', label: '美的', value: 'midea', priceModifier: 1.0, sort: 2 },
      { id: 'opt-gree', label: '格力', value: 'gree', priceModifier: 1.0, sort: 3 },
      { id: 'opt-siemens', label: '西门子', value: 'siemens', priceModifier: 1.2, sort: 4 },
      { id: 'opt-other-fridge', label: '其他', value: 'other', priceModifier: 0.8, sort: 5 }
    ]
  },
  {
    id: 'attr-volume-fridge',
    categoryId: 'cat-appliance-fridge-refrigerator',
    name: '容积',
    type: 'single_select',
    required: true,
    sort: 2,
    affectsPrice: true,
    options: [
      { id: 'opt-vol-small', label: '200L以下', value: 'small', priceModifier: 0.6, sort: 1 },
      { id: 'opt-vol-medium', label: '200-400L', value: 'medium', priceModifier: 1.0, sort: 2 },
      { id: 'opt-vol-large', label: '400-600L', value: 'large', priceModifier: 1.4, sort: 3 },
      { id: 'opt-vol-xlarge', label: '600L以上', value: 'xlarge', priceModifier: 1.8, sort: 4 }
    ]
  },
  {
    id: 'attr-condition-fridge',
    categoryId: 'cat-appliance-fridge-refrigerator',
    name: '成色',
    type: 'single_select',
    required: true,
    sort: 3,
    affectsPrice: true,
    options: [
      { id: 'opt-fridge-excellent', label: '9成新以上', value: 'excellent', priceModifier: 1.0, sort: 1 },
      { id: 'opt-fridge-good', label: '7-8成新', value: 'good', priceModifier: 0.7, sort: 2 },
      { id: 'opt-fridge-fair', label: '5-6成新', value: 'fair', priceModifier: 0.45, sort: 3 },
      { id: 'opt-fridge-poor', label: '有故障', value: 'poor', priceModifier: 0.2, sort: 4 }
    ]
  },
  {
    id: 'attr-age-fridge',
    categoryId: 'cat-appliance-fridge-refrigerator',
    name: '使用年限',
    type: 'single_select',
    required: true,
    sort: 4,
    affectsPrice: true,
    options: [
      { id: 'opt-age-1', label: '1年以内', value: '1', priceModifier: 1.0, sort: 1 },
      { id: 'opt-age-3', label: '1-3年', value: '3', priceModifier: 0.8, sort: 2 },
      { id: 'opt-age-5', label: '3-5年', value: '5', priceModifier: 0.6, sort: 3 },
      { id: 'opt-age-old', label: '5年以上', value: 'old', priceModifier: 0.35, sort: 4 }
    ]
  },
  {
    id: 'attr-brand-clothes',
    categoryId: 'cat-clothing-top-shirt',
    name: '品牌档次',
    type: 'single_select',
    required: true,
    sort: 1,
    affectsPrice: true,
    options: [
      { id: 'opt-luxury', label: '奢侈品', value: 'luxury', priceModifier: 2.0, sort: 1 },
      { id: 'opt-high', label: '高端品牌', value: 'high', priceModifier: 1.5, sort: 2 },
      { id: 'opt-mid', label: '大众品牌', value: 'mid', priceModifier: 1.0, sort: 3 },
      { id: 'opt-low', label: '普通/无牌', value: 'low', priceModifier: 0.5, sort: 4 }
    ]
  },
  {
    id: 'attr-condition-clothes',
    categoryId: 'cat-clothing-top-shirt',
    name: '成色',
    type: 'single_select',
    required: true,
    sort: 2,
    affectsPrice: true,
    options: [
      { id: 'opt-clothes-new', label: '全新带吊牌', value: 'new', priceModifier: 1.0, sort: 1 },
      { id: 'opt-clothes-good', label: '穿过1-2次', value: 'good', priceModifier: 0.7, sort: 2 },
      { id: 'opt-clothes-fair', label: '正常穿着', value: 'fair', priceModifier: 0.4, sort: 3 },
      { id: 'opt-clothes-poor', label: '有明显磨损', value: 'poor', priceModifier: 0.15, sort: 4 }
    ]
  },
  {
    id: 'attr-season-clothes',
    categoryId: 'cat-clothing-top-shirt',
    name: '季节',
    type: 'single_select',
    required: true,
    sort: 3,
    affectsPrice: true,
    options: [
      { id: 'opt-winter', label: '冬季厚款', value: 'winter', priceModifier: 1.5, sort: 1 },
      { id: 'opt-autumn', label: '春秋款', value: 'autumn', priceModifier: 1.0, sort: 2 },
      { id: 'opt-summer', label: '夏季薄款', value: 'summer', priceModifier: 0.6, sort: 3 }
    ]
  },
  {
    id: 'attr-brand-book',
    categoryId: 'cat-book-textbook-college',
    name: '教材类型',
    type: 'single_select',
    required: true,
    sort: 1,
    affectsPrice: true,
    options: [
      { id: 'opt-major', label: '专业教材', value: 'major', priceModifier: 1.5, sort: 1 },
      { id: 'opt-public', label: '公共课教材', value: 'public', priceModifier: 1.0, sort: 2 },
      { id: 'opt-english', label: '英语教辅', value: 'english', priceModifier: 1.2, sort: 3 },
      { id: 'opt-exam', label: '考研/考证', value: 'exam', priceModifier: 1.3, sort: 4 }
    ]
  },
  {
    id: 'attr-condition-book',
    categoryId: 'cat-book-textbook-college',
    name: '成色',
    type: 'single_select',
    required: true,
    sort: 2,
    affectsPrice: true,
    options: [
      { id: 'opt-book-new', label: '全新', value: 'new', priceModifier: 1.0, sort: 1 },
      { id: 'opt-book-good', label: '少量笔记', value: 'good', priceModifier: 0.7, sort: 2 },
      { id: 'opt-book-fair', label: '有笔记划线', value: 'fair', priceModifier: 0.45, sort: 3 },
      { id: 'opt-book-poor', label: '破损严重', value: 'poor', priceModifier: 0.2, sort: 4 }
    ]
  },
  {
    id: 'attr-edition-book',
    categoryId: 'cat-book-textbook-college',
    name: '版本',
    type: 'single_select',
    required: true,
    sort: 3,
    affectsPrice: true,
    options: [
      { id: 'opt-latest', label: '最新版', value: 'latest', priceModifier: 1.0, sort: 1 },
      { id: 'opt-recent', label: '近3年版本', value: 'recent', priceModifier: 0.7, sort: 2 },
      { id: 'opt-old', label: '3年以上', value: 'old', priceModifier: 0.4, sort: 3 }
    ]
  }
];
