import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Card,
  Descriptions,
  Table,
  Button,
  Space,
  Tag,
  Spin,
  message,
  Divider,
  List,
} from 'antd'
import { ArrowLeftOutlined } from '@ant-design/icons'
import { getOrderById } from '@/api/order'
import type { Order } from '@/types'
import { getOrderStatusText, getOrderStatusColor, formatDate, formatMoney, formatWeight } from '@/utils'

const OrderDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (id) {
      loadOrder(id)
    }
  }, [id])

  const loadOrder = async (orderId: string) => {
    setLoading(true)
    try {
      const data = await getOrderById(orderId)
      setOrder(data)
    } catch (error) {
      message.error('加载订单详情失败')
    } finally {
      setLoading(false)
    }
  }

  const itemColumns = [
    {
      title: '物品名称',
      dataIndex: 'categoryName',
      key: 'categoryName',
    },
    {
      title: '数量',
      dataIndex: 'quantity',
      key: 'quantity',
      width: 80,
    },
    {
      title: '成色',
      dataIndex: 'condition',
      key: 'condition',
      width: 100,
      render: (condition?: string) => {
        const map: Record<string, string> = {
          excellent: '全新',
          good: '良好',
          fair: '一般',
          poor: '较差',
        }
        return condition ? map[condition] || condition : '-'
      },
    },
    {
      title: '预估价格',
      dataIndex: 'estimatedPriceMax',
      key: 'estimatedPrice',
      width: 120,
      render: (_: any, record: any) =>
        `${formatMoney(record.estimatedPriceMin)} - ${formatMoney(record.estimatedPriceMax)}`,
    },
    {
      title: '现场估价',
      dataIndex: 'onSitePrice',
      key: 'onSitePrice',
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
      title: '重量',
      dataIndex: 'weight',
      key: 'weight',
      width: 100,
      render: (val?: number) => (val ? formatWeight(val) : '-'),
    },
  ]

  return (
    <Spin spinning={loading}>
      <div style={{ marginBottom: 16 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)}>
          返回列表
        </Button>
      </div>

      {order && (
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <Card title="订单信息">
            <Descriptions bordered column={2}>
              <Descriptions.Item label="订单编号">{order.orderNo}</Descriptions.Item>
              <Descriptions.Item label="订单状态">
                <Tag color={getOrderStatusColor(order.status)}>{getOrderStatusText(order.status)}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="联系人">{order.contactName}</Descriptions.Item>
              <Descriptions.Item label="联系电话">{order.contactPhone}</Descriptions.Item>
              <Descriptions.Item label="预估总价">{formatMoney(order.totalPrice)}</Descriptions.Item>
              <Descriptions.Item label="最终总价">{formatMoney(order.finalPrice)}</Descriptions.Item>
              <Descriptions.Item label="获得积分">{order.pointsEarned}</Descriptions.Item>
              <Descriptions.Item label="价格调整">
                {order.priceAdjusted ? '是' : '否'}
              </Descriptions.Item>
              <Descriptions.Item label="创建时间">{formatDate(order.createdAt)}</Descriptions.Item>
              <Descriptions.Item label="更新时间">{formatDate(order.updatedAt)}</Descriptions.Item>
              {order.signedBy && (
                <Descriptions.Item label="确认人">{order.signedBy}</Descriptions.Item>
              )}
              {order.signedAt && (
                <Descriptions.Item label="确认时间">{formatDate(order.signedAt)}</Descriptions.Item>
              )}
              {order.remark && (
                <Descriptions.Item label="备注" span={2}>
                  {order.remark}
                </Descriptions.Item>
              )}
            </Descriptions>
          </Card>

          {order.address && (
            <Card title="取件地址">
              <Descriptions bordered column={1}>
                <Descriptions.Item label="详细地址">
                  {order.address.province}
                  {order.address.city}
                  {order.address.district}
                  {order.address.detail}
                </Descriptions.Item>
              </Descriptions>
            </Card>
          )}

          <Card title="物品列表">
            <Table
              columns={itemColumns}
              dataSource={order.items}
              rowKey="id"
              pagination={false}
              expandable={{
                expandedRowRender: (record) => (
                  <div style={{ padding: '0 20px' }}>
                    <p>
                      <strong>核验备注：</strong>
                      {record.inspectionNotes || '无'}
                    </p>
                    {record.priceAdjusted && (
                      <p>
                        <strong>调价原因：</strong>
                        {record.priceAdjustmentReason}
                      </p>
                    )}
                  </div>
                ),
              }}
            />
          </Card>

          {order.priceAdjustmentReason && (
            <Card title="价格调整说明">
              <p>{order.priceAdjustmentReason}</p>
            </Card>
          )}
        </Space>
      )}
    </Spin>
  )
}

export default OrderDetail
