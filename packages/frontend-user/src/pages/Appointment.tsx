import React, { useState, useEffect } from 'react';
import {
  Card,
  Form,
  Input,
  Select,
  Radio,
  DatePicker,
  TimePicker,
  Button,
  Steps,
  message,
  Spin,
  Typography,
  Space,
  Descriptions,
  Result,
} from 'antd';
import { ArrowLeftOutlined, ArrowRightOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import dayjs, { Dayjs } from 'dayjs';
import { createAppointment, getSlots } from '@/api/booking';
import { getCategories } from '@/api/valuation';
import { MOCK_USER_ID } from '@/utils/constants';
import type { Category, AppointmentSlot, AppointmentType } from '@/types';
import type { RadioChangeEvent } from 'antd';

const { Title, Text } = Typography;
const { RangePicker } = TimePicker;

interface LocationState {
  quoteId?: string;
  categoryId?: string;
  categoryName?: string;
  priceMin?: number;
  priceMax?: number;
  attributes?: Record<string, any>;
}

const Appointment: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as LocationState;

  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form] = Form.useForm();
  const [categories, setCategories] = useState<Category[]>([]);
  const [slots, setSlots] = useState<AppointmentSlot[]>([]);
  const [appointmentType, setAppointmentType] = useState<AppointmentType>('home_pickup');
  const [selectedDate, setSelectedDate] = useState<Dayjs | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<AppointmentSlot | null>(null);
  const [appointmentId, setAppointmentId] = useState<string>('');

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    if (state?.categoryId) {
      form.setFieldsValue({
        categoryId: state.categoryId,
      });
    }
  }, [state, form]);

  const fetchCategories = async () => {
    try {
      const res = await getCategories();
      if (res.code === 0) {
        setCategories(res.data || []);
      }
    } catch (error) {
      console.error('获取类目失败', error);
    }
  };

  const fetchSlots = async (date: string) => {
    setLoading(true);
    try {
      const res = await getSlots(date);
      if (res.code === 0) {
        setSlots(res.data || []);
      }
    } catch (error) {
      console.error('获取时段失败', error);
    } finally {
      setLoading(false);
    }
  };

  const buildCategoryOptions = (cats: Category[]): { label: string; value: string }[] => {
    const options: { label: string; value: string }[] = [];
    const traverse = (catList: Category[], prefix = '') => {
      catList.forEach((cat) => {
        if (!cat.children || cat.children.length === 0) {
          options.push({
            label: prefix + cat.name,
            value: cat.id,
          });
        }
        if (cat.children) {
          traverse(cat.children, prefix + cat.name + ' / ');
        }
      });
    };
    traverse(cats);
    return options;
  };

  const handleTypeChange = (e: RadioChangeEvent) => {
    setAppointmentType(e.target.value);
  };

  const handleDateChange = (date: Dayjs | null) => {
    setSelectedDate(date);
    setSelectedSlot(null);
    if (date) {
      fetchSlots(date.format('YYYY-MM-DD'));
    }
  };

  const handleSlotSelect = (slot: AppointmentSlot) => {
    if (slot.booked >= slot.capacity) {
      return;
    }
    setSelectedSlot(slot);
  };

  const handleNext = () => {
    if (currentStep === 0) {
      form.validateFields(['categoryId']).then(() => {
        setCurrentStep(1);
      });
    } else if (currentStep === 1) {
      if (!selectedSlot) {
        message.warning('请选择预约时段');
        return;
      }
      setCurrentStep(2);
    } else if (currentStep === 2) {
      const fieldsToValidate = ['contactName', 'contactPhone'];
      if (appointmentType === 'home_pickup') {
        fieldsToValidate.push('province', 'city', 'district', 'detail');
      }
      form.validateFields(fieldsToValidate).then(() => {
        handleSubmit();
      });
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const values = form.getFieldsValue();
      const items = [
        {
          quoteId: state?.quoteId || '',
          categoryId: values.categoryId,
          categoryName: state?.categoryName || values.categoryId,
          attributes: state?.attributes || {},
          estimatedPriceMin: state?.priceMin || 0,
          estimatedPriceMax: state?.priceMax || 0,
          quantity: 1,
        },
      ];

      const address =
        appointmentType === 'home_pickup'
          ? {
              province: values.province,
              city: values.city,
              district: values.district,
              detail: values.detail,
            }
          : undefined;

      const res = await createAppointment({
        userId: MOCK_USER_ID,
        type: appointmentType,
        categoryId: values.categoryId,
        items,
        address,
        contactName: values.contactName,
        contactPhone: values.contactPhone,
        slotDate: selectedDate?.format('YYYY-MM-DD') || '',
        slotStartTime: selectedSlot?.startTime || '',
        slotEndTime: selectedSlot?.endTime || '',
        storeId: appointmentType === 'store_dropoff' ? values.storeId : undefined,
        estimatedPriceMin: state?.priceMin || 0,
        estimatedPriceMax: state?.priceMax || 0,
        remark: values.remark,
      });

      if (res.code === 0 && res.data) {
        setAppointmentId(res.data.id);
        setCurrentStep(3);
      } else {
        message.error(res.message || '预约失败');
      }
    } catch (error) {
      message.error('预约失败，请稍后重试');
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  const categoryOptions = buildCategoryOptions(categories);

  return (
    <div>
      <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)} style={{ marginBottom: 16 }}>
        返回
      </Button>

      <Card>
        <Title level={4}>预约回收</Title>

        <Steps
          current={currentStep}
          items={[
            { title: '选择物品', description: '选择回收物品' },
            { title: '选择时间', description: '选择预约时间' },
            { title: '填写信息', description: '填写联系方式' },
            { title: '预约完成', description: '预约成功' },
          ]}
          style={{ marginBottom: 32 }}
        />

        {currentStep < 3 && (
          <div>
            {currentStep === 0 && (
              <Form form={form} layout="vertical">
                <Form.Item
                  name="categoryId"
                  label="回收物品"
                  rules={[{ required: true, message: '请选择回收物品' }]}
                >
                  <Select
                    placeholder="请选择回收物品类目"
                    options={categoryOptions}
                    showSearch
                    optionFilterProp="label"
                  />
                </Form.Item>
                {state?.categoryName && (
                  <div style={{ marginBottom: 16 }}>
                    <Text type="secondary">估价结果：</Text>
                    <Text strong style={{ color: '#52c41a' }}>
                      ¥{state.priceMin} - ¥{state.priceMax}
                    </Text>
                  </div>
                )}
              </Form>
            )}

            {currentStep === 1 && (
              <div>
                <Form layout="vertical">
                  <Form.Item label="预约类型" required>
                    <Radio.Group value={appointmentType} onChange={handleTypeChange}>
                      <Radio.Button value="home_pickup">🚚 上门取件</Radio.Button>
                      <Radio.Button value="store_dropoff">🏪 到店寄件</Radio.Button>
                      <Radio.Button value="mail_in">📦 邮寄</Radio.Button>
                    </Radio.Group>
                  </Form.Item>
                </Form>

                <Form layout="vertical">
                  <Form.Item label="预约日期" required>
                    <DatePicker
                      style={{ width: '100%' }}
                      value={selectedDate}
                      onChange={handleDateChange}
                      disabledDate={(current) => current && current < dayjs().startOf('day')}
                      placeholder="请选择日期"
                    />
                  </Form.Item>
                </Form>

                {selectedDate && (
                  <div>
                    <Text strong>可选时段：</Text>
                    <Spin spinning={loading}>
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
                          gap: 12,
                          marginTop: 12,
                        }}
                      >
                        {slots.length > 0 ? (
                          slots.map((slot, index) => {
                            const isFull = slot.booked >= slot.capacity;
                            const isSelected =
                              selectedSlot?.startTime === slot.startTime &&
                              selectedSlot?.endTime === slot.endTime;
                            return (
                              <Card
                                key={index}
                                size="small"
                                hoverable={!isFull}
                                onClick={() => !isFull && handleSlotSelect(slot)}
                                style={{
                                  textAlign: 'center',
                                  cursor: isFull ? 'not-allowed' : 'pointer',
                                  borderColor: isSelected ? '#52c41a' : undefined,
                                  background: isSelected ? '#f6ffed' : isFull ? '#f5f5f5' : undefined,
                                  opacity: isFull ? 0.6 : 1,
                                }}
                              >
                                <div style={{ fontWeight: 500 }}>
                                  {slot.startTime} - {slot.endTime}
                                </div>
                                <div style={{ fontSize: 12, color: isFull ? '#ff4d4f' : '#52c41a' }}>
                                  {isFull ? '已满' : `剩余 ${slot.capacity - slot.booked} 个名额`}
                                </div>
                              </Card>
                            );
                          })
                        ) : (
                          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '24px 0', color: '#999' }}>
                            该日期暂无可用时段
                          </div>
                        )}
                      </div>
                    </Spin>
                  </div>
                )}
              </div>
            )}

            {currentStep === 2 && (
              <Form form={form} layout="vertical">
                <Title level={5}>联系信息</Title>
                <Form.Item
                  name="contactName"
                  label="联系人姓名"
                  rules={[{ required: true, message: '请输入联系人姓名' }]}
                >
                  <Input placeholder="请输入您的姓名" />
                </Form.Item>
                <Form.Item
                  name="contactPhone"
                  label="联系电话"
                  rules={[
                    { required: true, message: '请输入联系电话' },
                    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码' },
                  ]}
                >
                  <Input placeholder="请输入手机号码" maxLength={11} />
                </Form.Item>

                {appointmentType === 'home_pickup' && (
                  <>
                    <Title level={5} style={{ marginTop: 16 }}>
                      取件地址
                    </Title>
                    <Space.Compact style={{ width: '100%' }}>
                      <Form.Item
                        name="province"
                        rules={[{ required: true, message: '请输入省份' }]}
                        style={{ flex: 1 }}
                      >
                        <Input placeholder="省份" />
                      </Form.Item>
                      <Form.Item
                        name="city"
                        rules={[{ required: true, message: '请输入城市' }]}
                        style={{ flex: 1 }}
                      >
                        <Input placeholder="城市" />
                      </Form.Item>
                      <Form.Item
                        name="district"
                        rules={[{ required: true, message: '请输入区县' }]}
                        style={{ flex: 1 }}
                      >
                        <Input placeholder="区县" />
                      </Form.Item>
                    </Space.Compact>
                    <Form.Item
                      name="detail"
                      label="详细地址"
                      rules={[{ required: true, message: '请输入详细地址' }]}
                    >
                      <Input.TextArea rows={3} placeholder="请输入详细地址（街道、门牌号等）" />
                    </Form.Item>
                  </>
                )}

                <Form.Item name="remark" label="备注">
                  <Input.TextArea rows={3} placeholder="选填，如有特殊需求请在此说明" />
                </Form.Item>
              </Form>
            )}

            <div style={{ marginTop: 32, display: 'flex', justifyContent: 'space-between' }}>
              <Button onClick={handlePrev} disabled={currentStep === 0} icon={<ArrowLeftOutlined />}>
                上一步
              </Button>
              <Button type="primary" onClick={handleNext} loading={submitting} icon={<ArrowRightOutlined />}>
                {currentStep === 2 ? '提交预约' : '下一步'}
              </Button>
            </div>
          </div>
        )}

        {currentStep === 3 && (
          <Result
            status="success"
            title="预约成功"
            subTitle={`我们将在预约时段上门取件，请保持电话畅通。预约单号：${appointmentId}`}
            extra={[
              <Button type="primary" key="order" onClick={() => navigate('/orders')}>
                查看订单
              </Button>,
              <Button key="home" onClick={() => navigate('/')}>
                返回首页
              </Button>,
            ]}
          />
        )}
      </Card>
    </div>
  );
};

export default Appointment;
