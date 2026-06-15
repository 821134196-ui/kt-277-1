import React, { useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import ProLayout, {
  MenuDataItem,
} from '@ant-design/pro-layout'
import {
  DashboardOutlined,
  AppstoreOutlined,
  SettingOutlined,
  ShoppingOutlined,
  UserOutlined,
  TeamOutlined,
  ForkOutlined,
  BarChartOutlined,
  SmileOutlined,
} from '@ant-design/icons'
import { Avatar, Dropdown, Space } from 'antd'

const menuData: MenuDataItem[] = [
  {
    path: '/dashboard',
    name: '数据看板',
    icon: <DashboardOutlined />,
  },
  {
    path: '/categories',
    name: '类目管理',
    icon: <AppstoreOutlined />,
  },
  {
    path: '/rules',
    name: '估价规则管理',
    icon: <SettingOutlined />,
  },
  {
    path: '/orders',
    name: '订单管理',
    icon: <ShoppingOutlined />,
  },
  {
    path: '/collectors',
    name: '回收员管理',
    icon: <TeamOutlined />,
  },
  {
    path: '/users',
    name: '用户管理',
    icon: <UserOutlined />,
  },
  {
    path: '/flows',
    name: '流向管理',
    icon: <ForkOutlined />,
    children: [
      {
        path: '/flows/list',
        name: '流向记录',
      },
      {
        path: '/flows/stats',
        name: '减碳统计',
        icon: <BarChartOutlined />,
      },
    ],
  },
]

const BasicLayout: React.FC = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const [collapsed, setCollapsed] = useState(false)

  const handleMenuClick = ({ key }: { key: string }) => {
    navigate(key)
  }

  const userMenuItems = [
    {
      key: 'profile',
      label: '个人中心',
    },
    {
      key: 'settings',
      label: '系统设置',
    },
    {
      type: 'divider' as const,
    },
    {
      key: 'logout',
      label: '退出登录',
    },
  ]

  return (
    <div style={{ height: '100vh' }}>
      <ProLayout
        title="循环经济运营后台"
        logo="https://gw.alipayobjects.com/zos/rmsportal/KDpgvguMpGfqaHPjicRK.svg"
        locale="zh-CN"
        layout="side"
        theme="light"
        collapsed={collapsed}
        onCollapse={setCollapsed}
        menuDataRender={() => menuData}
        selectedKeys={[location.pathname]}
        openKeys={location.pathname.startsWith('/flows') ? ['/flows'] : []}
        onMenuHeaderClick={() => navigate('/dashboard')}
        menuItemRender={(itemProps, defaultDom) => (
          <a onClick={() => itemProps.path && navigate(itemProps.path)}>{defaultDom}</a>
        )}
        rightContentRender={() => (
          <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
            <Space style={{ cursor: 'pointer', padding: '0 12px' }}>
              <Avatar size="small" icon={<SmileOutlined />} />
              <span>管理员</span>
            </Space>
          </Dropdown>
        )}
        footerRender={() => (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            循环经济旧物回收运营后台 ©{new Date().getFullYear()}
          </div>
        )}
      >
        <div style={{ padding: 24, minHeight: 'calc(100vh - 110px)' }}>
          <Outlet />
        </div>
      </ProLayout>
    </div>
  )
}

export default BasicLayout
