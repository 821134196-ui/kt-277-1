import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Input, Button, Grid, Typography, Space } from 'antd';
import {
  SearchOutlined,
  CalculatorOutlined,
  MobileOutlined,
  LaptopOutlined,
  HomeOutlined,
  CarOutlined,
  BookOutlined,
  ToolOutlined,
  AppstoreOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { getCategories } from '@/api/valuation';
import type { Category } from '@/types';

const { Title, Paragraph } = Typography;
const { useBreakpoint } = Grid;

const iconMap: Record<string, React.ReactNode> = {
  phone: <MobileOutlined style={{ fontSize: '32px' }} />,
  laptop: <LaptopOutlined style={{ fontSize: '32px' }} />,
  home: <HomeOutlined style={{ fontSize: '32px' }} />,
  car: <CarOutlined style={{ fontSize: '32px' }} />,
  book: <BookOutlined style={{ fontSize: '32px' }} />,
  clothes: <AppstoreOutlined style={{ fontSize: '32px' }} />,
  tool: <ToolOutlined style={{ fontSize: '32px' }} />,
};

const Home: React.FC = () => {
  const navigate = useNavigate();
  const screens = useBreakpoint();
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchText, setSearchText] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await getCategories();
      if (res.code === 0) {
        setCategories(res.data || []);
      }
    } catch (error) {
      console.error('获取类目失败', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    if (searchText.trim()) {
      navigate(`/valuation?search=${encodeURIComponent(searchText)}`);
    }
  };

  const handleQuickValuation = () => {
    navigate('/valuation');
  };

  const handleCategoryClick = (category: Category) => {
    navigate(`/valuation?categoryId=${category.id}`);
  };

  return (
    <div>
      <Card
        style={{
          marginBottom: 24,
          background: 'linear-gradient(135deg, #f6ffed 0%, #d9f7be 100%)',
          border: 'none',
        }}
        bodyStyle={{ padding: screens.md ? 48 : 24 }}
      >
        <Title level={screens.md ? 2 : 3} style={{ color: '#389e0d', marginBottom: 8 }}>
          🌱 绿回收 - 让闲置物品焕发新生
        </Title>
        <Paragraph style={{ color: '#5b8c00', fontSize: 16, marginBottom: 24 }}>
          专业估价 · 上门取件 · 环保回收 · 积分兑换
        </Paragraph>

        <Space.Compact style={{ width: '100%', maxWidth: 600, marginBottom: 16 }} size="large">
          <Input
            size="large"
            placeholder="搜索您想回收的物品..."
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            onPressEnter={handleSearch}
          />
          <Button type="primary" size="large" onClick={handleSearch} icon={<SearchOutlined />}>
            搜索
          </Button>
        </Space.Compact>

        <Button
          type="primary"
          size="large"
          icon={<CalculatorOutlined />}
          onClick={handleQuickValuation}
          style={{ marginTop: 8 }}
        >
          立即估价
        </Button>
      </Card>

      <Title level={4} style={{ marginBottom: 16 }}>
        热门回收类目
      </Title>

      <Row gutter={[16, 16]}>
        {categories.slice(0, 8).map((category) => (
          <Col xs={12} sm={8} md={6} lg={6} key={category.id}>
            <Card
              hoverable
              loading={loading}
              onClick={() => handleCategoryClick(category)}
              style={{ textAlign: 'center', cursor: 'pointer', height: '100%' }}
              bodyStyle={{ padding: '24px 16px' }}
            >
              <div style={{ color: '#52c41a', marginBottom: 8 }}>
                {iconMap[category.icon || ''] || <ToolOutlined style={{ fontSize: '32px' }} />}
              </div>
              <div style={{ fontWeight: 500, fontSize: 14 }}>{category.name}</div>
              {category.description && (
                <div style={{ color: '#999', fontSize: 12, marginTop: 4 }}>
                  {category.description}
                </div>
              )}
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={24} sm={8}>
          <Card style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 36, marginBottom: 8 }}>💰</div>
            <Title level={5}>高价回收</Title>
            <Paragraph type="secondary" style={{ marginBottom: 0 }}>
              专业估价，价格透明
            </Paragraph>
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 36, marginBottom: 8 }}>🚚</div>
            <Title level={5}>上门取件</Title>
            <Paragraph type="secondary" style={{ marginBottom: 0 }}>
              便捷上门，省时省力
            </Paragraph>
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 36, marginBottom: 8 }}>🌍</div>
            <Title level={5}>环保公益</Title>
            <Paragraph type="secondary" style={{ marginBottom: 0 }}>
              循环利用，绿色环保
            </Paragraph>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Home;
