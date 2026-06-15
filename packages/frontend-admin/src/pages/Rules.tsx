import React, { useEffect, useState } from 'react'
import {
  Card,
  Table,
  Button,
  Space,
  Tag,
  Modal,
  Form,
  Input,
  Select,
  InputNumber,
  Switch,
  message,
  Popconfirm,
  Row,
  Col,
  Divider,
} from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import { getRules, createRule, updateRule, deleteRule } from '@/api/rule'
import { getCategoryTree } from '@/api/category'
import type { ValuationRule, Category, RuleCondition, RuleAction } from '@/types'
import { getRuleTypeText } from '@/utils'

const Rules: React.FC = () => {
  const [rules, setRules] = useState<ValuationRule[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(false)
  const [modalVisible, setModalVisible] = useState(false)
  const [editingRule, setEditingRule] = useState<ValuationRule | null>(null)
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | undefined>()
  const [form] = Form.useForm()

  useEffect(() => {
    loadCategories()
    loadRules()
  }, [])

  const loadCategories = async () => {
    try {
      const data = await getCategoryTree()
      setCategories(data)
    } catch (error) {
      message.error('加载类目失败')
    }
  }

  const loadRules = async (categoryId?: string) => {
    setLoading(true)
    try {
      const data = await getRules(categoryId)
      setRules(data)
    } catch (error) {
      message.error('加载规则失败')
    } finally {
      setLoading(false)
    }
  }

  const handleCategoryChange = (value: string | undefined) => {
    setSelectedCategoryId(value)
    loadRules(value)
  }

  const handleAdd = () => {
    setEditingRule(null)
    form.resetFields()
    form.setFieldsValue({
      enabled: true,
      priority: 0,
      type: 'base_price',
      condition: {
        operator: 'eq',
        value: '',
      },
      action: {
        type: 'set_base_price',
        value: 0,
      },
    })
    setModalVisible(true)
  }

  const handleEdit = (rule: ValuationRule) => {
    setEditingRule(rule)
    form.setFieldsValue({
      ...rule,
      condition: rule.condition || { operator: 'eq', value: '' },
      action: rule.action || { type: 'set_base_price', value: 0 },
    })
    setModalVisible(true)
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteRule(id)
      message.success('删除成功')
      loadRules(selectedCategoryId)
    } catch (error) {
      message.error('删除失败')
    }
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      if (editingRule) {
        await updateRule(editingRule.id, values)
        message.success('更新成功')
      } else {
        await createRule(values)
        message.success('创建成功')
      }
      setModalVisible(false)
      loadRules(selectedCategoryId)
    } catch (error) {
      console.error(error)
    }
  }

  const flattenCategories = (cats: Category[]): Category[] => {
    let result: Category[] = []
    cats.forEach((cat) => {
      result.push(cat)
      if (cat.children) {
        result = result.concat(flattenCategories(cat.children))
      }
    })
    return result
  }

  const columns = [
    {
      title: '规则名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '规则类型',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => <Tag color="blue">{getRuleTypeText(type)}</Tag>,
    },
    {
      title: '优先级',
      dataIndex: 'priority',
      key: 'priority',
      width: 80,
    },
    {
      title: '状态',
      dataIndex: 'enabled',
      key: 'enabled',
      width: 80,
      render: (enabled: boolean) => (
        <Tag color={enabled ? 'green' : 'default'}>{enabled ? '启用' : '禁用'}</Tag>
      ),
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
    },
    {
      title: '操作',
      key: 'action',
      width: 180,
      render: (_: any, record: ValuationRule) => (
        <Space>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
            编辑
          </Button>
          <Popconfirm title="确定删除该规则吗？" onConfirm={() => handleDelete(record.id)}>
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  const operatorOptions = [
    { label: '等于', value: 'eq' },
    { label: '不等于', value: 'ne' },
    { label: '大于', value: 'gt' },
    { label: '小于', value: 'lt' },
    { label: '大于等于', value: 'gte' },
    { label: '小于等于', value: 'lte' },
    { label: '包含', value: 'in' },
    { label: '之间', value: 'between' },
  ]

  const actionTypeOptions = [
    { label: '设置基础价格', value: 'set_base_price' },
    { label: '增加金额', value: 'add_amount' },
    { label: '乘以比例', value: 'multiply_ratio' },
    { label: '设置最低价', value: 'set_min_price' },
    { label: '设置最高价', value: 'set_max_price' },
  ]

  return (
    <Card
      title="估价规则管理"
      extra={
        <Space>
          <Select
            placeholder="按类目筛选"
            style={{ width: 200 }}
            allowClear
            value={selectedCategoryId}
            onChange={handleCategoryChange}
            options={flattenCategories(categories).map((c) => ({ label: c.name, value: c.id }))}
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            新增规则
          </Button>
        </Space>
      }
    >
      <Table columns={columns} dataSource={rules} rowKey="id" loading={loading} />

      <Modal
        title={editingRule ? '编辑规则' : '新增规则'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={800}
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="name"
                label="规则名称"
                rules={[{ required: true, message: '请输入规则名称' }]}
              >
                <Input placeholder="请输入规则名称" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="categoryId"
                label="所属类目"
                rules={[{ required: true, message: '请选择类目' }]}
              >
                <Select placeholder="请选择类目">
                  {flattenCategories(categories).map((cat) => (
                    <Select.Option key={cat.id} value={cat.id}>
                      {cat.name}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="type"
                label="规则类型"
                rules={[{ required: true, message: '请选择规则类型' }]}
              >
                <Select placeholder="请选择规则类型">
                  <Select.Option value="base_price">基础价格</Select.Option>
                  <Select.Option value="attribute_modifier">属性调价</Select.Option>
                  <Select.Option value="condition_modifier">条件调价</Select.Option>
                  <Select.Option value="market_modifier">市场调价</Select.Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="priority" label="优先级">
                <InputNumber min={0} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="enabled" label="启用状态" valuePropName="checked">
            <Switch />
          </Form.Item>

          <Divider orientation="left">规则条件</Divider>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name={['condition', 'operator']} label="条件运算符">
                <Select options={operatorOptions} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name={['condition', 'value']} label="条件值">
                <Input placeholder="请输入条件值" />
              </Form.Item>
            </Col>
          </Row>

          <Divider orientation="left">规则动作</Divider>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name={['action', 'type']} label="动作类型">
                <Select options={actionTypeOptions} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name={['action', 'value']} label="数值">
                <InputNumber min={0} style={{ width: '100%' }} step={0.01} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="description" label="描述">
            <Input.TextArea rows={3} placeholder="请输入规则描述" />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  )
}

export default Rules
