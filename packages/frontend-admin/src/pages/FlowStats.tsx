import React, { useEffect, useState } from 'react'
import {
  Card,
  Row,
  Col,
  Statistic,
  DatePicker,
  Space,
  Spin,
  message,
} from 'antd'
import { EnvironmentOutlined, DatabaseOutlined, BarChartOutlined } from '@ant-design/icons'
import ReactECharts from 'echarts-for-react'
import { getCarbonStats, getCarbonStatsByCategory, getCarbonStatsByDestination } from '@/api/flow'
import type { CarbonReductionStats } from '@/types'
import { formatWeight } from '@/utils'
import dayjs from 'dayjs'

const { RangePicker } = DatePicker

const FlowStats: React.FC = () => {
  const [loading, setLoading] = useState(false)
  const [carbonStats, setCarbonStats] = useState<CarbonReductionStats | null>(null)
  const [byCategory, setByCategory] = useState<any[]>([])
  const [byDestination, setByDestination] = useState<any[]>([])
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs] | null>(null)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const params = dateRange
        ? {
            startDate: dateRange[0].format('YYYY-MM-DD'),
            endDate: dateRange[1].format('YYYY-MM-DD'),
          }
        : {}

      const [stats, categoryData, destinationData] = await Promise.all([
        getCarbonStats(params),
        getCarbonStatsByCategory(params),
        getCarbonStatsByDestination(params),
      ])

      setCarbonStats(stats)
      setByCategory(categoryData || [])
      setByDestination(destinationData || [])
    } catch (error) {
      message.error('加载减碳统计失败')
    } finally {
      setLoading(false)
    }
  }

  const handleDateChange = (dates: any) => {
    setDateRange(dates)
  }

  const handleSearch = () => {
    loadData()
  }

  const categoryPieOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c}kg ({d}%)',
    },
    legend: {
      orient: 'vertical',
      right: 10,
      top: 'center',
    },
    series: [
      {
        name: '减碳量',
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['40%', '50%'],
        data: byCategory.map((item) => ({
          value: item.carbonReduction || 0,
          name: item.categoryName || item.categoryId,
        })),
      },
    ],
  }

  const destinationBarOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow',
      },
    },
    xAxis: {
      type: 'category',
      data: byDestination.map((item) => {
        const map: Record<string, string> = {
          refurbish: '翻新再利用',
          resell: '二手转售',
          dismantle: '拆解回收',
          eco_dispose: '环保处理',
        }
        return item.destinationName || map[item.destination] || item.destination
      }),
    },
    yAxis: {
      type: 'value',
      name: '减碳量(kg)',
    },
    series: [
      {
        name: '减碳量',
        type: 'bar',
        data: byDestination.map((item) => item.carbonReduction || 0),
        itemStyle: {
          color: '#52c41a',
        },
      },
    ],
  }

  const categoryBarOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow',
      },
    },
    xAxis: {
      type: 'value',
      name: '减碳量(kg)',
    },
    yAxis: {
      type: 'category',
      data: byCategory.map((item) => item.categoryName || item.categoryId),
    },
    series: [
      {
        name: '减碳量',
        type: 'bar',
        data: byCategory.map((item) => item.carbonReduction || 0),
        itemStyle: {
          color: '#13c2c2',
        },
      },
    ],
  }

  return (
    <Spin spinning={loading}>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <Card
          title="减碳统计"
          extra={
            <Space>
              <RangePicker onChange={handleDateChange} />
              <button
                className="ant-btn ant-btn-primary"
                onClick={handleSearch}
                style={{ height: 32 }}
              >
                查询
              </button>
            </Space>
          }
        >
          <Row gutter={[16, 16]}>
            <Col span={8}>
              <Card>
                <Statistic
                  title="总减碳量"
                  value={carbonStats?.totalCarbonReduction || 0}
                  precision={2}
                  suffix="kg"
                  prefix={<LeafOutlined style={{ color: '#52c41a' }} />}
                  valueStyle={{ color: '#52c41a' }}
                />
              </Card>
            </Col>
            <Col span={8}>
              <Card>
                <Statistic
                  title="总回收重量"
                  value={carbonStats?.totalWeight || 0}
                  precision={2}
                  suffix="kg"
                  prefix={<DatabaseOutlined style={{ color: '#1890ff' }} />}
                  valueStyle={{ color: '#1890ff' }}
                />
              </Card>
            </Col>
            <Col span={8}>
              <Card>
                <Statistic
                  title="去向量"
                  value={byDestination.length || 0}
                  prefix={<BarChartOutlined style={{ color: '#722ed1' }} />}
                  valueStyle={{ color: '#722ed1' }}
                />
              </Card>
            </Col>
          </Row>
        </Card>

        <Row gutter={[16, 16]}>
          <Col span={12}>
            <Card title="品类减碳分布">
              <ReactECharts option={categoryPieOption} style={{ height: 350 }} />
            </Card>
          </Col>
          <Col span={12}>
            <Card title="去向减碳统计">
              <ReactECharts option={destinationBarOption} style={{ height: 350 }} />
            </Card>
          </Col>
        </Row>

        <Card title="各品类减碳详情">
          <ReactECharts option={categoryBarOption} style={{ height: 400 }} />
        </Card>
      </Space>
    </Spin>
  )
}

export default FlowStats
