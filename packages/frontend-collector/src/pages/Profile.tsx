import React, { useState, useEffect } from 'react';
import { Card, List, Avatar, Tag, Divider, Statistic, Row, Col } from 'antd';
import {
  UserOutlined,
  SettingOutlined,
  CalendarOutlined,
  WalletOutlined,
  StarOutlined,
  EnvironmentOutlined,
  ArrowRightOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { getCollectorPerformance } from '@/api/stats';
import { getCollectors } from '@/api/collector';
import { COLLECTOR_ID, formatPrice } from '@/utils';
import type { Collector, CollectorPerformance } from '@/types';
import BottomNav from '@/components/BottomNav';

const Profile: React.FC = () => {
  const navigate = useNavigate();
  const [collector, setCollector] = useState<Collector | null>(null);
  const [performance, setPerformance] = useState<CollectorPerformance | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [collectors, performances] = await Promise.all([
        getCollectors(),
        getCollectorPerformance(),
      ]);

      const foundCollector = collectors.find((c) => c.id === COLLECTOR_ID) || collectors[0];
      const foundPerformance = performances.find((p) => p.collectorId === COLLECTOR_ID) || performances[0];

      setCollector(foundCollector || null);
      setPerformance(foundPerformance || null);
    } catch (error) {
      console.error('加载数据失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const menuItems = [
    {
      key: 'schedule',
      icon: <CalendarOutlined style={{ fontSize: 20, color: '#1890ff' }} />,
      title: '我的排班',
      onClick: () => navigate('/schedule'),
    },
    {
      key: 'wallet',
      icon: <WalletOutlined style={{ fontSize: 20, color: '#52c41a' }} />,
      title: '收入明细',
      onClick: () => {},
    },
    {
      key: 'settings',
      icon: <SettingOutlined style={{ fontSize: 20, color: '#fa8c16' }} />,
      title: '设置',
      onClick: () => {},
    },
  ];

  return (
    <div style={{ background: '#f5f5f5', minHeight: '100vh', paddingBottom: 70 }}>
      <div
        style={{
          background: 'linear-gradient(135deg, #1890ff 0%, #096dd9 100%)',
          color: '#fff',
          padding: '40px 20px 60px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <Avatar size={64} icon={<UserOutlined />} style={{ marginRight: 16 }} />
          <div>
            <h2 style={{ margin: 0, marginBottom: 4, color: '#fff' }}>
              {collector?.name || '回收员'}
            </h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Tag color="green" style={{ margin: 0 }}>
                {collector?.status === 'online' ? '在线' : collector?.status === 'busy' ? '忙碌' : '离线'}
              </Tag>
              <span style={{ fontSize: 13, opacity: 0.9 }}>
                <StarOutlined style={{ marginRight: 4 }} />
                {collector?.rating || 5.0}分
              </span>
            </div>
          </div>
        </div>

        <div style={{ marginTop: 20, display: 'flex', alignItems: 'center' }}>
          <EnvironmentOutlined style={{ marginRight: 6 }} />
          <span style={{ fontSize: 13, opacity: 0.9 }}>
            服务区域：{collector?.serviceArea?.join('、') || '北京市'}
          </span>
        </div>
      </div>

      <div style={{ padding: 12, marginTop: -40 }}>
        <Card bodyStyle={{ padding: 16 }} style={{ borderRadius: 12 }}>
          <h3 style={{ margin: 0, marginBottom: 16, fontSize: 15 }}>绩效统计</h3>
          <Row gutter={[16, 16]}>
            <Col span={8}>
              <Statistic
                title="完成订单"
                value={performance?.completedOrders || 0}
                valueStyle={{ fontSize: 20 }}
              />
            </Col>
            <Col span={8}>
              <Statistic
                title="总收入"
                value={performance?.totalAmount || 0}
                precision={2}
                prefix="¥"
                valueStyle={{ fontSize: 20 }}
              />
            </Col>
            <Col span={8}>
              <Statistic
                title="准时率"
                value={performance?.onTimeRate || 0}
                suffix="%"
                valueStyle={{ fontSize: 20 }}
              />
            </Col>
          </Row>

          <Divider style={{ margin: '16px 0' }} />

          <Row gutter={[16, 16]}>
            <Col span={8}>
              <Statistic
                title="总重量"
                value={performance?.totalWeight || 0}
                suffix="kg"
                valueStyle={{ fontSize: 16, color: '#666' }}
              />
            </Col>
            <Col span={8}>
              <Statistic
                title="平均评分"
                value={performance?.avgRating || 5.0}
                valueStyle={{ fontSize: 16, color: '#666' }}
              />
            </Col>
            <Col span={8}>
              <Statistic
                title="调价率"
                value={performance?.priceAdjustmentRate || 0}
                suffix="%"
                valueStyle={{ fontSize: 16, color: '#666' }}
              />
            </Col>
          </Row>
        </Card>
      </div>

      <div style={{ padding: '0 12px' }}>
        <Card bodyStyle={{ padding: 0 }}>
          <List
            dataSource={menuItems}
            renderItem={(item) => (
              <List.Item
                onClick={item.onClick}
                style={{ padding: '16px 16px', cursor: 'pointer' }}
              >
                <List.Item.Meta
                  avatar={item.icon}
                  title={item.title}
                />
                <ArrowRightOutlined style={{ color: '#ccc' }} />
              </List.Item>
            )}
          />
        </Card>
      </div>

      <BottomNav />
    </div>
  );
};

export default Profile;
