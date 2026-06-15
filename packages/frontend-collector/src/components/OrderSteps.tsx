import React from 'react';
import { Steps } from 'antd';
import type { OrderStatus } from '@/types';
import { getOrderSteps } from '@/utils';

interface OrderStepsProps {
  status: OrderStatus;
}

const OrderSteps: React.FC<OrderStepsProps> = ({ status }) => {
  const current = getOrderSteps(status);
  const isCancelled = status === 'cancelled';

  const steps = [
    { title: '待接单', description: '等待回收员接单' },
    { title: '上门中', description: '回收员已接单，正在上门' },
    { title: '现场核验', description: '现场验机、称重、估价' },
    { title: '价格确认', description: '用户确认最终价格' },
    { title: '结算中', description: '正在进行结算' },
    { title: '已完成', description: '订单已完成' },
  ];

  return (
    <Steps
      direction="vertical"
      size="small"
      current={isCancelled ? 0 : current}
      status={isCancelled ? 'error' : 'process'}
      items={steps.map((step, index) => ({
        title: step.title,
        description: step.description,
        status: isCancelled && index > 0 ? 'error' : undefined,
      }))}
    />
  );
};

export default OrderSteps;
