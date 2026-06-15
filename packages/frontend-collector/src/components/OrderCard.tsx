import React from 'react';
import { Card, Tag, Button, Space } from 'antd';
import { useNavigate } from 'react-router-dom';
import type { Order } from '@/types';
import { orderStatusMap, orderStatusColorMap, formatPrice, formatDate, formatAddress } from '@/utils';

interface OrderCardProps {
  order: Order;
  showAction?: boolean;
  onAccept?: (orderId: string) => void;
}

const OrderCard: React.FC<OrderCardProps> = ({ order, showAction = true, onAccept }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/orders/${order.id}`);
  };

  return (
    <Card
      style={{ marginBottom: 12, cursor: 'pointer' }}
      onClick={handleClick}
      hoverable
      bodyStyle={{ padding: 16 }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <span style={{ fontWeight: 500 }}>订单号：{order.orderNo}</span>
        <Tag color={orderStatusColorMap[order.status]}>
          {orderStatusMap[order.status]}
        </Tag>
      </div>

      <div style={{ marginBottom: 8 }}>
        <span style={{ color: '#666' }}>联系人：</span>
        <span>{order.contactName}</span>
        <span style={{ marginLeft: 16, color: '#666' }}>电话：</span>
        <span>{order.contactPhone}</span>
      </div>

      <div style={{ marginBottom: 8, color: '#666' }}>
        地址：{formatAddress(order.address)}
      </div>

      <div style={{ marginBottom: 12 }}>
        <span style={{ color: '#666' }}>物品：</span>
        <span>
          {order.items.map((item) => item.categoryName).join('、')}
        </span>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 18, fontWeight: 600, color: '#1890ff' }}>
          {formatPrice(order.finalPrice || order.totalPrice)}
        </span>
        <span style={{ color: '#999', fontSize: 12 }}>
          {formatDate(order.createdAt)}
        </span>
      </div>

      {showAction && order.status === 'pending_pickup' && (
        <div style={{ marginTop: 12, textAlign: 'right' }}>
          <Button type="primary" size="large" onClick={(e) => {
            e.stopPropagation();
            onAccept?.(order.id);
          }}>
            立即抢单
          </Button>
        </div>
      )}
    </Card>
  );
};

export default OrderCard;
