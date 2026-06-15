import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Card,
  Table,
  Button,
  Space,
  Tag,
  Input,
  Select,
  Form,
  message,
  DatePicker,
} from 'antd'
import { SearchOutlined, EyeOutlined } from '@ant-design/icons'
import { getOrders } from '@/api/order'
import type { Order } from '@/types'
import { getOrderStatusText, getOrderStatusColor, formatDate, formatMoney } from '@/utils'
import dayjs from 'dayjs'

const { RangePicker } = DatePicker

const Orders: React.FC = () => {
  const navigate = useNavigate()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(false)
  const [form] = Form.useForm()

  useEffect(() => {
    loadOrders()
  }, [])

  const loadOrders = async (params?: any) => {
    setLoading(true)
    try {
      const data = await getOrders(params)
      setOrders(data)
    } catch (error) {
      message.error('加载订单失败')
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = () => {
    const values = form.getFieldsValue()
    loadOrders(values)
  }

  const handleReset = () => {
    form.resetFields()
    loadOrders()
  }

  const handleView = (id: string) => {
    navigate(`/orders/${id}`)
  }

  const columns = [
    {
      title: '订单编号',
      dataIndex: 'orderNo',
      key: 'orderNo',
      width: 160,
    },
    {
      title: '联系人',
      dataIndex: 'contactName',
      key: 'contactName',
      width: 100,
    },
    {
      title: '联系电话',
      dataIndex: 'contactPhone',
      key: 'contactPhone',
      width: 130,
    },
    {
      title: '订单状态',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status: string) => (
        <Tag color={getOrderStatusColor(status)}>{getOrderStatusText(status)}</Tag>
      ),
    },
    {
      title: '预估价格',
      dataIndex: 'totalPrice',
      key: 'totalPrice',
      width: 120,
      render: (val: number) => formatMoney(val),
    },
    {
      title: '最终价格',
      dataIndex: 'finalPrice',
      key: 'finalPrice',
      width: 120,
      render: (val: number) => formatMoney(val),
    },
    {
      title: '物品数量',
      dataIndex: 'items',
      key: 'items',
      width: 100,
      render: (items: any[]) => items?.length || 0,
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180,
      render: (date: string) => formatDate(date),
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      render: (_: any, record: Order) => (
        <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => handleView(record.id)}>
          详情
        </Button>
      ),
    },
  ]

  const statusOptions = [
    { label: '全部', value: undefined },
    { label: '待取件', value: 'pending_pickup' },
    { label: '取件中', value: 'picking_up' },
    { label: '现场核验', value: 'on_site_inspection' },
    { label: '价格已确认', value: 'price_confirmed' },
    { label: '结算中', value: 'settling' },
    { label: '已完成', value: 'completed' },
    { label: '已取消', value: 'cancelled' },
  ]

  return (
    <Card title="订单管理">
      <Form form={form} layout="inline" style={{ marginBottom: 16 }}>
        <Form.Item name="keyword" label="关键词">
          <Input placeholder="订单号/联系人/手机号" style={{ width: 200 }} allowClear />
        </Form.Item>
        <Form.Item name="status" label="订单状态">
          <Select placeholder="全部" style={{ width: 150 }} allowClear>
            {statusOptions.slice(1).map((opt) => (
              <Select.Option key={opt.value} value={opt.value}>
                {opt.label}
              </Select.Option>
            ))}
          </Select>
        </Form.Item>
        <Form.Item name="dateRange" label="创建时间">
          <RangePicker />
        </Form.Item>
        <Form.Item>
          <Space>
            <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>
              搜索
            </Button>
            <Button onClick={handleReset}>重置</Button>
          </Space>
        </Form.Item>
      </Form>

      <Table
        columns={columns}
        dataSource={orders}
        rowKey="id"
        loading={loading}
        pagination={{
          pageSize: 10,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total) => `共 ${total} 条记录`,
        }}
      />
    </Card>
  )
}

export default Orders
