import React from 'react';
import { Layout, Menu } from 'antd';
import {
  HomeOutlined,
  CalculatorOutlined,
  ClockCircleOutlined,
  ShoppingOutlined,
  GiftOutlined,
  HeartOutlined,
  FileTextOutlined,
} from '@ant-design/icons';
import { useLocation, useNavigate } from 'react-router-dom';

const { Header, Content } = Layout;

interface AppLayoutProps {
  children: React.ReactNode;
}

const menuItems = [
  { key: '/', icon: <HomeOutlined />, label: '首页' },
  { key: '/valuation', icon: <CalculatorOutlined />, label: '在线估价' },
  { key: '/appointment', icon: <ClockCircleOutlined />, label: '预约下单' },
  { key: '/orders', icon: <FileTextOutlined />, label: '订单管理' },
  { key: '/points', icon: <GiftOutlined />, label: '积分中心' },
  { key: '/mall', icon: <ShoppingOutlined />, label: '兑换商城' },
  { key: '/donation', icon: <HeartOutlined />, label: '公益捐赠' },
];

const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const getSelectedKey = () => {
    const path = location.pathname;
    if (path.startsWith('/valuation')) return '/valuation';
    if (path.startsWith('/orders')) return '/orders';
    return path;
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header
        style={{
          background: 'linear-gradient(135deg, #52c41a 0%, #389e0d 100%)',
          padding: '0 24px',
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            color: '#fff',
            fontSize: '20px',
            fontWeight: 'bold',
            marginRight: '48px',
          }}
        >
          🌱 绿回收
        </div>
        <Menu
          theme="dark"
          mode="horizontal"
          selectedKeys={[getSelectedKey()]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
          style={{
            background: 'transparent',
            borderBottom: 'none',
            flex: 1,
          }}
        />
      </Header>
      <Layout>
        <Content
          style={{
            padding: '24px',
            background: '#f5f5f5',
            maxWidth: '1200px',
            margin: '0 auto',
            width: '100%',
          }}
        >
          {children}
        </Content>
      </Layout>
    </Layout>
  );
};

export default AppLayout;
