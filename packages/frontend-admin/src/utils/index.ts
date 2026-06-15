import dayjs from 'dayjs'

export const formatDate = (date: string | Date, format = 'YYYY-MM-DD HH:mm:ss') => {
  return dayjs(date).format(format)
}

export const formatMoney = (amount: number, symbol = '¥') => {
  return `${symbol}${amount.toFixed(2)}`
}

export const formatWeight = (weight: number, unit = 'kg') => {
  return `${weight.toFixed(2)}${unit}`
}

export const getOrderStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    pending_pickup: '待取件',
    picking_up: '取件中',
    on_site_inspection: '现场核验',
    price_confirmed: '价格已确认',
    settling: '结算中',
    completed: '已完成',
    cancelled: '已取消',
  }
  return statusMap[status] || status
}

export const getOrderStatusColor = (status: string) => {
  const colorMap: Record<string, string> = {
    pending_pickup: 'orange',
    picking_up: 'blue',
    on_site_inspection: 'cyan',
    price_confirmed: 'purple',
    settling: 'gold',
    completed: 'green',
    cancelled: 'red',
  }
  return colorMap[status] || 'default'
}

export const getFlowDestinationText = (destination: string) => {
  const map: Record<string, string> = {
    refurbish: '翻新再利用',
    resell: '二手转售',
    dismantle: '拆解回收',
    eco_dispose: '环保处理',
  }
  return map[destination] || destination
}

export const getRuleTypeText = (type: string) => {
  const map: Record<string, string> = {
    base_price: '基础价格',
    attribute_modifier: '属性调价',
    condition_modifier: '条件调价',
    market_modifier: '市场调价',
  }
  return map[type] || type
}

export const getCollectorStatusText = (status: string) => {
  const map: Record<string, string> = {
    online: '在线',
    offline: '离线',
    busy: '忙碌',
  }
  return map[status] || status
}

export const getCollectorStatusColor = (status: string) => {
  const map: Record<string, string> = {
    online: 'green',
    offline: 'default',
    busy: 'orange',
  }
  return map[status] || 'default'
}
