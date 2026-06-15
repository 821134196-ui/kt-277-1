import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Card,
  Button,
  Form,
  Input,
  Radio,
  Upload,
  message,
  Steps,
  Row,
  Col,
  Divider,
  Space,
  Modal,
  InputNumber,
} from 'antd';
import {
  ArrowLeftOutlined,
  CameraOutlined,
  EditOutlined,
  CalculatorOutlined,
} from '@ant-design/icons';
import { getOrderById, submitInspection, adjustPrice, weighOrder } from '@/api/order';
import { COLLECTOR_ID, formatPrice, itemConditionMap, functionalStatusMap } from '@/utils';
import type { Order, OrderItem, ItemCondition, FunctionalStatus, ItemInspection } from '@/types';
import PriceAdjustModal from '@/components/PriceAdjustModal';
import WeighModal from '@/components/WeighModal';

const { Step } = Steps;
const { TextArea } = Input;

const OrderInspect: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const [itemInspections, setItemInspections] = useState<ItemInspection[]>([]);
  const [overallCondition, setOverallCondition] = useState<ItemCondition>('good');
  const [notes, setNotes] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);

  const [priceModalVisible, setPriceModalVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState<OrderItem | null>(null);
  const [weighModalVisible, setWeighModalVisible] = useState(false);
  const [weighItem, setWeighItem] = useState<OrderItem | null>(null);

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
      
      const inspections: ItemInspection[] = data.items.map((item) => ({
        orderItemId: item.id,
        condition: (item.condition as ItemCondition) || 'good',
        functionalStatus: 'working',
        notes: item.inspectionNotes || '',
        photos: [],
      }));
      setItemInspections(inspections);
    } catch (error) {
      console.error('加载订单失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    { title: '整体评估', description: '整体成色评估' },
    { title: '物品核验', description: '逐件核验物品' },
    { title: '价格调整', description: '复核调价' },
    { title: '称重记录', description: '称重计价' },
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleItemConditionChange = (itemId: string, condition: ItemCondition) => {
    setItemInspections((prev) =>
      prev.map((item) =>
        item.orderItemId === itemId ? { ...item, condition } : item
      )
    );
  };

  const handleItemFunctionalChange = (itemId: string, functionalStatus: FunctionalStatus) => {
    setItemInspections((prev) =>
      prev.map((item) =>
        item.orderItemId === itemId ? { ...item, functionalStatus } : item
      )
    );
  };

  const handleItemNotesChange = (itemId: string, notes: string) => {
    setItemInspections((prev) =>
      prev.map((item) =>
        item.orderItemId === itemId ? { ...item, notes } : item
      )
    );
  };

  const handleAdjustPrice = (item: OrderItem) => {
    setSelectedItem(item);
    setPriceModalVisible(true);
  };

  const handleWeigh = (item: OrderItem) => {
    setWeighItem(item);
    setWeighModalVisible(true);
  };

  const handlePriceAdjustSuccess = () => {
    loadOrder();
  };

  const handleWeighSuccess = () => {
    loadOrder();
  };

  const handleSubmit = async () => {
    if (!id) return;
    
    try {
      setLoading(true);
      await submitInspection({
        orderId: id,
        collectorId: COLLECTOR_ID,
        overallCondition,
        notes,
        photos,
        itemInspections,
      });
      message.success('核验结果已提交');
      navigate(`/orders/${id}`);
    } catch (error) {
      console.error('提交核验失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmPrice = async () => {
    if (!signName.trim()) {
      message.warning('请输入用户签名');
      return;
    }
    try {
      setLoading(true);
      const { confirmPrice } = await import('@/api/order');
      await confirmPrice(id!, signName.trim());
      message.success('价格确认成功');
      setConfirmModalVisible(false);
      navigate(`/orders/${id}/settle`);
    } catch (error) {
      console.error('价格确认失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderOverallStep = () => (
    <Card title="整体成色评估" bodyStyle={{ padding: 16 }}>
      <div style={{ marginBottom: 20 }}>
        <p style={{ marginBottom: 12, fontWeight: 500 }}>整体成色：</p>
        <Radio.Group
          value={overallCondition}
          onChange={(e) => setOverallCondition(e.target.value)}
          style={{ width: '100%' }}
        >
          <Row gutter={[8, 8]}>
            {(['excellent', 'good', 'fair', 'poor'] as ItemCondition[]).map((condition) => (
              <Col span={12} key={condition}>
                <Radio.Button value={condition} style={{ width: '100%', textAlign: 'center' }}>
                  {itemConditionMap[condition]}
                </Radio.Button>
              </Col>
            ))}
          </Row>
        </Radio.Group>
      </div>

      <div style={{ marginBottom: 20 }}>
        <p style={{ marginBottom: 12, fontWeight: 500 }}>现场照片：</p>
        <Upload
          listType="picture-card"
          multiple
          beforeUpload={() => false}
          onRemove={(file) => {
            setPhotos(photos.filter((_, i) => i !== photos.indexOf(file.uid as string)));
          }}
          onChange={(info) => {
            if (info.fileList) {
              const newPhotos = info.fileList.map((f) => f.uid || f.name || '');
              setPhotos(newPhotos);
            }
          }}
        >
          <div>
            <CameraOutlined style={{ fontSize: 24 }} />
            <div style={{ marginTop: 8 }}>拍照</div>
          </div>
        </Upload>
      </div>

      <div>
        <p style={{ marginBottom: 12, fontWeight: 500 }}>备注说明：</p>
        <TextArea
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="请输入整体备注说明..."
        />
      </div>
    </Card>
  );

  const renderItemsStep = () => (
    <div>
      {order?.items.map((item, index) => {
        const inspection = itemInspections.find((i) => i.orderItemId === item.id);
        return (
          <Card
            key={item.id}
            title={`物品 ${index + 1}：${item.categoryName}`}
            style={{ marginBottom: 12 }}
            bodyStyle={{ padding: 16 }}
          >
            <div style={{ marginBottom: 16 }}>
              <p style={{ marginBottom: 8, fontWeight: 500 }}>成色评估：</p>
              <Radio.Group
                value={inspection?.condition || 'good'}
                onChange={(e) => handleItemConditionChange(item.id, e.target.value)}
                style={{ width: '100%' }}
              >
                <Row gutter={[8, 8]}>
                  {(['excellent', 'good', 'fair', 'poor'] as ItemCondition[]).map((condition) => (
                    <Col span={12} key={condition}>
                      <Radio.Button value={condition} style={{ width: '100%', textAlign: 'center' }}>
                        {itemConditionMap[condition]}
                      </Radio.Button>
                    </Col>
                  ))}
                </Row>
              </Radio.Group>
            </div>

            <div style={{ marginBottom: 16 }}>
              <p style={{ marginBottom: 8, fontWeight: 500 }}>功能状态：</p>
              <Radio.Group
                value={inspection?.functionalStatus || 'working'}
                onChange={(e) => handleItemFunctionalChange(item.id, e.target.value)}
                style={{ width: '100%' }}
              >
                <Row gutter={[8, 8]}>
                  {(['working', 'partially_working', 'not_working'] as FunctionalStatus[]).map((status) => (
                    <Col span={8} key={status}>
                      <Radio.Button value={status} style={{ width: '100%', textAlign: 'center', fontSize: 12 }}>
                        {functionalStatusMap[status]}
                      </Radio.Button>
                    </Col>
                  ))}
                </Row>
              </Radio.Group>
            </div>

            <div style={{ marginBottom: 16 }}>
              <p style={{ marginBottom: 8, fontWeight: 500 }}>物品照片：</p>
              <Upload
                listType="picture-card"
                multiple
                beforeUpload={() => false}
              >
                <div>
                  <CameraOutlined style={{ fontSize: 20 }} />
                  <div style={{ marginTop: 4, fontSize: 12 }}>拍照</div>
                </div>
              </Upload>
            </div>

            <div>
              <p style={{ marginBottom: 8, fontWeight: 500 }}>核验备注：</p>
              <TextArea
                rows={2}
                value={inspection?.notes || ''}
                onChange={(e) => handleItemNotesChange(item.id, e.target.value)}
                placeholder="请输入物品核验备注..."
              />
            </div>

            <Divider />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ color: '#666', fontSize: 13 }}>预估：</span>
                <span style={{ fontSize: 13 }}>
                  {formatPrice(item.estimatedPriceMin)} - {formatPrice(item.estimatedPriceMax)}
                </span>
              </div>
              <div>
                <span style={{ color: '#1890ff', fontSize: 18, fontWeight: 600 }}>
                  {formatPrice(item.onSitePrice || item.estimatedPriceMax)}
                </span>
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );

  const renderPriceStep = () => (
    <div>
      <Card title="价格复核" style={{ marginBottom: 12 }} bodyStyle={{ padding: 16 }}>
        <p style={{ marginBottom: 12, color: '#666' }}>
          请根据现场实际情况调整价格，调整价格必须填写理由。
        </p>
      </Card>

      {order?.items.map((item, index) => (
        <Card
          key={item.id}
          title={`物品 ${index + 1}：${item.categoryName}`}
          style={{ marginBottom: 12 }}
          bodyStyle={{ padding: 16 }}
          extra={
            <Button
              type="primary"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleAdjustPrice(item)}
            >
              调价
            </Button>
          }
        >
          <Row gutter={16}>
            <Col span={12}>
              <p style={{ marginBottom: 4, color: '#666', fontSize: 12 }}>预估价格</p>
              <p style={{ fontSize: 14 }}>
                {formatPrice(item.estimatedPriceMin)} - {formatPrice(item.estimatedPriceMax)}
              </p>
            </Col>
            <Col span={12}>
              <p style={{ marginBottom: 4, color: '#666', fontSize: 12 }}>现场估价</p>
              <p style={{ fontSize: 18, fontWeight: 600, color: '#1890ff' }}>
                {formatPrice(item.onSitePrice || item.estimatedPriceMax)}
              </p>
            </Col>
          </Row>
          {item.priceAdjusted && (
            <div style={{ marginTop: 8, padding: 8, background: '#fff7e6', borderRadius: 4 }}>
              <p style={{ margin: 0, fontSize: 12, color: '#fa8c16' }}>
                调价理由：{item.priceAdjustmentReason}
              </p>
            </div>
          )}
        </Card>
      ))}

      <Card style={{ marginTop: 12 }} bodyStyle={{ padding: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontWeight: 500 }}>总价</span>
          <span style={{ fontSize: 22, fontWeight: 600, color: '#1890ff' }}>
            {formatPrice(order?.finalPrice || order?.totalPrice || 0)}
          </span>
        </div>
      </Card>
    </div>
  );

  const renderWeighStep = () => (
    <div>
      <Card title="称重记录" style={{ marginBottom: 12 }} bodyStyle={{ padding: 16 }}>
        <p style={{ marginBottom: 12, color: '#666' }}>
          对于按重量计价的物品，请进行称重记录。
        </p>
      </Card>

      {order?.items.map((item, index) => (
        <Card
          key={item.id}
          title={`物品 ${index + 1}：${item.categoryName}`}
          style={{ marginBottom: 12 }}
          bodyStyle={{ padding: 16 }}
          extra={
            <Button
              type="primary"
              size="small"
              icon={<CalculatorOutlined />}
              onClick={() => handleWeigh(item)}
            >
              称重
            </Button>
          }
        >
          {item.weight ? (
            <Row gutter={16}>
              <Col span={12}>
                <p style={{ marginBottom: 4, color: '#666', fontSize: 12 }}>重量</p>
                <p style={{ fontSize: 16, fontWeight: 500 }}>{item.weight} kg</p>
              </Col>
              <Col span={12}>
                <p style={{ marginBottom: 4, color: '#666', fontSize: 12 }}>计价</p>
                <p style={{ fontSize: 16, fontWeight: 500, color: '#1890ff' }}>
                  {formatPrice(item.onSitePrice || 0)}
                </p>
              </Col>
            </Row>
          ) : (
            <p style={{ color: '#999', fontSize: 13 }}>暂无称重记录</p>
          )}
        </Card>
      ))}
    </div>
  );

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return renderOverallStep();
      case 1:
        return renderItemsStep();
      case 2:
        return renderPriceStep();
      case 3:
        return renderWeighStep();
      default:
        return null;
    }
  };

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
        <span style={{ fontSize: 16, fontWeight: 500 }}>现场核验</span>
      </div>

      <div style={{ padding: 12, background: '#fff' }}>
        <Steps current={currentStep} size="small" items={steps} />
      </div>

      <div style={{ padding: 12 }}>
        {renderStepContent()}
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
          display: 'flex',
          gap: 12,
        }}
      >
        {currentStep > 0 && (
          <Button size="large" style={{ flex: 1 }} onClick={handlePrev}>
            上一步
          </Button>
        )}
        {currentStep < steps.length - 1 ? (
          <Button type="primary" size="large" style={{ flex: 1 }} onClick={handleNext}>
            下一步
          </Button>
        ) : (
          <Button
            type="primary"
            size="large"
            style={{ flex: 1 }}
            onClick={() => setConfirmModalVisible(true)}
            loading={loading}
          >
            完成核验并确认价格
          </Button>
        )}
      </div>

      <PriceAdjustModal
        open={priceModalVisible}
        orderId={id || ''}
        orderItem={selectedItem}
        onClose={() => setPriceModalVisible(false)}
        onSuccess={handlePriceAdjustSuccess}
      />

      <WeighModal
        open={weighModalVisible}
        orderId={id || ''}
        orderItem={weighItem}
        onClose={() => setWeighModalVisible(false)}
        onSuccess={handleWeighSuccess}
      />

      <Modal
        title="用户确认价格"
        open={confirmModalVisible}
        onOk={handleConfirmPrice}
        onCancel={() => setConfirmModalVisible(false)}
        okText="确认提交"
        cancelText="取消"
      >
        <div style={{ marginBottom: 12, textAlign: 'center' }}>
          <p style={{ marginBottom: 8, color: '#666' }}>最终价格：</p>
          <p style={{ fontSize: 28, fontWeight: 600, color: '#1890ff', margin: 0 }}>
            {formatPrice(order?.finalPrice || order?.totalPrice || 0)}
          </p>
        </div>
        <div style={{ marginBottom: 12 }}>
          <p style={{ marginBottom: 8 }}>请用户输入签名确认：</p>
          <Input
            value={signName}
            onChange={(e) => setSignName(e.target.value)}
            placeholder="请用户输入姓名"
          />
        </div>
        <p style={{ fontSize: 12, color: '#999' }}>
          确认后价格将不可再修改，请确保用户已确认最终价格。
        </p>
      </Modal>
    </div>
  );
};

export default OrderInspect;
