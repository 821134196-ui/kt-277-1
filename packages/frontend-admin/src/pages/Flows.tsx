import React, { useEffect, useState } from 'react'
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
import { SearchOutlined } from '@ant-design/icons'
import { getFlows } from '@/api/flow'
import type { RecycleFlow, PaginatedResponse } from '@/types'
import { getFlowDestinationText, formatDate, formatWeight } from '@/utils'

const { RangePicker } = DatePicker

const Flows: React.FC = () => {
  const [flows, setFlows] = useState<RecycleFlow[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10 })
  const [form] = Form.useForm()

  useEffect(() => {
    loadFlows()
  }, [pagination.current, pagination.pageSize])

  const loadFlows = async () => {
    setLoading(true)
    try {
      const data: PaginatedResponse<RecycleFlow> = await getFlows({
        page: pagination.current,
        pageSize: pagination.pageSize,
      })
      setFlows(data.items || [])
      setTotal(data.total || 0)
    } catch (error) {
      message.error('加载流向记录失败')
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = () => {
    const values = form.getFieldsValue()
    console.log('搜索条件:', values)
    loadFlows()
  }

  const handleReset = () => {
    form.resetFields()
    loadFlows()
  }

  const handleTableChange = (pag: any) => {
    setPagination({
      current: pag.current,
      pageSize: pag.pageSize,
    })
  }

  const getDestinationColor = (destination: string) => {
    const map: Record<string, string> = {
      refurbish: 'blue',
      resell: 'green',
      dismantle: 'orange',
      eco_dispose: 'cyan',
    }
    return map[destination] || 'default'
  }

  const columns = [
    {
      title: '流向单号',
      dataIndex: 'id',
      key: 'id',
      width: 180,
    },
    {
      title: '关联订单',
      dataIndex: 'orderId',
      key: 'orderId',
      width: 180,
    },
    {
      title: '类目',
      dataIndex: 'categoryId',
      key: 'categoryId',
    },
    {
      title: '去向',
      dataIndex: 'destination',
      key: 'destination',
      width: 120,
      render: (destination: string) => (
        <Tag color={getDestinationColor(destination)}>
          {destinationNameMap[destination] || destination}
        </Tag>
      ),
    },
    {
      title: '处理人',
      dataIndex: 'handler',
      key: 'handler',
      width: 120,
    },
    {
      title: '重量',
      dataIndex: 'weight',
      key: 'weight',
      width: 100,
      render: (weight?: number) => (weight ? formatWeight(weight) : '-'),
    },
    {
      title: '减碳量',
      dataIndex: 'carbonReduction',
      key: 'carbonReduction',
      width: 100,
      render: (val?: number) => (val ? `${val.toFixed(2)}kg` : '-'),
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180,
      render: (date: string) => formatDate(date),
    },
    {
      title: '备注',
      dataIndex: 'remark',
      key: 'remark',
      ellipsis: true,
    },
  ]

  const destinationOptions = [
    { label: '全部', value: undefined },
    { label: '翻新再利用', value: 'refurbish' },
    { label: '二手转售', value: 'resell' },
    { label: '拆解回收', value: 'dismantle' },
    { label: '环保处理', value: 'eco_dispose' },
  ]

  const destinationNameMap: Record<string, string> = {
    refurbish: '翻新再利用',
    resell: '二手转售',
    dismantle: '拆解回收',
    eco_dispose: '环保处理',
  }

  return (
    <Card title="流向记录">
      <Form form={form} layout="inline" style={{ marginBottom: 16 }}>
        <Form.Item name="orderId" label="订单号">
          <Input placeholder="请输入订单号" style={{ width: 200 }} allowClear />
        </Form.Item>
        <Form.Item name="destination" label="去向">
          <Select placeholder="全部" style={{ width: 150 }} allowClear>
            {destinationOptions.slice(1).map((opt) => (
              <Select.Option key={opt.value} value={opt.value}>
                {opt.label}
              </Select.Option>
            ))}
          </Select>
        </Form.Item>
        <Form.Item name="dateRange" label="时间范围">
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
        dataSource={flows}
        rowKey="id"
        loading={loading}
        pagination={{
          current: pagination.current,
          pageSize: pagination.pageSize,
          total,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total) => `共 ${total} 条记录`,
        }}
        onChange={handleTableChange}
      />
    </Card>
  )
}

export default Flows
