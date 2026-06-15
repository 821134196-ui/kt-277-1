import React, { useState, useEffect } from 'react';
import { Card, Typography, Button, Spin, message, Space, Tag, Descriptions } from 'antd';
import { ArrowLeftOutlined, CalendarOutlined } from '@ant-design/icons';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { getValuationByQuoteId } from '@/api/valuation';
import type { ValuationResult } from '@/types';

const { Title, Text } = Typography;

const ValuationResult: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ValuationResult | null>(null);

  const quoteId = searchParams.get('quoteId');

  useEffect(() => {
    if (quoteId) {
      fetchValuationResult(quoteId);
    }
  }, [quoteId]);

  const fetchValuationResult = async (id: string) => {
    setLoading(true);
    try {
      const res = await getValuationByQuoteId(id);
      if (res.code === 0 && res.data) {
        setResult(res.data);
      } else {
        message.error(res.message || '获取估价结果失败');
      }
    } catch (error) {
      message.error('获取估价结果失败，请稍后重试');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleMakeAppointment = () => {
    if (result) {
      navigate('/appointment', {
        state: {
          quoteId: result.quoteId,
          categoryId: result.categoryId,
          categoryName: result.categoryName,
          priceMin: result.priceMin,
          priceMax: result.priceMax,
        },
      });
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 0' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!result) {
    return (
      <Card>
        <div style={{ textAlign: 'center', padding: '48px 0' }}>
          <Text type="secondary">未找到估价记录</Text>
          <div style={{ marginTop: 16 }}>
            <Button type="primary" onClick={() => navigate('/valuation')}>
              重新估价
            </Button>
          </div>
        </div>
      </Card>
    );
  }

  const getTrendColor = () => {
    switch (result.marketTrend) {
      case 'up':
        return 'red';
      case 'down':
        return 'green';
      default:
        return 'default';
    }
  };

  const getTrendText = () => {
    switch (result.marketTrend) {
      case 'up':
        return '📈 上涨';
      case 'down':
        return '📉 下跌';
      default:
        return '➡️ 稳定';
    }
  };

  return (
    <div>
      <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/valuation')} style={{ marginBottom: 16 }}>
        返回估价
      </Button>

      <Card>
        <Title level={4} style={{ marginBottom: 24 }}>
          估价结果
        </Title>

        <Card style={{ background: 'linear-gradient(135deg, #f6ffed 0%, #d9f7be 100%)', borderColor: '#b7eb8f' }}>
          <div style={{ textAlign: 'center', padding: '24px 0' }}>
            <Tag color="green" style={{ marginBottom: 12 }}>
              {result.categoryName}
            </Tag>
            <div style={{ fontSize: 14, color: '#666', marginBottom: 8 }}>预估回收价</div>
            <div style={{ fontSize: 42, fontWeight: 'bold', color: '#52c41a', marginBottom: 8 }}>
              ¥{result.priceMin} - ¥{result.priceMax}
            </div>
            <div style={{ color: '#666' }}>建议回收价：¥{result.priceSuggested}</div>
            <div style={{ marginTop: 12 }}>
              <Tag color={getTrendColor()}>
                {getTrendText()} {result.marketChange}%
              </Tag>
              <Tag color="blue">
                有效期 {Math.floor(result.validFor / 3600)} 小时
              </Tag>
            </div>
          </div>
        </Card>

        <Space direction="vertical" style={{ width: '100%', marginTop: 24 }} size="large">
          <Card title="📊 估价因子" size="small">
            {result.valuationFactors.map((factor, index) => (
              <div
                key={index}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '12px 0',
                  borderBottom: index < result.valuationFactors.length - 1 ? '1px solid #f0f0f0' : 'none',
                }}
              >
                <div>
                  <Text strong>{factor.name}</Text>
                  <div style={{ fontSize: 12, color: '#999', marginTop: 4 }}>{factor.description}</div>
                </div>
                <Tag
                  color={
                    factor.impact === 'positive'
                      ? 'green'
                      : factor.impact === 'negative'
                      ? 'red'
                      : 'default'
                  }
                >
                  {factor.impact === 'positive' ? '正面' : factor.impact === 'negative' ? '负面' : '中性'}
                </Tag>
              </div>
            ))}
          </Card>

          <Card title="📋 估价详情" size="small">
            <Descriptions column={1} size="small">
              <Descriptions.Item label="估价单号">{result.quoteId}</Descriptions.Item>
              <Descriptions.Item label="物品类目">{result.categoryName}</Descriptions.Item>
              <Descriptions.Item label="价格区间">
                ¥{result.priceMin} - ¥{result.priceMax}
              </Descriptions.Item>
              <Descriptions.Item label="市场趋势">
                {getTrendText()} ({result.marketChange}%)
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Space>

        <div style={{ marginTop: 32, textAlign: 'center' }}>
          <Button type="primary" size="large" icon={<CalendarOutlined />} onClick={handleMakeAppointment}>
            立即预约回收
          </Button>
          <Button style={{ marginLeft: 16 }} onClick={() => navigate('/valuation')}>
            重新估价
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default ValuationResult;
