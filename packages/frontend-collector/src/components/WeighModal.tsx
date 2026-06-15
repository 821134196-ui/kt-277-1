import React, { useState, useEffect } from 'react';
import { Modal, Form, Input, InputNumber, Select, message } from 'antd';
import type { OrderItem } from '@/types';
import { weighOrder } from '@/api/order';
import { COLLECTOR_ID } from '@/utils';

interface WeighModalProps {
  open: boolean;
  orderId: string;
  orderItem: OrderItem | null;
  onClose: () => void;
  onSuccess: () => void;
}

const WeighModal: React.FC<WeighModalProps> = ({
  open,
  orderId,
  orderItem,
  onClose,
  onSuccess,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [totalPrice, setTotalPrice] = useState(0);

  useEffect(() => {
    if (open) {
      form.resetFields();
      setTotalPrice(0);
    }
  }, [open, form]);

  useEffect(() => {
    const weight = form.getFieldValue('weight');
    const pricePerUnit = form.getFieldValue('pricePerUnit');
    if (weight && pricePerUnit) {
      setTotalPrice(Number((weight * pricePerUnit).toFixed(2)));
    } else {
      setTotalPrice(0);
    }
  }, [form]);

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      await weighOrder({
        orderId,
        collectorId: COLLECTOR_ID,
        orderItemId: orderItem?.id,
        weight: values.weight,
        unit: values.unit,
        pricePerUnit: values.pricePerUnit,
      });

      message.success('称重记录已保存');
      onSuccess();
      onClose();
    } catch (error) {
      console.error('称重失败:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title="称重记录"
      open={open}
      onOk={handleOk}
      onCancel={onClose}
      confirmLoading={loading}
      okText="确认保存"
      cancelText="取消"
    >
      <Form form={form} layout="vertical">
        {orderItem && (
          <div style={{ marginBottom: 16, padding: 12, background: '#f5f5f5', borderRadius: 8 }}>
            <div>
              <span style={{ color: '#666' }}>物品：</span>
              <span>{orderItem.categoryName}</span>
            </div>
          </div>
        )}

        <Form.Item
          name="weight"
          label="重量"
          rules={[
            { required: true, message: '请输入重量' },
            { type: 'number', min: 0, message: '重量不能为负数' },
          ]}
        >
          <InputNumber style={{ width: '100%' }} placeholder="请输入重量" min={0} step={0.01} />
        </Form.Item>

        <Form.Item
          name="unit"
          label="单位"
          rules={[{ required: true, message: '请选择单位' }]}
          initialValue="kg"
        >
          <Select>
            <Select.Option value="kg">千克 (kg)</Select.Option>
            <Select.Option value="g">克 (g)</Select.Option>
            <Select.Option value="ton">吨</Select.Option>
          </Select>
        </Form.Item>

        <Form.Item
          name="pricePerUnit"
          label="单价（元/单位）"
          rules={[
            { required: true, message: '请输入单价' },
            { type: 'number', min: 0, message: '单价不能为负数' },
          ]}
        >
          <InputNumber style={{ width: '100%' }} placeholder="请输入单价" min={0} step={0.01} />
        </Form.Item>

        <div style={{ padding: 12, background: '#e6f7ff', borderRadius: 8, textAlign: 'center' }}>
          <span style={{ color: '#666' }}>总价：</span>
          <span style={{ fontSize: 20, fontWeight: 600, color: '#1890ff' }}>
            ¥{totalPrice.toFixed(2)}
          </span>
        </div>
      </Form>
    </Modal>
  );
};

export default WeighModal;
