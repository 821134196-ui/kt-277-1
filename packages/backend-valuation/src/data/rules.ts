import type { ValuationRule } from '@recycle/api-contracts';

export const valuationRules: ValuationRule[] = [
  {
    id: 'rule-phone-base-price',
    name: '智能手机基础价',
    categoryId: 'cat-digital-phone-smartphone',
    type: 'base_price',
    condition: {
      operator: 'eq',
      value: 'cat-digital-phone-smartphone'
    },
    action: {
      type: 'set_base_price',
      value: 1500,
      unit: '元'
    },
    priority: 100,
    enabled: true,
    description: '智能手机的基础估价1500元'
  },
  {
    id: 'rule-phone-brand-apple',
    name: '苹果手机加价',
    categoryId: 'cat-digital-phone-smartphone',
    type: 'attribute_modifier',
    condition: {
      attributeId: 'attr-brand-phone',
      operator: 'eq',
      value: 'apple'
    },
    action: {
      type: 'multiply_ratio',
      value: 1.5,
      unit: '倍'
    },
    priority: 90,
    enabled: true,
    description: '苹果品牌手机价格乘以1.5倍'
  },
  {
    id: 'rule-phone-condition-excellent',
    name: '手机成色全新',
    categoryId: 'cat-digital-phone-smartphone',
    type: 'condition_modifier',
    condition: {
      attributeId: 'attr-condition-phone',
      operator: 'eq',
      value: 'excellent'
    },
    action: {
      type: 'multiply_ratio',
      value: 1.0,
      unit: '倍'
    },
    priority: 80,
    enabled: true,
    description: '全新成色不打折'
  },
  {
    id: 'rule-phone-condition-good',
    name: '手机成色95新',
    categoryId: 'cat-digital-phone-smartphone',
    type: 'condition_modifier',
    condition: {
      attributeId: 'attr-condition-phone',
      operator: 'eq',
      value: 'good'
    },
    action: {
      type: 'multiply_ratio',
      value: 0.85,
      unit: '倍'
    },
    priority: 80,
    enabled: true,
    description: '95新成色打85折'
  },
  {
    id: 'rule-phone-condition-fair',
    name: '手机成色8成新',
    categoryId: 'cat-digital-phone-smartphone',
    type: 'condition_modifier',
    condition: {
      attributeId: 'attr-condition-phone',
      operator: 'eq',
      value: 'fair'
    },
    action: {
      type: 'multiply_ratio',
      value: 0.65,
      unit: '倍'
    },
    priority: 80,
    enabled: true,
    description: '8成新成色打65折'
  },
  {
    id: 'rule-phone-condition-poor',
    name: '手机成色差',
    categoryId: 'cat-digital-phone-smartphone',
    type: 'condition_modifier',
    condition: {
      attributeId: 'attr-condition-phone',
      operator: 'eq',
      value: 'poor'
    },
    action: {
      type: 'multiply_ratio',
      value: 0.4,
      unit: '倍'
    },
    priority: 80,
    enabled: true,
    description: '明显磨损打4折'
  },
  {
    id: 'rule-phone-storage-256',
    name: '手机256G加价',
    categoryId: 'cat-digital-phone-smartphone',
    type: 'attribute_modifier',
    condition: {
      attributeId: 'attr-storage-phone',
      operator: 'eq',
      value: '256'
    },
    action: {
      type: 'multiply_ratio',
      value: 1.3,
      unit: '倍'
    },
    priority: 70,
    enabled: true,
    description: '256GB存储加价30%'
  },
  {
    id: 'rule-phone-storage-512',
    name: '手机512G加价',
    categoryId: 'cat-digital-phone-smartphone',
    type: 'attribute_modifier',
    condition: {
      attributeId: 'attr-storage-phone',
      operator: 'eq',
      value: '512'
    },
    action: {
      type: 'multiply_ratio',
      value: 1.6,
      unit: '倍'
    },
    priority: 70,
    enabled: true,
    description: '512GB存储加价60%'
  },
  {
    id: 'rule-phone-market-up',
    name: '手机行情上涨',
    categoryId: 'cat-digital-phone-smartphone',
    type: 'market_modifier',
    condition: {
      operator: 'eq',
      value: 'up'
    },
    action: {
      type: 'add_amount',
      value: 100,
      unit: '元'
    },
    priority: 50,
    enabled: true,
    description: '市场行情上涨时加100元'
  },
  {
    id: 'rule-laptop-base-price',
    name: '笔记本基础价',
    categoryId: 'cat-digital-laptop-notebook',
    type: 'base_price',
    condition: {
      operator: 'eq',
      value: 'cat-digital-laptop-notebook'
    },
    action: {
      type: 'set_base_price',
      value: 3000,
      unit: '元'
    },
    priority: 100,
    enabled: true,
    description: '笔记本电脑基础估价3000元'
  },
  {
    id: 'rule-laptop-brand-apple',
    name: 'MacBook加价',
    categoryId: 'cat-digital-laptop-notebook',
    type: 'attribute_modifier',
    condition: {
      attributeId: 'attr-brand-laptop',
      operator: 'eq',
      value: 'apple'
    },
    action: {
      type: 'multiply_ratio',
      value: 1.6,
      unit: '倍'
    },
    priority: 90,
    enabled: true,
    description: '苹果笔记本价格乘以1.6倍'
  },
  {
    id: 'rule-laptop-condition-good',
    name: '笔记本95新',
    categoryId: 'cat-digital-laptop-notebook',
    type: 'condition_modifier',
    condition: {
      attributeId: 'attr-condition-laptop',
      operator: 'eq',
      value: 'good'
    },
    action: {
      type: 'multiply_ratio',
      value: 0.85,
      unit: '倍'
    },
    priority: 80,
    enabled: true,
    description: '95新成色打85折'
  },
  {
    id: 'rule-fridge-base-price',
    name: '冰箱基础价',
    categoryId: 'cat-appliance-fridge-refrigerator',
    type: 'base_price',
    condition: {
      operator: 'eq',
      value: 'cat-appliance-fridge-refrigerator'
    },
    action: {
      type: 'set_base_price',
      value: 800,
      unit: '元'
    },
    priority: 100,
    enabled: true,
    description: '冰箱基础估价800元'
  },
  {
    id: 'rule-fridge-volume-large',
    name: '大冰箱加价',
    categoryId: 'cat-appliance-fridge-refrigerator',
    type: 'attribute_modifier',
    condition: {
      attributeId: 'attr-volume-fridge',
      operator: 'eq',
      value: 'large'
    },
    action: {
      type: 'multiply_ratio',
      value: 1.4,
      unit: '倍'
    },
    priority: 90,
    enabled: true,
    description: '大容量冰箱加价40%'
  },
  {
    id: 'rule-fridge-condition-good',
    name: '冰箱7-8成新',
    categoryId: 'cat-appliance-fridge-refrigerator',
    type: 'condition_modifier',
    condition: {
      attributeId: 'attr-condition-fridge',
      operator: 'eq',
      value: 'good'
    },
    action: {
      type: 'multiply_ratio',
      value: 0.7,
      unit: '倍'
    },
    priority: 80,
    enabled: true,
    description: '7-8成新打7折'
  },
  {
    id: 'rule-fridge-age-3',
    name: '冰箱使用1-3年',
    categoryId: 'cat-appliance-fridge-refrigerator',
    type: 'condition_modifier',
    condition: {
      attributeId: 'attr-age-fridge',
      operator: 'eq',
      value: '3'
    },
    action: {
      type: 'multiply_ratio',
      value: 0.8,
      unit: '倍'
    },
    priority: 70,
    enabled: true,
    description: '使用1-3年打8折'
  },
  {
    id: 'rule-clothes-base-price',
    name: '上衣基础价',
    categoryId: 'cat-clothing-top-shirt',
    type: 'base_price',
    condition: {
      operator: 'eq',
      value: 'cat-clothing-top-shirt'
    },
    action: {
      type: 'set_base_price',
      value: 50,
      unit: '元'
    },
    priority: 100,
    enabled: true,
    description: '上衣基础估价50元/件'
  },
  {
    id: 'rule-clothes-brand-luxury',
    name: '奢侈品衣服加价',
    categoryId: 'cat-clothing-top-shirt',
    type: 'attribute_modifier',
    condition: {
      attributeId: 'attr-brand-clothes',
      operator: 'eq',
      value: 'luxury'
    },
    action: {
      type: 'multiply_ratio',
      value: 2.0,
      unit: '倍'
    },
    priority: 90,
    enabled: true,
    description: '奢侈品牌翻倍'
  },
  {
    id: 'rule-clothes-condition-good',
    name: '衣服穿过1-2次',
    categoryId: 'cat-clothing-top-shirt',
    type: 'condition_modifier',
    condition: {
      attributeId: 'attr-condition-clothes',
      operator: 'eq',
      value: 'good'
    },
    action: {
      type: 'multiply_ratio',
      value: 0.7,
      unit: '倍'
    },
    priority: 80,
    enabled: true,
    description: '穿过1-2次打7折'
  },
  {
    id: 'rule-clothes-season-winter',
    name: '冬季厚款加价',
    categoryId: 'cat-clothing-top-shirt',
    type: 'attribute_modifier',
    condition: {
      attributeId: 'attr-season-clothes',
      operator: 'eq',
      value: 'winter'
    },
    action: {
      type: 'multiply_ratio',
      value: 1.5,
      unit: '倍'
    },
    priority: 70,
    enabled: true,
    description: '冬季厚款加价50%'
  },
  {
    id: 'rule-book-base-price',
    name: '教材基础价',
    categoryId: 'cat-book-textbook-college',
    type: 'base_price',
    condition: {
      operator: 'eq',
      value: 'cat-book-textbook-college'
    },
    action: {
      type: 'set_base_price',
      value: 15,
      unit: '元'
    },
    priority: 100,
    enabled: true,
    description: '教材基础估价15元/本'
  },
  {
    id: 'rule-book-type-major',
    name: '专业教材加价',
    categoryId: 'cat-book-textbook-college',
    type: 'attribute_modifier',
    condition: {
      attributeId: 'attr-brand-book',
      operator: 'eq',
      value: 'major'
    },
    action: {
      type: 'multiply_ratio',
      value: 1.5,
      unit: '倍'
    },
    priority: 90,
    enabled: true,
    description: '专业教材加价50%'
  },
  {
    id: 'rule-book-condition-good',
    name: '教材少量笔记',
    categoryId: 'cat-book-textbook-college',
    type: 'condition_modifier',
    condition: {
      attributeId: 'attr-condition-book',
      operator: 'eq',
      value: 'good'
    },
    action: {
      type: 'multiply_ratio',
      value: 0.7,
      unit: '倍'
    },
    priority: 80,
    enabled: true,
    description: '少量笔记打7折'
  }
];
