import React, { useState, useEffect } from 'react';
import {
  Card,
  Tag,
  Button,
  Tabs,
  Empty,
  Spin,
  Typography,
  Space,
  message,
  Popconfirm,
} from 'antd';
import {
  EyeOutlined,
  CloseOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  CarryOutOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { getAppointments, cancelAppointment } from '@/api/booking';
import { MOCK_USER_ID } from '@/utils/constants';
import { formatDate, getAppointmentStatusText, getAppointmentTypeText } from '@/utils';
import type { Appointment, AppointmentStatus } from '@/types';

const { Title, Text } = Typography;

const statusTabs = [
  { key: 'all', label: '全部' },
  { key: 'pending', label: '待确认' },
  { key: 'confirmed', label: '已确认' },
  { key: 'in_progress', label: '进行中' },
  { key: 'completed', label: '已完成' },
  { key: 'cancelled', label: '已取消' },
];

const Orders: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const [appointments, setAppointments] = useState<Appointment[]>([]);

  useEffect(() => {
    fetchAppointments();
  }, [activeTab]);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const status = activeTab === 'all' ? undefined : (activeTab as AppointmentStatus);
      const res = await getAppointments({
        userId: MOCK_USER_ID,
        status,
        page: 1,
        pageSize: 20,
      });
      if (res.code === 0 && res.data) {
        setAppointments(res.data.items || []);
      }
    } catch (error) {
      console.error('获取订单失败', error);
      message.error('获取订单列表失败');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id: string) => {
    try {
      const res = await cancelAppointment(id);
      if (res.code === 0) {
        message.success('取消成功');
        fetchAppointments();
      } else {
        message.error(res.message || '取消失败');
      }
    } catch (error) {
      message.error('取消失败，请稍后重试');
      console.error(error);
    }
  };

  const getStatusColor = (status: string) => {
    const colorMap: Record<string, string> = {
      pending: 'orange',
      confirmed: 'blue',
      in_progress: 'processing',
      completed: 'green',
      cancelled: 'default',
    };
    return colorMap[status] || 'default';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <ClockCircleOutlined />;
      case 'confirmed':
        return <CheckCircleOutlined />;
      case 'in_progress':
        return <CarryOutOutlined />;
      case 'completed':
        return <CheckCircleOutlined />;
      default:
        return <ClockCircleOutlined />;
    }
  };

  const canCancel = (status: string) => {
    return ['pending', 'confirmed'].includes(status);
  };

  const renderOrderItem = (item: Appointment) => (
    <Card style={{ marginBottom: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <Space>
          <Tag color={getStatusColor(item.status)} icon={getStatusIcon(item.status)}>
            {getAppointmentStatusText(item.status)}
          </Tag>
          <Tag>{getAppointmentTypeText(item.type)}</Tag>
        </Space>
        <Text type="secondary" style={{ fontSize: 12 }}>
          {formatDate(item.createdAt, 'YYYY-MM-DD HH:mm')}
        </Text>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
        <div>
          <Text strong>{item.items[0]?.categoryName || '未命名物品'}</Text>
          <div style={{ fontSize: 12, color: '#999', marginTop: 4 }}>
            预约单号：{item.id}
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <Text strong style={{ color: '#52c41a', fontSize: 18 }}>
            ¥{item.estimatedPriceMin} - {item.estimatedPriceMax}
          </Text>
          <div style={{ fontSize: 12, color: '#999' }}>预估价格</div>
        </div>
      </div>

      <div style={{ fontSize: 13, color: '#666', marginBottom: 12 }}>
        <Space direction="vertical" size={4}>
          <div>
            <Text type="secondary">预约时间：</Text>
            {item.slotDate} {item.slotStartTime} - {item.slotEndTime}
          </div>
          <div>
            <Text type="secondary">联系人：</Text>
            {item.contactName} {item.contactPhone}
          </div>
          {item.address && (
            <div>
              <Text type="secondary">地址：</Text>
              {item.address.province}
              {item.address.city}
              {item.address.district}
              {item.address.detail}
            </div>
          )}
        </Space>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
        <Button size="small" icon={<EyeOutlined />} onClick={() => navigate(`/orders/${item.id}`)}>
          查看详情
        </Button>
        {canCancel(item.status) && (
          <Popconfirm
            title="确认取消预约？"
            description="取消后将无法恢复"
            onConfirm={() => handleCancel(item.id)}
            okText="确认取消"
            cancelText="再想想"
          >
            <Button size="small" danger icon={<CloseOutlined />}>
              取消预约
            </Button>
          </Popconfirm>
        )}
      </div>
    </Card>
  );

  return (
    <div>
      <Card>
        <Title level={4} style={{ marginBottom: 16 }}>
          我的订单
        </Title>

        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={statusTabs}
          style={{ marginBottom: 16 }}
        />

        <Spin spinning={loading}>
          {appointments.length > 0 ? (
            <div>{appointments.map((item) => renderOrderItem(item))}</div>
          ) : (
            <Empty description="暂无订单" style={{ padding: '48px 0' }} />
          )}
        </Spin>
      </Card>
    </div>
  );
};

export default Orders;
