import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, Button, List, Tag, Empty, message } from 'antd';
import {
  FileTextOutlined,
  ClockCircleOutlined,
  SyncOutlined,
  CheckCircleOutlined,
  ArrowRightOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { getOrders, getOrderStats, acceptOrder } from '@/api/order';
import { COLLECTOR_ID, formatPrice, orderStatusMap, orderStatusColorMap } from '@/utils';
import type { Order, OrderStats } from '@/types';
import BottomNav from '@/components/BottomNav';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<OrderStats>({
    todayOrders: 0,
    pendingPickup: 0,
    inProgress: 0,
    completed: 0,
  });
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [statsData, ordersData] = await Promise.all([
        getOrderStats(COLLECTOR_ID),
        getOrders(undefined, COLLECTOR_ID),
      ]);
      setStats(statsData);
      setRecentOrders(ordersData.slice(0, 5));
    } catch (error) {
      console.error('加载数据失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptOrder = async (orderId: string) => {
    try {
      await acceptOrder(orderId, COLLECTOR_ID);
      message.success('抢单成功');
      loadData();
    } catch (error) {
      console.error('抢单失败:', error);
    }
  };

  const statCards = [
    {
      title: '今日订单',
      value: stats.todayOrders,
      icon: <FileTextOutlined style={{ fontSize: 24, color: '#1890ff' }} />,
      bgColor: '#e6f7ff',
    },
    {
      title: '待接单',
      value: stats.pendingPickup,
      icon: <ClockCircleOutlined style={{ fontSize: 24, color: '#fa8c16' }} />,
      bgColor: '#fff7e6',
    },
    {
      title: '进行中',
      value: stats.inProgress,
      icon: <SyncOutlined style={{ fontSize: 24, color: '#13c2c2' }} />,
      bgColor: '#e6fffb',
    },
    {
      title: '已完成',
      value: stats.completed,
      icon: <CheckCircleOutlined style={{ fontSize: 24, color: '#52c41a' }} />,
      bgColor: '#f6ffed',
    },
  ];

  return (
    <div style={{ padding: 16, paddingBottom: 70, background: '#f5f5f5', minHeight: '100vh' }}>
      <div style={{ marginBottom: 16 }}>
        <h2 style={{ margin: 0, marginBottom: 4 }}>工作台</h2>
        <p style={{ margin: 0, color: '#999', fontSize: 13 }}>欢迎回来，回收员</p>
      </div>

      <Row gutter={[8, 8]} style={{ marginBottom: 16 }}>
        {statCards.map((card, index) => (
          <Col span={12} key={index}>
            <Card bodyStyle={{ padding: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 8,
                    background: card.bgColor,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: 12,
                  }}
                >
                  {card.icon}
                </div>
                <div>
                  <div style={{ fontSize: 12, color: '#666' }}>{card.title}</div>
                  <div style={{ fontSize: 20, fontWeight: 600 }}>{card.value}</div>
                </div>
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      <Card
        title="快捷操作"
        style={{ marginBottom: 16 }}
        bodyStyle={{ padding: 12 }}
      >
        <Row gutter={[8, 8]}>
          <Col span={8}>
            <Button
              type="primary"
              block
              size="large"
              onClick={() => navigate('/orders?status=pending_pickup')}
            >
              抢单大厅
            </Button>
          </Col>
          <Col span={8}>
            <Button block size="large" onClick={() => navigate('/orders?status=picking_up')}>
              待上门
            </Button>
          </Col>
          <Col span={8}>
            <Button block size="large" onClick={() => navigate('/schedule')}>
              我的排班
            </Button>
          </Col>
        </Row>
      </Card>

      <Card
        title="最近订单"
        extra={
          <a onClick={() => navigate('/orders')}>
            查看全部 <ArrowRightOutlined />
          </a>
        }
        bodyStyle={{ padding: 0 }}
      >
        {recentOrders.length === 0 ? (
          <Empty description="暂无订单" style={{ padding: '40px 0' }} />
        ) : (
          <List
            dataSource={recentOrders}
            renderItem={(order) => (
              <List.Item
                onClick={() => navigate(`/orders/${order.id}`)}
                style={{ padding: '12px 16px', cursor: 'pointer' }}
              >
                <List.Item.Meta
                  title={
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: 14 }}>{order.orderNo}</span>
                      <Tag color={orderStatusColorMap[order.status]}>
                        {orderStatusMap[order.status]}
                      </Tag>
                    </div>
                  }
                  description={
                    <div>
                      <div style={{ marginBottom: 4 }}>
                        {order.items.map((item) => item.categoryName).join('、')}
                      </div>
                      <div style={{ color: '#1890ff', fontWeight: 500 }}>
                        {formatPrice(order.finalPrice || order.totalPrice)}
                      </div>
                    </div>
                  }
                />
              </List.Item>
            )}
          />
        )}
      </Card>

      <BottomNav />
    </div>
  );
};

export default Dashboard;
