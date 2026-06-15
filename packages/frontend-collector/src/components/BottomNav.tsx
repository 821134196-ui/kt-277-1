import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  HomeOutlined,
  UnorderedListOutlined,
  UserOutlined,
  CalendarOutlined,
} from '@ant-design/icons';

const BottomNav: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const tabs = [
    { key: '/', icon: <HomeOutlined />, title: '工作台' },
    { key: '/orders', icon: <UnorderedListOutlined />, title: '订单' },
    { key: '/schedule', icon: <CalendarOutlined />, title: '排班' },
    { key: '/profile', icon: <UserOutlined />, title: '我的' },
  ];

  const activeKey = tabs.find((tab) => {
    if (tab.key === '/') return location.pathname === '/';
    return location.pathname.startsWith(tab.key);
  })?.key || '';

  return (
    <div style={{
      position: 'fixed',
      bottom: 0,
      left: 0,
      right: 0,
      background: '#fff',
      borderTop: '1px solid #f0f0f0',
      zIndex: 1000,
      display: 'flex',
      paddingBottom: 'env(safe-area-inset-bottom)',
    }}>
      {tabs.map((item) => (
        <div
          key={item.key}
          onClick={() => navigate(item.key)}
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '8px 0',
            cursor: 'pointer',
            color: activeKey === item.key ? '#1890ff' : '#999',
            fontSize: 12,
          }}
        >
          <div style={{ fontSize: 20, marginBottom: 2 }}>{item.icon}</div>
          <span>{item.title}</span>
        </div>
      ))}
    </div>
  );
};

export default BottomNav;
