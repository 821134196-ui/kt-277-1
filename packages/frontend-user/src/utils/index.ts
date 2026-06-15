export const formatPrice = (price: number, unit = '元'): string => {
  return `${price.toFixed(2)} ${unit}`;
};

export const formatDate = (date: string | Date, format = 'YYYY-MM-DD'): string => {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  
  return format
    .replace('YYYY', String(year))
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes);
};

export const getOrderStatusText = (status: string): string => {
  const statusMap: Record<string, string> = {
    pending_pickup: '待取件',
    picking_up: '取件中',
    on_site_inspection: '现场核验中',
    price_confirmed: '价格已确认',
    settling: '结算中',
    completed: '已完成',
    cancelled: '已取消',
  };
  return statusMap[status] || status;
};

export const getAppointmentStatusText = (status: string): string => {
  const statusMap: Record<string, string> = {
    pending: '待确认',
    confirmed: '已确认',
    in_progress: '进行中',
    completed: '已完成',
    cancelled: '已取消',
  };
  return statusMap[status] || status;
};

export const getAppointmentTypeText = (type: string): string => {
  const typeMap: Record<string, string> = {
    home_pickup: '上门取件',
    store_dropoff: '到店寄件',
    mail_in: '邮寄',
  };
  return typeMap[type] || type;
};

export const getMarketTrendText = (trend: string): string => {
  const trendMap: Record<string, string> = {
    up: '上涨',
    down: '下跌',
    stable: '稳定',
  };
  return trendMap[trend] || trend;
};

export const getPointsSourceText = (source: string): string => {
  const sourceMap: Record<string, string> = {
    recycle: '回收奖励',
    exchange: '兑换消费',
    donate: '公益捐赠',
    activity: '活动奖励',
    refund: '积分退还',
  };
  return sourceMap[source] || source;
};

export const getProductCategoryText = (category: string): string => {
  const categoryMap: Record<string, string> = {
    coupon: '优惠券',
    physical: '实物商品',
    virtual: '虚拟商品',
    donation: '捐赠商品',
  };
  return categoryMap[category] || category;
};
