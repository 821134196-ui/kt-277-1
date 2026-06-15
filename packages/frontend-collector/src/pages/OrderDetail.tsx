import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Button, Descriptions, Divider, Tag, Space, message, Modal } from 'antd';
import {
  ArrowLeftOutlined,
  EnvironmentOutlined,
  PhoneOutlined,
  EditOutlined,
  CheckCircleOutlined,
  WalletOutlined,
} from '@ant-design/icons';
import { getOrderById, acceptOrder, arriveAtSite, confirmPrice } from '@/api/order';
import { COLLECTOR_ID, formatPrice, formatDate, formatAddress, orderStatusMap, orderStatusColorMap, itemConditionMap } from '@/utils';
import type { Order } from '@/types';
import OrderSteps from '@/components/OrderSteps';

const OrderDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [confirmModalVisible, setConfirmModalVisible] = useState(false);
  const [signName, setSignName] = useState('');

  useEffect(() => {
    if (id) {
      loadOrder();
    }
  }, [id]);

  const loadOrder = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await getOrderById(id);
      setOrder(data);
    } catch (error) {
      console.error('加载订单详情失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async () => {
    if (!id) return;
    try {
      await acceptOrder(id, COLLECTOR_ID);
      message.success('接单成功');
      loadOrder();
    } catch (error) {
      console.error('接单失败:', error);
    }
  };

  const handleArrive = async () => {
    if (!id) return;
    try {
      await arriveAtSite(id);
      message.success('已确认到达');
      loadOrder();
    } catch (error) {
      console.error('确认到达失败:', error);
    }
  };

  const handleConfirmPrice = async () => {
    if (!id || !signName.trim()) {
      message.warning('请输入用户签名');
      return;
    }
    try {
      await confirmPrice(id, signName.trim());
      message.success('价格确认成功');
      setConfirmModalVisible(false);
      setSignName('');
      loadOrder();
    } catch (error) {
      console.error('价格确认失败:', error);
    }
  };

  const renderActionButtons = () => {
    if (!order) return null;

    const buttons: React.ReactNode[] = [];

    switch (order.status) {
      case 'pending_pickup':
        buttons.push(
          <Button type="primary" size="large" block onClick={handleAccept} key="accept">
            立即接单
          </Button>
        );
        break;
      case 'picking_up':
        buttons.push(
          <Button type="primary" size="large" block onClick={handleArrive} key="arrive">
            确认到达
          </Button>
        );
        break;
      case 'on_site_inspection':
        buttons.push(
          <Button
            type="primary"
            size="large"
            block
            icon={<EditOutlined />}
            onClick={() => navigate(`/orders/${id}/inspect`)}
            key="inspect"
          >
            现场核验
          </Button>
        );
        break;
      case 'price_confirmed':
        buttons.push(
          <Button
            type="primary"
            size="large"
            block
            icon={<WalletOutlined />}
            onClick={() => navigate(`/orders/${id}/settle`)}
            key="settle"
          >
            去结算
          </Button>
        );
        buttons.push(
          <Button size="large" block onClick={() => setConfirmModalVisible(true)} key="confirm">
            用户确认价格
          </Button>
        );
        break;
      case 'settling':
        buttons.push(
          <Button
            type="primary"
            size="large"
            block
            icon={<WalletOutlined />}
            onClick={() => navigate(`/orders/${id}/settle`)}
            key="settle"
          >
            去结算
          </Button>
        );
        break;
      case 'completed':
        buttons.push(
          <Button size="large" block disabled icon={<CheckCircleOutlined />} key="completed">
            订单已完成
          </Button>
        );
        break;
      default:
        break;
    }

    return buttons;
  };

  if (!order) {
    return <div style={{ padding: 20 }}>加载中...</div>;
  }

  return (
    <div style={{ background: '#f5f5f5', minHeight: '100vh', paddingBottom: 100 }}>
      <div
        style={{
          background: '#1890ff',
          color: '#fff',
          padding: '12px 16px',
          position: 'sticky',
          top: 0,
          zIndex: 10,
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <ArrowLeftOutlined
          style={{ fontSize: 20, cursor: 'pointer', marginRight: 12 }}
          onClick={() => navigate(-1)}
        />
        <span style={{ fontSize: 16, fontWeight: 500 }}>订单详情</span>
      </div>

      <div style={{ padding: 12 }}>
        <Card style={{ marginBottom: 12 }} bodyStyle={{ padding: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span style={{ fontWeight: 500, fontSize: 15 }}>订单号：{order.orderNo}</span>
            <Tag color={orderStatusColorMap[order.status]} style={{ fontSize: 13 }}>
              {orderStatusMap[order.status]}
            </Tag>
          </div>
          <OrderSteps status={order.status} />
        </Card>

        <Card title="用户信息" style={{ marginBottom: 12 }} bodyStyle={{ padding: 16 }}>
          <div style={{ marginBottom: 12 }}>
            <Space>
              <PhoneOutlined style={{ color: '#1890ff' }} />
              <span style={{ fontWeight: 500 }}>{order.contactName}</span>
              <span>{order.contactPhone}</span>
            </Space>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-start' }}>
            <EnvironmentOutlined style={{ color: '#1890ff', marginTop: 3 }} />
            <span style={{ marginLeft: 8, color: '#666' }}>{formatAddress(order.address)}</span>
          </div>
        </Card>

        <Card title="物品信息" style={{ marginBottom: 12 }} bodyStyle={{ padding: 0 }}>
          {order.items.map((item, index) => (
            <div key={item.id}>
              <div style={{ padding: '12px 16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ fontWeight: 500 }}>{item.categoryName}</span>
                  <span style={{ color: '#1890ff', fontWeight: 600 }}>
                    {formatPrice(item.finalPrice || item.onSitePrice || item.estimatedPriceMax)}
                  </span>
                </div>
                <div style={{ fontSize: 12, color: '#999', marginBottom: 8 }}>
                  预估：{formatPrice(item.estimatedPriceMin)} - {formatPrice(item.estimatedPriceMax)}
                </div>
                {item.condition && (
                  <Tag color="blue">{itemConditionMap[item.condition]}</Tag>
                )}
                {item.priceAdjusted && (
                  <Tag color="orange">已调价</Tag>
                )}
                {item.inspectionNotes && (
                  <div style={{ fontSize: 12, color: '#666', marginTop: 8 }}>
                    备注：{item.inspectionNotes}
                  </div>
                )}
              </div>
              {index < order.items.length - 1 && <Divider style={{ margin: 0 }} />}
            </div>
          ))}
        </Card>

        <Card title="价格信息" style={{ marginBottom: 12 }} bodyStyle={{ padding: 16 }}>
          <Descriptions column={1} size="small">
            <Descriptions.Item label="预估总价">
              {formatPrice(order.totalPrice)}
            </Descriptions.Item>
            <Descriptions.Item label="最终价格">
              <span style={{ color: '#1890ff', fontWeight: 600, fontSize: 16 }}>
                {formatPrice(order.finalPrice)}
              </span>
            </Descriptions.Item>
            {order.priceAdjusted && (
              <Descriptions.Item label="调价原因">
                {order.priceAdjustmentReason}
              </Descriptions.Item>
            )}
            {order.signedBy && (
              <Descriptions.Item label="用户签名">
                {order.signedBy}
              </Descriptions.Item>
            )}
          </Descriptions>
        </Card>

        <Card title="预约信息" style={{ marginBottom: 12 }} bodyStyle={{ padding: 16 }}>
          <Descriptions column={1} size="small">
            <Descriptions.Item label="创建时间">
              {formatDate(order.createdAt)}
            </Descriptions.Item>
            <Descriptions.Item label="更新时间">
              {formatDate(order.updatedAt)}
            </Descriptions.Item>
            {order.remark && (
              <Descriptions.Item label="备注">{order.remark}</Descriptions.Item>
            )}
          </Descriptions>
        </Card>
      </div>

      <div
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          background: '#fff',
          padding: '12px 16px',
          paddingBottom: 'calc(12px + env(safe-area-inset-bottom))',
          borderTop: '1px solid #f0f0f0',
          zIndex: 100,
        }}
      >
        <Space direction="vertical" style={{ width: '100%' }} size={8}>
          {renderActionButtons()}
        </Space>
      </div>

      <Modal
        title="用户确认价格"
        open={confirmModalVisible}
        onOk={handleConfirmPrice}
        onCancel={() => setConfirmModalVisible(false)}
        okText="确认"
        cancelText="取消"
      >
        <div style={{ marginBottom: 12 }}>
          <p style={{ marginBottom: 8 }}>最终价格：</p>
          <p style={{ fontSize: 24, fontWeight: 600, color: '#1890ff', textAlign: 'center' }}>
            {formatPrice(order.finalPrice)}
          </p>
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 8 }}>请输入用户签名：</label>
          <input
            type="text"
            value={signName}
            onChange={(e) => setSignName(e.target.value)}
            placeholder="请用户输入姓名确认"
            style={{
              width: '100%',
              padding: '8px 12px',
              border: '1px solid #d9d9d9',
              borderRadius: 6,
              fontSize: 14,
            }}
          />
        </div>
      </Modal>
    </div>
  );
};

export default OrderDetail;
