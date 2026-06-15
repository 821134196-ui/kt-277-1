import React, { useState, useEffect } from 'react';
import {
  Card,
  Descriptions,
  Button,
  Spin,
  Typography,
  Tag,
  Steps,
  Space,
  message,
  Popconfirm,
} from 'antd';
import {
  ArrowLeftOutlined,
  CloseOutlined,
  PhoneOutlined,
  EnvironmentOutlined,
} from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { getAppointmentById, cancelAppointment } from '@/api/booking';
import {
  formatDate,
  getAppointmentStatusText,
  getAppointmentTypeText,
} from '@/utils';
import type { Appointment } from '@/types';

const { Title, Text } = Typography;

const OrderDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [loading, setLoading] = useState(false);
  const [appointment, setAppointment] = useState<Appointment | null>(null);

  useEffect(() => {
    if (id) {
      fetchAppointmentDetail();
    }
  }, [id]);

  const fetchAppointmentDetail = async () => {
    setLoading(true);
    try {
      const res = await getAppointmentById(id!);
      if (res.code === 0 && res.data) {
        setAppointment(res.data);
      } else {
        message.error(res.message || '获取订单详情失败');
      }
    } catch (error) {
      message.error('获取订单详情失败，请稍后重试');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!id) return;
    try {
      const res = await cancelAppointment(id);
      if (res.code === 0) {
        message.success('取消成功');
        fetchAppointmentDetail();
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

  const getSteps = (status: string) => {
    const allSteps = [
      { title: '提交预约', description: '预约已提交' },
      { title: '确认预约', description: '预约已确认' },
      { title: '进行中', description: '回收员处理中' },
      { title: '已完成', description: '订单已完成' },
    ];

    let current = 0;
    switch (status) {
      case 'pending':
        current = 0;
        break;
      case 'confirmed':
        current = 1;
        break;
      case 'in_progress':
        current = 2;
        break;
      case 'completed':
        current = 3;
        break;
      case 'cancelled':
        current = 0;
        break;
      default:
        current = 0;
    }

    return { steps: allSteps, current };
  };

  const canCancel = (status: string) => {
    return ['pending', 'confirmed'].includes(status);
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 0' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!appointment) {
    return (
      <Card>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/orders')} style={{ marginBottom: 16 }}>
          返回订单列表
        </Button>
        <div style={{ textAlign: 'center', padding: '48px 0' }}>
          <Text type="secondary">订单不存在</Text>
        </div>
      </Card>
    );
  }

  const { steps, current } = getSteps(appointment.status);

  return (
    <div>
      <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/orders')} style={{ marginBottom: 16 }}>
        返回订单列表
      </Button>

      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <Title level={4} style={{ margin: 0 }}>
            订单详情
          </Title>
          <Tag color={getStatusColor(appointment.status)} style={{ fontSize: 14, padding: '4px 12px' }}>
            {getAppointmentStatusText(appointment.status)}
          </Tag>
        </div>

        <Card style={{ marginBottom: 24, background: '#fafafa' }}>
          <Steps
            direction="horizontal"
            current={current}
            items={steps}
            size="small"
            status={appointment.status === 'cancelled' ? 'error' : undefined}
          />
        </Card>

        <Space direction="vertical" style={{ width: '100%' }} size="large">
          <Card title="📦 物品信息" size="small">
            {appointment.items.map((item, index) => (
              <div
                key={index}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '12px 0',
                  borderBottom: index < appointment.items.length - 1 ? '1px solid #f0f0f0' : 'none',
                }}
              >
                <div>
                  <Text strong>{item.categoryName}</Text>
                  <div style={{ fontSize: 12, color: '#999', marginTop: 4 }}>
                    数量：{item.quantity}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <Text strong style={{ color: '#52c41a' }}>
                    ¥{item.estimatedPriceMin} - {item.estimatedPriceMax}
                  </Text>
                  <div style={{ fontSize: 12, color: '#999' }}>预估价格</div>
                </div>
              </div>
            ))}
          </Card>

          <Card title="📅 预约信息" size="small">
            <Descriptions column={1} size="small">
              <Descriptions.Item label="预约类型">
                {getAppointmentTypeText(appointment.type)}
              </Descriptions.Item>
              <Descriptions.Item label="预约时间">
                {appointment.slotDate} {appointment.slotStartTime} - {appointment.slotEndTime}
              </Descriptions.Item>
              <Descriptions.Item label="预约单号">{appointment.id}</Descriptions.Item>
            </Descriptions>
          </Card>

          <Card title="👤 联系人信息" size="small">
            <Descriptions column={1} size="small">
              <Descriptions.Item label="联系人">
                <Space>
                  <PhoneOutlined style={{ color: '#52c41a' }} />
                  {appointment.contactName}
                </Space>
              </Descriptions.Item>
              <Descriptions.Item label="联系电话">{appointment.contactPhone}</Descriptions.Item>
              {appointment.address && (
                <Descriptions.Item label="取件地址">
                  <Space align="start">
                    <EnvironmentOutlined style={{ color: '#52c41a', marginTop: 4 }} />
                    <span>
                      {appointment.address.province}
                      {appointment.address.city}
                      {appointment.address.district}
                      {appointment.address.detail}
                    </span>
                  </Space>
                </Descriptions.Item>
              )}
            </Descriptions>
          </Card>

          <Card title="💰 价格信息" size="small">
            <Descriptions column={1} size="small">
              <Descriptions.Item label="预估价格区间">
                <Text strong style={{ color: '#52c41a', fontSize: 16 }}>
                  ¥{appointment.estimatedPriceMin} - ¥{appointment.estimatedPriceMax}
                </Text>
              </Descriptions.Item>
              <Descriptions.Item label="备注">{appointment.remark || '无'}</Descriptions.Item>
            </Descriptions>
          </Card>

          <Card title="📝 订单时间线" size="small">
            <Descriptions column={1} size="small">
              <Descriptions.Item label="创建时间">
                {formatDate(appointment.createdAt, 'YYYY-MM-DD HH:mm:ss')}
              </Descriptions.Item>
              <Descriptions.Item label="更新时间">
                {formatDate(appointment.updatedAt, 'YYYY-MM-DD HH:mm:ss')}
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Space>

        <div style={{ marginTop: 32, textAlign: 'center' }}>
          {canCancel(appointment.status) && (
            <Popconfirm
              title="确认取消预约？"
              description="取消后将无法恢复"
              onConfirm={handleCancel}
              okText="确认取消"
              cancelText="再想想"
            >
              <Button danger icon={<CloseOutlined />}>
                取消预约
              </Button>
            </Popconfirm>
          )}
        </div>
      </Card>
    </div>
  );
};

export default OrderDetail;
