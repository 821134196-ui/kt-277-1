import React, { useEffect, useState } from 'react'
import { Row, Col, Card, Statistic, Table, Spin, Space } from 'antd'
import {
  ShoppingOutlined,
  DollarOutlined,
  DatabaseOutlined,
  EnvironmentOutlined,
  UserOutlined,
} from '@ant-design/icons'
import ReactECharts from 'echarts-for-react'
import { getOverviewStats, getCategoryStats, getTrendData, getCollectorPerformanceList } from '@/api/stats'
import type { RecycleStats, CategoryStats, TrendDataPoint, CollectorPerformance } from '@/types'
import { formatMoney, formatWeight } from '@/utils'

const Dashboard: React.FC = () => {
  const [loading, setLoading] = useState(false)
  const [overview, setOverview] = useState<RecycleStats | null>(null)
  const [categoryStats, setCategoryStats] = useState<CategoryStats[]>([])
  const [trendData, setTrendData] = useState<TrendDataPoint[]>([])
  const [collectorPerformance, setCollectorPerformance] = useState<CollectorPerformance[]>([])

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const [overviewData, categoryData, trendDataResp, collectorData] = await Promise.all([
        getOverviewStats(),
        getCategoryStats(),
        getTrendData('day'),
        getCollectorPerformanceList(),
      ])
      setOverview(overviewData)
      setCategoryStats(categoryData)
      setTrendData(trendDataResp)
      setCollectorPerformance(collectorData)
    } catch (error) {
      console.error('加载数据失败', error)
    } finally {
      setLoading(false)
    }
  }

  const trendOption = {
    tooltip: {
      trigger: 'axis',
    },
    legend: {
      data: ['订单数', '金额'],
    },
    xAxis: {
      type: 'category',
      data: trendData.map((item) => item.date),
    },
    yAxis: [
      {
        type: 'value',
        name: '订单数',
      },
      {
        type: 'value',
        name: '金额(元)',
      },
    ],
    series: [
      {
        name: '订单数',
        type: 'bar',
        data: trendData.map((item) => item.orders),
      },
      {
        name: '金额',
        type: 'line',
        yAxisIndex: 1,
        data: trendData.map((item) => item.amount),
        smooth: true,
      },
    ],
  }

  const pieOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)',
    },
    legend: {
      orient: 'vertical',
      right: 10,
      top: 'center',
    },
    series: [
      {
        name: '品类分布',
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['40%', '50%'],
        data: categoryStats.map((item) => ({
          value: item.orderCount,
          name: item.categoryName,
        })),
        label: {
          show: false,
        },
      },
    ],
  }

  const collectorColumns = [
    {
      title: '排名',
      dataIndex: 'rank',
      key: 'rank',
      width: 80,
      render: (_: any, __: any, index: number) => (
        <span
          style={{
            color: index < 3 ? '#f5222d' : '#666',
            fontWeight: index < 3 ? 'bold' : 'normal',
          }}
        >
          {index + 1}
        </span>
      ),
    },
    {
      title: '回收员',
      dataIndex: 'collectorName',
      key: 'collectorName',
    },
    {
      title: '完成订单',
      dataIndex: 'completedOrders',
      key: 'completedOrders',
    },
    {
      title: '总金额',
      dataIndex: 'totalAmount',
      key: 'totalAmount',
      render: (val: number) => formatMoney(val),
    },
    {
      title: '评分',
      dataIndex: 'avgRating',
      key: 'avgRating',
      render: (val: number) => val.toFixed(1),
    },
  ]

  return (
    <Spin spinning={loading}>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <Row gutter={[16, 16]}>
          <Col span={4.8}>
            <Card>
              <Statistic
                title="总订单数"
                value={overview?.totalOrders || 0}
                prefix={<ShoppingOutlined style={{ color: '#1890ff' }} />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col span={4.8}>
            <Card>
              <Statistic
                title="总重量"
                value={overview?.totalWeight || 0}
                suffix="kg"
                prefix={<DatabaseOutlined style={{ color: '#52c41a' }} />}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col span={4.8}>
            <Card>
              <Statistic
                title="总金额"
                value={overview?.totalAmount || 0}
                precision={2}
                prefix="¥"
                valueStyle={{ color: '#faad14' }}
              />
            </Card>
          </Col>
          <Col span={4.8}>
            <Card>
              <Statistic
                title="减碳量"
                value={overview?.totalCarbonReduction || 0}
                suffix="kg"
                prefix={<EnvironmentOutlined style={{ color: '#13c2c2' }} />}
                valueStyle={{ color: '#13c2c2' }}
              />
            </Card>
          </Col>
          <Col span={4.8}>
            <Card>
              <Statistic
                title="用户数"
                value={overview?.totalUsers || 0}
                prefix={<UserOutlined style={{ color: '#722ed1' }} />}
                valueStyle={{ color: '#722ed1' }}
              />
            </Card>
          </Col>
        </Row>

        <Row gutter={[16, 16]}>
          <Col span={16}>
            <Card title="近30天趋势">
              <ReactECharts option={trendOption} style={{ height: 350 }} />
            </Card>
          </Col>
          <Col span={8}>
            <Card title="品类分布">
              <ReactECharts option={pieOption} style={{ height: 350 }} />
            </Card>
          </Col>
        </Row>

        <Card title="回收员绩效排名">
          <Table
            columns={collectorColumns}
            dataSource={collectorPerformance}
            rowKey="collectorId"
            pagination={false}
          />
        </Card>
      </Space>
    </Spin>
  )
}

export default Dashboard
