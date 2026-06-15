import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Card,
  Button,
  Form,
  Radio,
  Input,
  InputNumber,
  message,
  Divider,
  Checkbox,
  Modal,
  Result,
} from 'antd';
import { ArrowLeftOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { getOrderById } from '@/api/order';
import { createSettlement, completeSettlement, createInvoice } from '@/api/settlement';
import { formatPrice, settlementMethodMap, COLLECTOR_ID } from '@/utils';
import type { Order, SettlementMethod, Settlement, Invoice } from '@/types';

const OrderSettle: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const [method, setMethod] = useState<SettlementMethod>('cash');
  const [pointsUsed, setPointsUsed] = useState(0);
  const [transferAccount, setTransferAccount] = useState('');
  const [cashAmount, setCashAmount] = useState(0);
  const [transferAmount, setTransferAmount] = useState(0);

  const [invoiceRequested, setInvoiceRequested] = useState(false);
  const [invoiceType, setInvoiceType] = useState<'personal' | 'company'>('personal');
  const [invoiceTitle, setInvoiceTitle] = useState('');
  const [invoiceTaxNumber, setInvoiceTaxNumber] = useState('');
  const [invoiceEmail, setInvoiceEmail] = useState('');

  const [showSuccess, setShowSuccess] = useState(false);
  const [settlement, setSettlement] = useState<Settlement | null>(null);
  const [invoiceModalVisible, setInvoiceModalVisible] = useState(false);

  useEffect(() => {
    if (id) {
      loadOrder();
    }
  }, [id]);

  useEffect(() => {
    if (order) {
      const total = order.finalPrice || order.totalPrice;
      setCashAmount(total);
      setTransferAmount(0);
    }
  }, [order]);

  const loadOrder = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await getOrderById(id);
      setOrder(data);
      form.setFieldsValue({ method: 'cash' });
    } catch (error) {
      console.error('加载订单失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMethodChange = (value: SettlementMethod) => {
    setMethod(value);
    const total = order?.finalPrice || order?.totalPrice || 0;
    
    switch (value) {
      case 'cash':
        setCashAmount(total);
        setTransferAmount(0);
        setPointsUsed(0);
        break;
      case 'transfer':
        setCashAmount(0);
        setTransferAmount(total);
        setPointsUsed(0);
        break;
      case 'points':
        setCashAmount(0);
        setTransferAmount(0);
        setPointsUsed(Math.floor(total));
        break;
      case 'mixed':
        setCashAmount(total / 2);
        setTransferAmount(total / 2);
        setPointsUsed(0);
        break;
    }
  };

  const handleSettle = async () => {
    if (!id || !order) return;

    if (method === 'transfer' && !transferAccount.trim()) {
      message.warning('请输入转账账户');
      return;
    }

    if (method === 'mixed') {
      const total = cashAmount + transferAmount + pointsUsed * 0.01;
      if (Math.abs(total - (order.finalPrice || order.totalPrice)) > 0.01) {
        message.warning('支付金额合计需等于订单金额');
        return;
      }
    }

    try {
      setLoading(true);
      const result = await createSettlement({
        orderId: id,
        method,
        pointsUsed,
        transferAccount: method === 'transfer' || method === 'mixed' ? transferAccount : undefined,
        userId: order.userId,
      });

      setSettlement(result);

      const completeResult = await completeSettlement(result.id, `TXN${Date.now()}`);
      setSettlement(completeResult.settlement);

      if (invoiceRequested) {
        await createInvoice({
          orderId: id,
          userId: order.userId,
          type: invoiceType,
          title: invoiceTitle,
          taxNumber: invoiceType === 'company' ? invoiceTaxNumber : undefined,
          email: invoiceEmail,
        });
      }

      setShowSuccess(true);
    } catch (error) {
      console.error('结算失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const totalPrice = order?.finalPrice || order?.totalPrice || 0;

  if (showSuccess) {
    return (
      <div style={{ background: '#f5f5f5', minHeight: '100vh' }}>
        <Result
          status="success"
          title="结算成功"
          subTitle={`结算金额：${formatPrice(totalPrice)}`}
          extra={[
            <Button type="primary" key="detail" onClick={() => navigate(`/orders/${id}`)}>
              查看订单
            </Button>,
            <Button key="home" onClick={() => navigate('/')}>
              返回首页
            </Button>,
          ]}
        />
        {settlement && (
          <Card title="结算信息" style={{ margin: 16 }}>
            <p>结算单号：{settlement.id}</p>
            <p>结算方式：{settlementMethodMap[settlement.method]}</p>
            <p>结算金额：{formatPrice(settlement.totalAmount)}</p>
            {settlement.cashAmount > 0 && <p>现金：{formatPrice(settlement.cashAmount)}</p>}
            {settlement.transferAmount > 0 && <p>转账：{formatPrice(settlement.transferAmount)}</p>}
            {settlement.pointsEarned > 0 && <p>获得积分：{settlement.pointsEarned}</p>}
            <p>结算时间：{settlement.completedAt || new Date().toLocaleString()}</p>
          </Card>
        )}
      </div>
    );
  }

  return (
    <div style={{ background: '#f5f5f5', minHeight: '100vh', paddingBottom: 120 }}>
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
        <span style={{ fontSize: 16, fontWeight: 500 }}>订单结算</span>
      </div>

      <div style={{ padding: 12 }}>
        <Card title="订单信息" style={{ marginBottom: 12 }} bodyStyle={{ padding: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ margin: 0, marginBottom: 4 }}>订单号：{order?.orderNo}</p>
              <p style={{ margin: 0, color: '#666', fontSize: 13 }}>
                物品：{order?.items.map((item) => item.categoryName).join('、')}
              </p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <p style={{ margin: 0, fontSize: 12, color: '#666' }}>结算金额</p>
              <p style={{ margin: 0, fontSize: 24, fontWeight: 600, color: '#1890ff' }}>
                {formatPrice(totalPrice)}
              </p>
            </div>
          </div>
        </Card>

        <Card title="结算方式" style={{ marginBottom: 12 }} bodyStyle={{ padding: 16 }}>
          <Radio.Group
            value={method}
            onChange={(e) => handleMethodChange(e.target.value)}
            style={{ width: '100%' }}
          >
            <Radio.Button value="cash" style={{ width: '50%', textAlign: 'center', marginBottom: 8 }}>
              现金
            </Radio.Button>
            <Radio.Button value="transfer" style={{ width: '50%', textAlign: 'center', marginBottom: 8 }}>
              转账
            </Radio.Button>
            <Radio.Button value="points" style={{ width: '50%', textAlign: 'center' }}>
              积分
            </Radio.Button>
            <Radio.Button value="mixed" style={{ width: '50%', textAlign: 'center' }}>
              混合支付
            </Radio.Button>
          </Radio.Group>

          {method === 'transfer' && (
            <div style={{ marginTop: 16 }}>
              <p style={{ marginBottom: 8 }}>转账账户：</p>
              <Input
                value={transferAccount}
                onChange={(e) => setTransferAccount(e.target.value)}
                placeholder="请输入转账账户号"
              />
            </div>
          )}

          {method === 'mixed' && (
            <div style={{ marginTop: 16 }}>
              <div style={{ marginBottom: 12 }}>
                <p style={{ marginBottom: 8 }}>现金金额（元）：</p>
                <InputNumber
                  style={{ width: '100%' }}
                  value={cashAmount}
                  onChange={(value) => setCashAmount(value || 0)}
                  min={0}
                  step={0.01}
                />
              </div>
              <div style={{ marginBottom: 12 }}>
                <p style={{ marginBottom: 8 }}>转账金额（元）：</p>
                <InputNumber
                  style={{ width: '100%' }}
                  value={transferAmount}
                  onChange={(value) => setTransferAmount(value || 0)}
                  min={0}
                  step={0.01}
                />
              </div>
              <div>
                <p style={{ marginBottom: 8 }}>转账账户：</p>
                <Input
                  value={transferAccount}
                  onChange={(e) => setTransferAccount(e.target.value)}
                  placeholder="请输入转账账户号"
                />
              </div>
            </div>
          )}

          {method === 'points' && (
            <div style={{ marginTop: 16 }}>
              <p style={{ marginBottom: 8 }}>使用积分（100积分=1元）：</p>
              <InputNumber
                style={{ width: '100%' }}
                value={pointsUsed}
                onChange={(value) => setPointsUsed(value || 0)}
                min={0}
                step={100}
              />
              <p style={{ marginTop: 8, fontSize: 12, color: '#666' }}>
                可抵扣：{formatPrice(pointsUsed / 100)}
              </p>
            </div>
          )}
        </Card>

        <Card title="发票申请" style={{ marginBottom: 12 }} bodyStyle={{ padding: 16 }}>
          <Checkbox checked={invoiceRequested} onChange={(e) => setInvoiceRequested(e.target.checked)}>
            需要开具发票
          </Checkbox>

          {invoiceRequested && (
            <div style={{ marginTop: 16 }}>
              <div style={{ marginBottom: 12 }}>
                <p style={{ marginBottom: 8 }}>发票类型：</p>
                <Radio.Group value={invoiceType} onChange={(e) => setInvoiceType(e.target.value)}>
                  <Radio value="personal">个人</Radio>
                  <Radio value="company">企业</Radio>
                </Radio.Group>
              </div>

              <div style={{ marginBottom: 12 }}>
                <p style={{ marginBottom: 8 }}>发票抬头：</p>
                <Input
                  value={invoiceTitle}
                  onChange={(e) => setInvoiceTitle(e.target.value)}
                  placeholder={invoiceType === 'personal' ? '请输入个人姓名' : '请输入企业名称'}
                />
              </div>

              {invoiceType === 'company' && (
                <div style={{ marginBottom: 12 }}>
                  <p style={{ marginBottom: 8 }}>税号：</p>
                  <Input
                    value={invoiceTaxNumber}
                    onChange={(e) => setInvoiceTaxNumber(e.target.value)}
                    placeholder="请输入纳税人识别号"
                  />
                </div>
              )}

              <div>
                <p style={{ marginBottom: 8 }}>接收邮箱：</p>
                <Input
                  value={invoiceEmail}
                  onChange={(e) => setInvoiceEmail(e.target.value)}
                  placeholder="请输入接收发票的邮箱"
                />
              </div>
            </div>
          )}
        </Card>

        <Card bodyStyle={{ padding: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 15 }}>应付金额</span>
            <span style={{ fontSize: 26, fontWeight: 600, color: '#1890ff' }}>
              {formatPrice(totalPrice)}
            </span>
          </div>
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
        <Button type="primary" size="large" block loading={loading} onClick={handleSettle}>
          确认结算
        </Button>
      </div>
    </div>
  );
};

export default OrderSettle;
