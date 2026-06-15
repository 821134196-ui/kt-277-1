import { PointsAccount, PointsTransaction, ExchangeProduct, DonationProject } from '@recycle/api-contracts';
import { v4 as uuidv4 } from 'uuid';

const LEVEL_NAMES = ['青铜会员', '白银会员', '黄金会员', '铂金会员', '钻石会员'];

function getLevel(totalEarned: number): number {
  if (totalEarned >= 50000) return 5;
  if (totalEarned >= 20000) return 4;
  if (totalEarned >= 5000) return 3;
  if (totalEarned >= 1000) return 2;
  return 1;
}

function getLevelName(level: number): string {
  return LEVEL_NAMES[level - 1] || LEVEL_NAMES[0];
}

function createAccount(userId: string, totalEarned: number, totalSpent: number): PointsAccount {
  const level = getLevel(totalEarned);
  return {
    userId,
    balance: totalEarned - totalSpent,
    totalEarned,
    totalSpent,
    level,
    levelName: getLevelName(level),
  };
}

function generateAccounts(): PointsAccount[] {
  return [
    createAccount('user_001', 500, 100),
    createAccount('user_002', 2500, 800),
    createAccount('user_003', 15000, 3000),
  ];
}

function generateTransactions(accounts: PointsAccount[]): PointsTransaction[] {
  const transactions: PointsTransaction[] = [];
  const now = Date.now();

  accounts.forEach((account) => {
    let balance = account.balance;
    const userTransactions: PointsTransaction[] = [];

    userTransactions.push({
      id: uuidv4(),
      userId: account.userId,
      type: 'earn',
      amount: 200,
      balanceAfter: balance,
      source: 'recycle',
      orderId: `order_${account.userId}_01`,
      description: '旧家电回收奖励',
      createdAt: new Date(now - 10 * 24 * 60 * 60 * 1000).toISOString(),
    });
    balance -= 200;

    userTransactions.push({
      id: uuidv4(),
      userId: account.userId,
      type: 'earn',
      amount: 150,
      balanceAfter: balance,
      source: 'recycle',
      orderId: `order_${account.userId}_02`,
      description: '旧衣物回收奖励',
      createdAt: new Date(now - 9 * 24 * 60 * 60 * 1000).toISOString(),
    });
    balance -= 150;

    userTransactions.push({
      id: uuidv4(),
      userId: account.userId,
      type: 'spend',
      amount: 100,
      balanceAfter: balance,
      source: 'exchange',
      description: '兑换5元优惠券',
      createdAt: new Date(now - 8 * 24 * 60 * 60 * 1000).toISOString(),
    });
    balance += 100;

    userTransactions.push({
      id: uuidv4(),
      userId: account.userId,
      type: 'earn',
      amount: 300,
      balanceAfter: balance,
      source: 'recycle',
      orderId: `order_${account.userId}_03`,
      description: '旧手机回收奖励',
      createdAt: new Date(now - 7 * 24 * 60 * 60 * 1000).toISOString(),
    });
    balance -= 300;

    userTransactions.push({
      id: uuidv4(),
      userId: account.userId,
      type: 'earn',
      amount: 50,
      balanceAfter: balance,
      source: 'activity',
      description: '签到奖励',
      createdAt: new Date(now - 6 * 24 * 60 * 60 * 1000).toISOString(),
    });
    balance -= 50;

    userTransactions.push({
      id: uuidv4(),
      userId: account.userId,
      type: 'spend',
      amount: 200,
      balanceAfter: balance,
      source: 'donate',
      description: '捐赠公益项目',
      createdAt: new Date(now - 5 * 24 * 60 * 60 * 1000).toISOString(),
    });
    balance += 200;

    userTransactions.push({
      id: uuidv4(),
      userId: account.userId,
      type: 'refund',
      amount: 50,
      balanceAfter: balance,
      source: 'refund',
      description: '优惠券过期退还',
      createdAt: new Date(now - 4 * 24 * 60 * 60 * 1000).toISOString(),
    });
    balance -= 50;

    userTransactions.push({
      id: uuidv4(),
      userId: account.userId,
      type: 'earn',
      amount: 180,
      balanceAfter: balance,
      source: 'recycle',
      orderId: `order_${account.userId}_04`,
      description: '旧书籍回收奖励',
      createdAt: new Date(now - 3 * 24 * 60 * 60 * 1000).toISOString(),
    });
    balance -= 180;

    userTransactions.push({
      id: uuidv4(),
      userId: account.userId,
      type: 'spend',
      amount: 150,
      balanceAfter: balance,
      source: 'exchange',
      description: '兑换虚拟会员月卡',
      createdAt: new Date(now - 2 * 24 * 60 * 60 * 1000).toISOString(),
    });
    balance += 150;

    userTransactions.push({
      id: uuidv4(),
      userId: account.userId,
      type: 'earn',
      amount: 100,
      balanceAfter: balance,
      source: 'activity',
      description: '邀请好友奖励',
      createdAt: new Date(now - 1 * 24 * 60 * 60 * 1000).toISOString(),
    });

    transactions.push(...userTransactions.reverse());
  });

  return transactions;
}

function generateProducts(): ExchangeProduct[] {
  return [
    {
      id: 'prod_001',
      name: '5元现金优惠券',
      description: '全场通用，满50元可用',
      image: '',
      pointsCost: 100,
      stock: 1000,
      category: 'coupon',
      partner: '平台自营',
      sort: 1,
      enabled: true,
    },
    {
      id: 'prod_002',
      name: '20元优惠券礼包',
      description: '包含4张5元优惠券',
      image: '',
      pointsCost: 350,
      stock: 500,
      category: 'coupon',
      partner: '平台自营',
      sort: 2,
      enabled: true,
    },
    {
      id: 'prod_003',
      name: '环保帆布袋',
      description: '纯棉材质，时尚环保',
      image: '',
      pointsCost: 500,
      stock: 200,
      category: 'physical',
      partner: '环保周边',
      sort: 3,
      enabled: true,
    },
    {
      id: 'prod_004',
      name: '再生塑料水杯',
      description: '500ml容量，食品级材质',
      image: '',
      pointsCost: 800,
      stock: 150,
      category: 'physical',
      partner: '绿活工坊',
      sort: 4,
      enabled: true,
    },
    {
      id: 'prod_005',
      name: '视频会员月卡',
      description: '主流视频平台VIP月卡',
      image: '',
      pointsCost: 300,
      stock: 999,
      category: 'virtual',
      partner: '视频平台',
      sort: 5,
      enabled: true,
    },
    {
      id: 'prod_006',
      name: '音乐会员季卡',
      description: '无损音质畅听3个月',
      image: '',
      pointsCost: 450,
      stock: 999,
      category: 'virtual',
      partner: '音乐平台',
      sort: 6,
      enabled: true,
    },
    {
      id: 'prod_007',
      name: '种下一棵树',
      description: '以您的名义种下一棵树苗',
      image: '',
      pointsCost: 200,
      stock: 10000,
      category: 'donation',
      partner: '绿色地球基金会',
      sort: 7,
      enabled: true,
    },
    {
      id: 'prod_008',
      name: '公益午餐捐赠',
      description: '为贫困儿童提供一份午餐',
      image: '',
      pointsCost: 150,
      stock: 10000,
      category: 'donation',
      partner: '爱心午餐计划',
      sort: 8,
      enabled: true,
    },
  ];
}

function generateProjects(): DonationProject[] {
  return [
    {
      id: 'proj_001',
      name: '绿色森林计划',
      description: '在荒漠地区种植防护林，改善生态环境',
      image: '',
      targetPoints: 500000,
      currentPoints: 325600,
      organizer: '绿色地球基金会',
      status: 'ongoing',
      sort: 1,
    },
    {
      id: 'proj_002',
      name: '爱心午餐计划',
      description: '为贫困山区儿童提供营养午餐',
      image: '',
      targetPoints: 300000,
      currentPoints: 287500,
      organizer: '中国青少年发展基金会',
      status: 'ongoing',
      sort: 2,
    },
    {
      id: 'proj_003',
      name: '海洋清洁行动',
      description: '清理海洋垃圾，保护海洋生态',
      image: '',
      targetPoints: 200000,
      currentPoints: 200000,
      organizer: '蓝丝带海洋保护协会',
      status: 'completed',
      sort: 3,
    },
  ];
}

export const initialAccounts = generateAccounts();
export const initialTransactions = generateTransactions(initialAccounts);
export const initialProducts = generateProducts();
export const initialProjects = generateProjects();
