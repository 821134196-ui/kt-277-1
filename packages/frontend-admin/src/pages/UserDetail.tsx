import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Card,
  Descriptions,
  Button,
  Spin,
  message,
  Avatar,
  Space,
  Row,
  Col,
  Statistic,
  Table,
  Tag,
  Tabs,
} from 'antd'
import { ArrowLeftOutlined, UserOutlined } from '@ant-design/icons'
import { getPointsAccount } from '@/api/points'
import type { PointsAccount } from '@/types'
import { formatDate, formatMoney } from '@/utils'

const mockUser = {
  id: 'u001',
  name: '张三',
  phone: '13800138001',
  avatar: '',
  registerAt: '2024-01-15 10:30:00',
  orderCount: 15,
  totalSpent: 580.5,
}

const mockOrders = [
  {
    id: 'o001',
    orderNo: 'ORD20240601001',
    status: 'completed',
    finalPrice: 120.5,
    createdAt: '2024-06-01 10:30:00',
  },
  {
    id: 'o002',
    orderNo: 'ORD20240515002',
    status: 'completed',
    finalPrice: 85.0,
    createdAt: '2024-05-15 14:20:00',
  },
  {
    id: 'o003',
    orderNo: 'ORD20240420003',
    status: 'completed',
    finalPrice: 200.0,
    createdAt: '2024-04-20 09:15:00',
  },
]

const UserDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [pointsAccount, setPointsAccount] = useState<PointsAccount | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (id) {
      loadPointsAccount(id)
    }
  }, [id])

  const loadPointsAccount = async (userId: string) => {
    setLoading(true)
    try {
      const data = await getPointsAccount(userId)
      setPointsAccount(data)
    } catch (error) {
      console.log('加载积分账户失败，使用默认数据')
    } finally {
      setLoading(false)
    }
  }

  const orderColumns = [
    {
      title: '订单编号',
      dataIndex: 'orderNo',
      key: 'orderNo',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const map: Record<string, { text: string; color: string }> = {
          completed: { text: '已完成', color: 'green' },
          pending_pickup: { text: '待取件', color: 'orange' },
          cancelled: { text: '已取消', color: 'red' },
        }
        const info = map[status] || { text: status, color: 'default' }
        return <Tag color={info.color}>{info.text}</Tag>
      },
    },
    {
      title: '金额',
      dataIndex: 'finalPrice',
      key: 'finalPrice',
      render: (val: number) => formatMoney(val),
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => formatDate(date),
    },
  ]

  const pointsItems = [
    {
      key: '1',
      type: 'earn',
      amount: 120,
      source: 'recycle',
      description: '回收订单获得积分',
      orderId: 'o001',
      createdAt: '2024-06-01 10:30:00',
      balanceAfter: 1500,
    },
    {
      key: '2',
      type: 'spend',
      amount: 500,
      source: 'exchange',
      description: '兑换优惠券',
      createdAt: '2024-05-20 14:00:00',
      balanceAfter: 1380,
    },
    {
      key: '3',
      type: 'earn',
      amount: 85,
      source: 'recycle',
      description: '回收订单获得积分',
      orderId: 'o002',
      createdAt: '2024-05-15 14:20:00',
      balanceAfter: 1880,
    },
  ]

  const pointsColumns = [
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => {
        const map: Record<string, { text: string; color: string }> = {
          earn: { text: '获得', color: 'green' },
          spend: { text: '消耗', color: 'red' },
          refund: { text: '退还', color: 'blue' },
        }
        const info = map[type] || { text: type, color: 'default' }
        return <Tag color={info.color}>{info.text}</Tag>
      },
    },
    {
      title: '积分',
      dataIndex: 'amount',
      key: 'amount',
    },
    {
      title: '来源',
      dataIndex: 'source',
      key: 'source',
      render: (source: string) => {
        const map: Record<string, string> = {
          recycle: '回收',
          exchange: '兑换',
          donate: '捐赠',
          activity: '活动',
          refund: '退还',
        }
        return map[source] || source
      },
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
    },
    {
      title: '剩余积分',
      dataIndex: 'balanceAfter',
      key: 'balanceAfter',
    },
    {
      title: '时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => formatDate(date),
    },
  ]

  const tabItems = [
    {
      key: 'orders',
      label: '订单记录',
      children: (
        <Table
          columns={orderColumns}
          dataSource={mockOrders}
          rowKey="id"
          pagination={{ pageSize: 5 }}
        />
      ),
    },
    {
      key: 'points',
      label: '积分明细',
      children: (
        <Table
          columns={pointsColumns}
          dataSource={pointsItems}
          rowKey="key"
          pagination={{ pageSize: 5 }}
        />
      ),
    },
  ]

  return (
    <Spin spinning={loading}>
      <div style={{ marginBottom: 16 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)}>
          返回列表
        </Button>
      </div>

      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <Card>
          <Space size={24}>
            <Avatar size={80} icon={<UserOutlined />} src={mockUser.avatar} />
            <div>
              <h2 style={{ marginBottom: 8 }}>{mockUser.name}</h2>
              <p style={{ color: '#666', margin: 0 }}>{mockUser.phone}</p>
            </div>
          </Space>
        </Card>

        <Row gutter={[16, 16]}>
          <Col span={8}>
            <Card>
              <Statistic title="订单数" value={mockUser.orderCount} />
            </Card>
          </Col>
          <Col span={8}>
            <Card>
              <Statistic
                title="累计消费"
                value={mockUser.totalSpent}
                precision={2}
                prefix="¥"
              />
            </Card>
          </Col>
          <Col span={8}>
            <Card>
              <Statistic
                title="积分余额"
                value={pointsAccount?.balance || 1500}
                suffix="分"
              />
            </Card>
          </Col>
        </Row>

        <Card title="基本信息">
          <Descriptions bordered column={2}>
            <Descriptions.Item label="用户ID">{mockUser.id}</Descriptions.Item>
            <Descriptions.Item label="注册时间">{formatDate(mockUser.registerAt)}</Descriptions.Item>
            <Descriptions.Item label="手机号">{mockUser.phone}</Descriptions.Item>
            <Descriptions.Item label="积分等级">
              {pointsAccount?.levelName || '普通会员'}
            </Descriptions.Item>
            <Descriptions.Item label="累计获得积分">
              {pointsAccount?.totalEarned || 3000}
            </Descriptions.Item>
            <Descriptions.Item label="累计消耗积分">
              {pointsAccount?.totalSpent || 1500}
            </Descriptions.Item>
          </Descriptions>
        </Card>

        <Card title="用户记录">
          <Tabs items={tabItems} defaultActiveKey="orders" />
        </Card>
      </Space>
    </Spin>
  )
}

export default UserDetail
