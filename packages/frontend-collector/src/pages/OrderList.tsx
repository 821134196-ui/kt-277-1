import React, { useState, useEffect } from 'react';
import { Tabs, Empty, Spin, message } from 'antd';
import { useSearchParams } from 'react-router-dom';
import { getOrders, acceptOrder } from '@/api/order';
import { COLLECTOR_ID } from '@/utils';
import type { Order } from '@/types';
import OrderCard from '@/components/OrderCard';
import BottomNav from '@/components/BottomNav';

const OrderList: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeKey, setActiveKey] = useState(searchParams.get('status') || 'all');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);

  const tabItems = [
    { key: 'all', label: '全部' },
    { key: 'pending_pickup', label: '待接单' },
    { key: 'picking_up', label: '上门中' },
    { key: 'on_site_inspection', label: '核验中' },
    { key: 'price_confirmed', label: '待结算' },
    { key: 'completed', label: '已完成' },
  ];

  useEffect(() => {
    loadOrders();
  }, [activeKey]);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const status = activeKey === 'all' ? undefined : activeKey;
      let data: Order[];
      
      if (activeKey === 'pending_pickup') {
        data = await getOrders(status);
      } else {
        data = await getOrders(status, COLLECTOR_ID);
      }
      
      setOrders(data);
    } catch (error) {
      console.error('加载订单失败:', error);
      message.error('加载订单失败');
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (key: string) => {
    setActiveKey(key);
    setSearchParams({ status: key });
  };

  const handleAcceptOrder = async (orderId: string) => {
    try {
      await acceptOrder(orderId, COLLECTOR_ID);
      message.success('抢单成功');
      loadOrders();
    } catch (error) {
      console.error('抢单失败:', error);
    }
  };

  return (
    <div style={{ background: '#f5f5f5', minHeight: '100vh', paddingBottom: 70 }}>
      <div style={{ padding: '16px 16px 0', background: '#fff', position: 'sticky', top: 0, zIndex: 10 }}>
        <h2 style={{ margin: 0, marginBottom: 12 }}>订单管理</h2>
        <Tabs
          activeKey={activeKey}
          onChange={handleTabChange}
          items={tabItems}
          tabBarStyle={{ marginBottom: 0 }}
          size="small"
        />
      </div>

      <div style={{ padding: 12 }}>
        <Spin spinning={loading}>
          {orders.length === 0 ? (
            <Empty description="暂无订单" style={{ padding: '60px 0' }} />
          ) : (
            orders.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                onAccept={handleAcceptOrder}
                showAction={activeKey === 'pending_pickup' || activeKey === 'all'}
              />
            ))
          )}
        </Spin>
      </div>

      <BottomNav />
    </div>
  );
};

export default OrderList;
