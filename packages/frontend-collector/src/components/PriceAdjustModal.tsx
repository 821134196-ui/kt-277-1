import React, { useState, useEffect } from 'react';
import { Modal, Form, Input, InputNumber, message } from 'antd';
import type { OrderItem } from '@/types';
import { adjustPrice } from '@/api/order';
import { COLLECTOR_ID } from '@/utils';

interface PriceAdjustModalProps {
  open: boolean;
  orderId: string;
  orderItem: OrderItem | null;
  onClose: () => void;
  onSuccess: () => void;
}

const PriceAdjustModal: React.FC<PriceAdjustModalProps> = ({
  open,
  orderId,
  orderItem,
  onClose,
  onSuccess,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open && orderItem) {
      form.setFieldsValue({
        newPrice: orderItem.onSitePrice || orderItem.estimatedPriceMax,
        reason: '',
      });
    }
  }, [open, orderItem, form]);

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      await adjustPrice({
        orderId,
        collectorId: COLLECTOR_ID,
        orderItemId: orderItem?.id,
        newPrice: values.newPrice,
        reason: values.reason,
      });

      message.success('价格调整成功');
      onSuccess();
      onClose();
    } catch (error) {
      console.error('调价失败:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title="调整价格"
      open={open}
      onOk={handleOk}
      onCancel={onClose}
      confirmLoading={loading}
      okText="确认调整"
      cancelText="取消"
    >
      <Form form={form} layout="vertical">
        {orderItem && (
          <div style={{ marginBottom: 16, padding: 12, background: '#f5f5f5', borderRadius: 8 }}>
            <div style={{ marginBottom: 8 }}>
              <span style={{ color: '#666' }}>物品：</span>
              <span>{orderItem.categoryName}</span>
            </div>
            <div style={{ marginBottom: 8 }}>
              <span style={{ color: '#666' }}>预估价格：</span>
              <span>¥{orderItem.estimatedPriceMin} - ¥{orderItem.estimatedPriceMax}</span>
            </div>
            <div>
              <span style={{ color: '#666' }}>当前价格：</span>
              <span style={{ color: '#1890ff', fontWeight: 500 }}>
                ¥{orderItem.onSitePrice || orderItem.estimatedPriceMax}
              </span>
            </div>
          </div>
        )}

        <Form.Item
          name="newPrice"
          label="调整后价格（元）"
          rules={[
            { required: true, message: '请输入调整后的价格' },
            { type: 'number', min: 0, message: '价格不能为负数' },
          ]}
        >
          <InputNumber style={{ width: '100%' }} placeholder="请输入价格" min={0} step={0.01} />
        </Form.Item>

        <Form.Item
          name="reason"
          label="调价理由"
          rules={[
            { required: true, message: '请填写调价理由' },
            { min: 5, message: '调价理由至少5个字' },
          ]}
        >
          <Input.TextArea rows={4} placeholder="请详细说明价格调整的原因..." maxLength={200} showCount />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default PriceAdjustModal;
