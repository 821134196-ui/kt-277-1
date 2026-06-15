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
  Rate,
  Tag,
  Row,
  Col,
  Statistic,
} from 'antd'
import { ArrowLeftOutlined, UserOutlined } from '@ant-design/icons'
import ReactECharts from 'echarts-for-react'
import { getCollectorDetail } from '@/api/collector'
import { getCollectorStatusText, getCollectorStatusColor, formatMoney, formatWeight } from '@/utils'

const CollectorDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [detail, setDetail] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (id) {
      loadDetail(id)
    }
  }, [id])

  const loadDetail = async (collectorId: string) => {
    setLoading(true)
    try {
      const data = await getCollectorDetail(collectorId)
      setDetail(data)
    } catch (error) {
      message.error('加载回收员详情失败')
    } finally {
      setLoading(false)
    }
  }

  const trendOption = {
    tooltip: {
      trigger: 'axis',
    },
    xAxis: {
      type: 'category',
      data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月'],
    },
    yAxis: {
      type: 'value',
    },
    series: [
      {
        name: '完成订单',
        type: 'bar',
        data: [65, 59, 80, 81, 56, 55, 40],
      },
    ],
  }

  return (
    <Spin spinning={loading}>
      <div style={{ marginBottom: 16 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)}>
          返回列表
        </Button>
      </div>

      {detail && (
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <Card>
            <Space size={24}>
              <Avatar size={80} icon={<UserOutlined />} src={detail.avatar} />
              <div>
                <h2 style={{ marginBottom: 8 }}>{detail.collectorName || detail.name}</h2>
                <Space>
                  <Tag color={getCollectorStatusColor(detail.status || 'online')}>
                    {getCollectorStatusText(detail.status || 'online')}
                  </Tag>
                  <Rate disabled value={detail.avgRating || detail.rating || 0} allowHalf />
                </Space>
              </div>
            </Space>
          </Card>

          <Row gutter={[16, 16]}>
            <Col span={6}>
              <Card>
                <Statistic title="完成订单" value={detail.completedOrders || detail.orderCount || 0} />
              </Card>
            </Col>
            <Col span={6}>
              <Card>
                <Statistic
                  title="总金额"
                  value={detail.totalAmount || 0}
                  precision={2}
                  prefix="¥"
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card>
                <Statistic
                  title="总重量"
                  value={detail.totalWeight || 0}
                  suffix="kg"
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card>
                <Statistic
                  title="准时率"
                  value={detail.onTimeRate || 0}
                  suffix="%"
                />
              </Card>
            </Col>
          </Row>

          <Card title="基本信息">
            <Descriptions bordered column={2}>
              <Descriptions.Item label="手机号">{detail.phone || '-'}</Descriptions.Item>
              <Descriptions.Item label="服务区域">
                {(detail.serviceArea || []).join(', ')}
              </Descriptions.Item>
              <Descriptions.Item label="技能">
                {(detail.skills || []).join(', ')}
              </Descriptions.Item>
              <Descriptions.Item label="调价率">
                {detail.priceAdjustmentRate || 0}%
              </Descriptions.Item>
            </Descriptions>
          </Card>

          <Card title="月度绩效趋势">
            <ReactECharts option={trendOption} style={{ height: 300 }} />
          </Card>
        </Space>
      )}
    </Spin>
  )
}

export default CollectorDetail
