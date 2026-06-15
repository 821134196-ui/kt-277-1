import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Card,
  Table,
  Button,
  Avatar,
  Space,
  Input,
  Tag,
} from 'antd'
import { SearchOutlined, EyeOutlined, UserOutlined } from '@ant-design/icons'
import type { User } from '@/types'
import { formatDate, formatMoney } from '@/utils'

const mockUsers: User[] = [
  {
    id: 'u001',
    name: '张三',
    phone: '13800138001',
    registerAt: '2024-01-15 10:30:00',
    orderCount: 15,
    totalSpent: 580.5,
  },
  {
    id: 'u002',
    name: '李四',
    phone: '13800138002',
    registerAt: '2024-02-20 14:20:00',
    orderCount: 8,
    totalSpent: 320.0,
  },
  {
    id: 'u003',
    name: '王五',
    phone: '13800138003',
    registerAt: '2024-03-05 09:15:00',
    orderCount: 23,
    totalSpent: 1250.8,
  },
  {
    id: 'u004',
    name: '赵六',
    phone: '13800138004',
    registerAt: '2024-01-28 16:45:00',
    orderCount: 5,
    totalSpent: 150.0,
  },
  {
    id: 'u005',
    name: '钱七',
    phone: '13800138005',
    registerAt: '2024-04-10 11:00:00',
    orderCount: 12,
    totalSpent: 680.0,
  },
]

const Users: React.FC = () => {
  const navigate = useNavigate()
  const [searchText, setSearchText] = useState('')

  const filteredUsers = mockUsers.filter(
    (u) =>
      u.name.includes(searchText) ||
      u.phone.includes(searchText),
  )

  const handleView = (id: string) => {
    navigate(`/users/${id}`)
  }

  const columns = [
    {
      title: '用户',
      dataIndex: 'name',
      key: 'name',
      render: (name: string, record: User) => (
        <Space>
          <Avatar icon={<UserOutlined />} src={record.avatar} />
          <span>{name}</span>
        </Space>
      ),
    },
    {
      title: '手机号',
      dataIndex: 'phone',
      key: 'phone',
    },
    {
      title: '注册时间',
      dataIndex: 'registerAt',
      key: 'registerAt',
      render: (date: string) => formatDate(date),
    },
    {
      title: '订单数',
      dataIndex: 'orderCount',
      key: 'orderCount',
    },
    {
      title: '累计消费',
      dataIndex: 'totalSpent',
      key: 'totalSpent',
      render: (val: number) => formatMoney(val),
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: User) => (
        <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => handleView(record.id)}>
          详情
        </Button>
      ),
    },
  ]

  return (
    <Card
      title="用户管理"
      extra={
        <Input
          placeholder="搜索用户名/手机号"
          prefix={<SearchOutlined />}
          style={{ width: 250 }}
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          allowClear
        />
      }
    >
      <Table
        columns={columns}
        dataSource={filteredUsers}
        rowKey="id"
        pagination={{
          pageSize: 10,
          showSizeChanger: true,
          showTotal: (total) => `共 ${total} 条记录`,
        }}
      />
    </Card>
  )
}

export default Users
