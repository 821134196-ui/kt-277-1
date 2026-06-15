import React, { useState, useEffect } from 'react';
import {
  Card,
  Row,
  Col,
  Typography,
  Button,
  Tag,
  Spin,
  Empty,
  Tabs,
  Modal,
  message,
  Descriptions,
} from 'antd';
import { ShoppingCartOutlined, GiftOutlined } from '@ant-design/icons';
import { getMallProducts, exchangeProduct, getPointsAccount } from '@/api/points';
import { MOCK_USER_ID } from '@/utils/constants';
import { getProductCategoryText } from '@/utils';
import type { ExchangeProduct, PointsAccount } from '@/types';

const { Title, Paragraph } = Typography;

const Mall: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState<ExchangeProduct[]>([]);
  const [account, setAccount] = useState<PointsAccount | null>(null);
  const [activeCategory, setActiveCategory] = useState('all');
  const [selectedProduct, setSelectedProduct] = useState<ExchangeProduct | null>(null);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [exchanging, setExchanging] = useState(false);

  useEffect(() => {
    fetchProducts();
    fetchAccount();
  }, [activeCategory]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const category = activeCategory === 'all' ? undefined : activeCategory;
      const res = await getMallProducts(category, { page: 1, pageSize: 20 });
      if (res.code === 0 && res.data) {
        setProducts(res.data.items || []);
      }
    } catch (error) {
      console.error('获取商品列表失败', error);
      message.error('获取商品列表失败');
    } finally {
      setLoading(false);
    }
  };

  const fetchAccount = async () => {
    try {
      const res = await getPointsAccount(MOCK_USER_ID);
      if (res.code === 0 && res.data) {
        setAccount(res.data);
      }
    } catch (error) {
      console.error('获取积分账户失败', error);
    }
  };

  const handleViewDetail = (product: ExchangeProduct) => {
    setSelectedProduct(product);
    setDetailModalVisible(true);
  };

  const handleExchange = async () => {
    if (!selectedProduct) return;

    if (account && account.balance < selectedProduct.pointsCost) {
      message.error('积分不足，无法兑换');
      return;
    }

    setExchanging(true);
    try {
      const res = await exchangeProduct(MOCK_USER_ID, selectedProduct.id);
      if (res.code === 0) {
        message.success('兑换成功！');
        setDetailModalVisible(false);
        fetchAccount();
      } else {
        message.error(res.message || '兑换失败');
      }
    } catch (error) {
      message.error('兑换失败，请稍后重试');
      console.error(error);
    } finally {
      setExchanging(false);
    }
  };

  const getCategoryColor = (category: string) => {
    const colorMap: Record<string, string> = {
      coupon: 'orange',
      physical: 'blue',
      virtual: 'purple',
      donation: 'green',
    };
    return colorMap[category] || 'default';
  };

  const filteredProducts = products.filter((p) => p.enabled);

  return (
    <div>
      <Card
        style={{
          marginBottom: 16,
          background: 'linear-gradient(135deg, #f6ffed 0%, #d9f7be 100%)',
          border: 'none',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <Title level={4} style={{ margin: 0, color: '#389e0d' }}>
              🛒 积分商城
            </Title>
            <Paragraph style={{ color: '#5b8c00', marginBottom: 0, marginTop: 4 }}>
              用积分兑换好物，让回收更有价值
            </Paragraph>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 12, color: '#666' }}>当前积分</div>
            <div style={{ fontSize: 24, fontWeight: 'bold', color: '#52c41a' }}>
              {account?.balance?.toLocaleString() || 0}
            </div>
          </div>
        </div>
      </Card>

      <Card>
        <Tabs
          activeKey={activeCategory}
          onChange={setActiveCategory}
          items={[
            { key: 'all', label: '全部' },
            { key: 'coupon', label: '优惠券' },
            { key: 'physical', label: '实物商品' },
            { key: 'virtual', label: '虚拟商品' },
            { key: 'donation', label: '公益捐赠' },
          ]}
          size="small"
        />

        <Spin spinning={loading}>
          {filteredProducts.length > 0 ? (
            <Row gutter={[16, 16]}>
              {filteredProducts.map((product) => (
                <Col xs={12} sm={8} md={6} lg={6} key={product.id}>
                  <Card
                    hoverable
                    onClick={() => handleViewDetail(product)}
                    cover={
                      <div
                        style={{
                          height: 120,
                          background: 'linear-gradient(135deg, #f6ffed 0%, #bae7ff 100%)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 48,
                        }}
                      >
                        🎁
                      </div>
                    }
                  >
                    <Card.Meta
                      title={
                        <div style={{ fontSize: 14, fontWeight: 500 }}>
                          {product.name}
                          <Tag color={getCategoryColor(product.category)} style={{ marginLeft: 4, fontSize: 10 }}>
                            {getProductCategoryText(product.category)}
                          </Tag>
                        </div>
                      }
                      description={
                        <div>
                          <div
                            style={{
                              color: '#ff4d4f',
                              fontSize: 16,
                              fontWeight: 'bold',
                              marginBottom: 4,
                            }}
                          >
                            <GiftOutlined /> {product.pointsCost} 积分
                          </div>
                          <div style={{ fontSize: 12, color: '#999' }}>
                            库存：{product.stock} 件
                          </div>
                        </div>
                      }
                    />
                  </Card>
                </Col>
              ))}
            </Row>
          ) : (
            <Empty description="暂无商品" style={{ padding: '48px 0' }} />
          )}
        </Spin>
      </Card>

      <Modal
        title="商品详情"
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={null}
        width={480}
      >
        {selectedProduct && (
          <div>
            <div
              style={{
                height: 160,
                background: 'linear-gradient(135deg, #f6ffed 0%, #bae7ff 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 64,
                borderRadius: 8,
                marginBottom: 16,
              }}
            >
              🎁
            </div>

            <Title level={5} style={{ marginBottom: 8 }}>
              {selectedProduct.name}
              <Tag color={getCategoryColor(selectedProduct.category)} style={{ marginLeft: 8 }}>
                {getProductCategoryText(selectedProduct.category)}
              </Tag>
            </Title>

            <Paragraph type="secondary" style={{ marginBottom: 16 }}>
              {selectedProduct.description}
            </Paragraph>

            <Descriptions column={1} size="small" style={{ marginBottom: 16 }}>
              <Descriptions.Item label="所需积分">
                <span style={{ color: '#ff4d4f', fontSize: 18, fontWeight: 'bold' }}>
                  {selectedProduct.pointsCost} 积分
                </span>
              </Descriptions.Item>
              <Descriptions.Item label="库存数量">{selectedProduct.stock} 件</Descriptions.Item>
              <Descriptions.Item label="当前积分">{account?.balance || 0} 积分</Descriptions.Item>
            </Descriptions>

            {account && account.balance < selectedProduct.pointsCost && (
              <div
                style={{
                  padding: '8px 12px',
                  background: '#fff2f0',
                  borderRadius: 6,
                  color: '#ff4d4f',
                  fontSize: 13,
                  marginBottom: 16,
                }}
              >
                积分不足，还差 {selectedProduct.pointsCost - account.balance} 积分
              </div>
            )}

            <div style={{ display: 'flex', gap: 12 }}>
              <Button style={{ flex: 1 }} onClick={() => setDetailModalVisible(false)}>
                取消
              </Button>
              <Button
                type="primary"
                style={{ flex: 1 }}
                icon={<ShoppingCartOutlined />}
                onClick={handleExchange}
                loading={exchanging}
                disabled={!account || account.balance < selectedProduct.pointsCost}
              >
                立即兑换
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Mall;
