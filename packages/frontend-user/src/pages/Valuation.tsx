import React, { useState, useEffect } from 'react';
import {
  Card,
  Steps,
  Button,
  Form,
  Input,
  InputNumber,
  Checkbox,
  Radio,
  Typography,
  Space,
  Spin,
  message,
  Cascader,
} from 'antd';
import { ArrowLeftOutlined, ArrowRightOutlined } from '@ant-design/icons';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  getCategories,
  getAttributesByCategoryId,
  calculateValuation,
} from '@/api/valuation';
import type {
  Category,
  AttributeDefinition,
  ValuationResult,
} from '@/types';

const { Title, Text } = Typography;

const Valuation: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [attributes, setAttributes] = useState<AttributeDefinition[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');
  const [form] = Form.useForm();
  const [valuationResult, setValuationResult] = useState<ValuationResult | null>(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    const categoryId = searchParams.get('categoryId');
    if (categoryId) {
      setSelectedCategoryId(categoryId);
      fetchAttributes(categoryId);
    }
  }, [searchParams]);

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

  const fetchAttributes = async (categoryId: string) => {
    setLoading(true);
    try {
      const res = await getAttributesByCategoryId(categoryId);
      if (res.code === 0) {
        setAttributes(res.data || []);
      }
    } catch (error) {
      console.error('获取属性失败', error);
    } finally {
      setLoading(false);
    }
  };

  const buildCascaderOptions = (cats: Category[]): any[] => {
    return cats.map((cat) => ({
      value: cat.id,
      label: cat.name,
      children: cat.children ? buildCascaderOptions(cat.children) : undefined,
    }));
  };

  const findCategoryById = (cats: Category[], id: string): Category | null => {
    for (const cat of cats) {
      if (cat.id === id) return cat;
      if (cat.children) {
        const found = findCategoryById(cat.children, id);
        if (found) return found;
      }
    }
    return null;
  };

  const findCategoryPath = (cats: Category[], id: string, path: string[] = []): string[] => {
    for (const cat of cats) {
      const newPath = [...path, cat.id];
      if (cat.id === id) return newPath;
      if (cat.children) {
        const found = findCategoryPath(cat.children, id, newPath);
        if (found.length > 0) return found;
      }
    }
    return [];
  };

  const handleCategoryChange = (value: string[]) => {
    const categoryId = value[value.length - 1];
    setSelectedCategoryId(categoryId);
    fetchAttributes(categoryId);
  };

  const handleNext = () => {
    if (currentStep === 0) {
      if (!selectedCategoryId) {
        message.warning('请选择类目');
        return;
      }
      setCurrentStep(1);
    } else if (currentStep === 1) {
      form.validateFields().then(() => {
        handleSubmitValuation();
      });
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmitValuation = async () => {
    setLoading(true);
    try {
      const values = form.getFieldsValue();
      const res = await calculateValuation({
        categoryId: selectedCategoryId,
        attributes: values,
      });
      if (res.code === 0 && res.data) {
        setValuationResult(res.data);
        setCurrentStep(2);
      } else {
        message.error(res.message || '估价失败');
      }
    } catch (error) {
      message.error('估价失败，请稍后重试');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleMakeAppointment = () => {
    if (valuationResult) {
      navigate('/appointment', {
        state: {
          quoteId: valuationResult.quoteId,
          categoryId: valuationResult.categoryId,
          categoryName: valuationResult.categoryName,
          priceMin: valuationResult.priceMin,
          priceMax: valuationResult.priceMax,
          attributes: form.getFieldsValue(),
        },
      });
    }
  };

  const renderAttributeField = (attr: AttributeDefinition) => {
    const rules = attr.required ? [{ required: true, message: `请选择${attr.name}` }] : [];

    switch (attr.type) {
      case 'single_select':
        return (
          <Form.Item key={attr.id} name={attr.id} label={attr.name} rules={rules}>
            <Radio.Group>
              {attr.options?.map((opt) => (
                <Radio key={opt.value} value={opt.value}>
                  {opt.label}
                </Radio>
              ))}
            </Radio.Group>
          </Form.Item>
        );
      case 'multi_select':
        return (
          <Form.Item key={attr.id} name={attr.id} label={attr.name} rules={rules}>
            <Checkbox.Group>
              {attr.options?.map((opt) => (
                <Checkbox key={opt.value} value={opt.value}>
                  {opt.label}
                </Checkbox>
              ))}
            </Checkbox.Group>
          </Form.Item>
        );
      case 'number':
        return (
          <Form.Item key={attr.id} name={attr.id} label={attr.name} rules={rules}>
            <InputNumber style={{ width: '100%' }} placeholder={`请输入${attr.name}`} />
          </Form.Item>
        );
      case 'text':
        return (
          <Form.Item key={attr.id} name={attr.id} label={attr.name} rules={rules}>
            <Input placeholder={`请输入${attr.name}`} />
          </Form.Item>
        );
      case 'boolean':
        return (
          <Form.Item key={attr.id} name={attr.id} label={attr.name} rules={rules} valuePropName="checked">
            <Checkbox>{attr.name}</Checkbox>
          </Form.Item>
        );
      default:
        return null;
    }
  };

  const cascaderOptions = buildCascaderOptions(categories);
  const initialCascaderValue = selectedCategoryId
    ? findCategoryPath(categories, selectedCategoryId)
    : [];

  return (
    <div>
      <Card>
        <Title level={4}>在线估价</Title>
        <Steps
          current={currentStep}
          items={[
            { title: '选择类目', description: '选择您要回收的物品类目' },
            { title: '填写信息', description: '填写物品详细信息' },
            { title: '估价结果', description: '查看预估价格' },
          ]}
          style={{ marginBottom: 32 }}
        />

        <Spin spinning={loading}>
          {currentStep === 0 && (
            <div>
              <Title level={5}>选择回收类目</Title>
              <Cascader
                style={{ width: '100%', maxWidth: 400 }}
                options={cascaderOptions}
                placeholder="请选择类目"
                onChange={handleCategoryChange}
                defaultValue={initialCascaderValue.length > 0 ? initialCascaderValue : undefined}
                size="large"
              />
              {selectedCategoryId && (
                <div style={{ marginTop: 16 }}>
                  <Text type="secondary">
                    已选择：{findCategoryById(categories, selectedCategoryId)?.name}
                  </Text>
                </div>
              )}
            </div>
          )}

          {currentStep === 1 && (
            <Form form={form} layout="vertical">
              <Title level={5}>物品信息</Title>
              {attributes.length > 0 ? (
                attributes
                  .sort((a, b) => a.sort - b.sort)
                  .map((attr) => renderAttributeField(attr))
              ) : (
                <Text type="secondary">该类目暂无属性配置</Text>
              )}
            </Form>
          )}

          {currentStep === 2 && valuationResult && (
            <div>
              <Title level={5}>估价结果</Title>
              <Card style={{ background: '#f6ffed', borderColor: '#b7eb8f', marginBottom: 24 }}>
                <div style={{ textAlign: 'center', padding: '24px 0' }}>
                  <Text type="secondary">预估回收价</Text>
                  <div style={{ fontSize: 36, fontWeight: 'bold', color: '#52c41a', margin: '8px 0' }}>
                    ¥{valuationResult.priceMin} - ¥{valuationResult.priceMax}
                  </div>
                  <Text type="secondary">建议价：¥{valuationResult.priceSuggested}</Text>
                </div>
              </Card>

              <Space direction="vertical" style={{ width: '100%' }} size="large">
                <Card title="行情趋势" size="small">
                  <Text>
                    当前市场行情：
                    <Text
                      type={
                        valuationResult.marketTrend === 'up'
                          ? 'success'
                          : valuationResult.marketTrend === 'down'
                          ? 'danger'
                          : 'secondary'
                      }
                      strong
                    >
                      {valuationResult.marketTrend === 'up'
                        ? '📈 上涨'
                        : valuationResult.marketTrend === 'down'
                        ? '📉 下跌'
                        : '➡️ 稳定'}
                    </Text>
                    {'  '}
                    变化幅度：{valuationResult.marketChange}%
                  </Text>
                </Card>

                <Card title="估价因子" size="small">
                  {valuationResult.valuationFactors.map((factor, index) => (
                    <div
                      key={index}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        padding: '8px 0',
                        borderBottom: index < valuationResult.valuationFactors.length - 1 ? '1px solid #f0f0f0' : 'none',
                      }}
                    >
                      <span>{factor.name}</span>
                      <span
                        style={{
                          color:
                            factor.impact === 'positive'
                              ? '#52c41a'
                              : factor.impact === 'negative'
                              ? '#ff4d4f'
                              : '#999',
                        }}
                      >
                        {factor.description}
                      </span>
                    </div>
                  ))}
                </Card>
              </Space>
            </div>
          )}
        </Spin>

        <div style={{ marginTop: 32, display: 'flex', justifyContent: 'space-between' }}>
          <Button onClick={handlePrev} disabled={currentStep === 0} icon={<ArrowLeftOutlined />}>
            上一步
          </Button>
          {currentStep < 2 && (
            <Button type="primary" onClick={handleNext} icon={<ArrowRightOutlined />}>
              {currentStep === 1 ? '立即估价' : '下一步'}
            </Button>
          )}
          {currentStep === 2 && (
            <Button type="primary" onClick={handleMakeAppointment}>
              预约回收
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
};

export default Valuation;
