import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Card,
  Table,
  Button,
  Tag,
  Avatar,
  Space,
  message,
  Rate,
  Input,
} from 'antd'
import { SearchOutlined, EyeOutlined, UserOutlined } from '@ant-design/icons'
import { getCollectors } from '@/api/collector'
import type { Collector } from '@/types'
import { getCollectorStatusText, getCollectorStatusColor } from '@/utils'

const Collectors: React.FC = () => {
  const navigate = useNavigate()
  const [collectors, setCollectors] = useState<Collector[]>([])
  const [loading, setLoading] = useState(false)
  const [searchText, setSearchText] = useState('')

  useEffect(() => {
    loadCollectors()
  }, [])

  const loadCollectors = async () => {
    setLoading(true)
    try {
      const data = await getCollectors()
      setCollectors(data)
    } catch (error) {
      message.error('加载回收员列表失败')
    } finally {
      setLoading(false)
    }
  }

  const handleView = (id: string) => {
    navigate(`/collectors/${id}`)
  }

  const filteredCollectors = collectors.filter(
    (c) =>
      c.name.includes(searchText) ||
      c.phone.includes(searchText),
  )

  const columns = [
    {
      title: '回收员',
      dataIndex: 'name',
      key: 'name',
      render: (name: string, record: Collector) => (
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
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={getCollectorStatusColor(status)}>{getCollectorStatusText(status)}</Tag>
      ),
    },
    {
      title: '评分',
      dataIndex: 'rating',
      key: 'rating',
      render: (rating: number) => <Rate disabled value={rating} allowHalf />,
    },
    {
      title: '订单数',
      dataIndex: 'orderCount',
      key: 'orderCount',
    },
    {
      title: '服务区域',
      dataIndex: 'serviceArea',
      key: 'serviceArea',
      render: (areas: string[]) => areas.join(', '),
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: Collector) => (
        <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => handleView(record.id)}>
          详情
        </Button>
      ),
    },
  ]

  return (
    <Card
      title="回收员管理"
      extra={
        <Input
          placeholder="搜索回收员姓名/手机号"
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
        dataSource={filteredCollectors}
        rowKey="id"
        loading={loading}
        pagination={{
          pageSize: 10,
          showSizeChanger: true,
          showTotal: (total) => `共 ${total} 条记录`,
        }}
      />
    </Card>
  )
}

export default Collectors
