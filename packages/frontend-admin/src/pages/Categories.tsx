import React, { useEffect, useState } from 'react'
import {
  Tree,
  Card,
  Button,
  Space,
  Table,
  Tag,
  Modal,
  Form,
  Input,
  Select,
  InputNumber,
  message,
  Popconfirm,
  Spin,
} from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import type { DataNode } from 'antd/es/tree'
import { getCategoryTree, getCategoryAttributes } from '@/api/category'
import type { Category, AttributeDefinition } from '@/types'

const { TextArea } = Input

const Categories: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([])
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null)
  const [attributes, setAttributes] = useState<AttributeDefinition[]>([])
  const [loading, setLoading] = useState(false)
  const [attrModalVisible, setAttrModalVisible] = useState(false)
  const [editingAttr, setEditingAttr] = useState<AttributeDefinition | null>(null)
  const [form] = Form.useForm()

  useEffect(() => {
    loadCategories()
  }, [])

  const loadCategories = async () => {
    setLoading(true)
    try {
      const data = await getCategoryTree()
      setCategories(data)
    } catch (error) {
      message.error('加载类目失败')
    } finally {
      setLoading(false)
    }
  }

  const buildTreeData = (cats: Category[]): DataNode[] => {
    return cats.map((cat) => ({
      title: cat.name,
      key: cat.id,
      children: cat.children ? buildTreeData(cat.children) : undefined,
    }))
  }

  const findCategoryById = (cats: Category[], id: string): Category | null => {
    for (const cat of cats) {
      if (cat.id === id) return cat
      if (cat.children) {
        const found = findCategoryById(cat.children, id)
        if (found) return found
      }
    }
    return null
  }

  const handleSelect = (selectedKeys: React.Key[]) => {
    if (selectedKeys.length > 0) {
      const id = selectedKeys[0] as string
      const category = findCategoryById(categories, id)
      setSelectedCategory(category)
      loadAttributes(id)
    } else {
      setSelectedCategory(null)
      setAttributes([])
    }
  }

  const loadAttributes = async (categoryId: string) => {
    try {
      const data = await getCategoryAttributes(categoryId)
      setAttributes(data)
    } catch (error) {
      message.error('加载属性失败')
    }
  }

  const handleAddAttr = () => {
    setEditingAttr(null)
    form.resetFields()
    setAttrModalVisible(true)
  }

  const handleEditAttr = (attr: AttributeDefinition) => {
    setEditingAttr(attr)
    form.setFieldsValue(attr)
    setAttrModalVisible(true)
  }

  const handleDeleteAttr = (id: string) => {
    message.success('删除成功')
  }

  const handleAttrSubmit = async () => {
    try {
      const values = await form.validateFields()
      message.success(editingAttr ? '修改成功' : '添加成功')
      setAttrModalVisible(false)
    } catch (error) {
      console.error(error)
    }
  }

  const attrTypeMap: Record<string, string> = {
    single_select: '单选',
    multi_select: '多选',
    number: '数字',
    text: '文本',
    boolean: '布尔',
  }

  const attrColumns = [
    {
      title: '属性名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => <Tag color="blue">{attrTypeMap[type] || type}</Tag>,
    },
    {
      title: '是否必填',
      dataIndex: 'required',
      key: 'required',
      render: (required: boolean) => (required ? '是' : '否'),
    },
    {
      title: '影响价格',
      dataIndex: 'affectsPrice',
      key: 'affectsPrice',
      render: (affects: boolean) => (affects ? '是' : '否'),
    },
    {
      title: '排序',
      dataIndex: 'sort',
      key: 'sort',
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: AttributeDefinition) => (
        <Space>
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEditAttr(record)}
          >
            编辑
          </Button>
          <Popconfirm title="确定删除该属性吗？" onConfirm={() => handleDeleteAttr(record.id)}>
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <div style={{ display: 'flex', gap: 16 }}>
      <Card
        title="类目树"
        style={{ width: 320, flexShrink: 0 }}
        extra={
          <Button type="primary" size="small" icon={<PlusOutlined />}>
            新增
          </Button>
        }
      >
        <Spin spinning={loading}>
          <Tree
            showLine
            defaultExpandAll
            treeData={buildTreeData(categories)}
            onSelect={handleSelect}
          />
        </Spin>
      </Card>

      <Card
        title={selectedCategory ? `类目详情 - ${selectedCategory.name}` : '类目详情'}
        style={{ flex: 1 }}
        extra={
          <Space>
            <Button icon={<EditOutlined />}>编辑类目</Button>
            <Popconfirm title="确定删除该类目吗？">
              <Button danger icon={<DeleteOutlined />}>
                删除
              </Button>
            </Popconfirm>
          </Space>
        }
      >
        {selectedCategory ? (
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            <div>
              <h4>基本信息</h4>
              <p>类目ID：{selectedCategory.id}</p>
              <p>类目名称：{selectedCategory.name}</p>
              <p>层级：{selectedCategory.level}</p>
              <p>排序：{selectedCategory.sort}</p>
              <p>描述：{selectedCategory.description || '-'}</p>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                <h4>属性列表</h4>
                <Button type="primary" size="small" icon={<PlusOutlined />} onClick={handleAddAttr}>
                  新增属性
                </Button>
              </div>
              <Table
                columns={attrColumns}
                dataSource={attributes}
                rowKey="id"
                pagination={false}
                size="small"
              />
            </div>
          </Space>
        ) : (
          <div style={{ textAlign: 'center', padding: 60, color: '#999' }}>
            请在左侧选择一个类目查看详情
          </div>
        )}

        <Modal
          title={editingAttr ? '编辑属性' : '新增属性'}
          open={attrModalVisible}
          onOk={handleAttrSubmit}
          onCancel={() => setAttrModalVisible(false)}
          width={600}
        >
          <Form form={form} layout="vertical">
            <Form.Item
              name="name"
              label="属性名称"
              rules={[{ required: true, message: '请输入属性名称' }]}
            >
              <Input placeholder="请输入属性名称" />
            </Form.Item>
            <Form.Item
              name="type"
              label="属性类型"
              rules={[{ required: true, message: '请选择属性类型' }]}
            >
              <Select placeholder="请选择属性类型">
                <Select.Option value="single_select">单选</Select.Option>
                <Select.Option value="multi_select">多选</Select.Option>
                <Select.Option value="number">数字</Select.Option>
                <Select.Option value="text">文本</Select.Option>
                <Select.Option value="boolean">布尔</Select.Option>
              </Select>
            </Form.Item>
            <Form.Item name="required" label="是否必填" valuePropName="checked">
              <Input />
            </Form.Item>
            <Form.Item name="affectsPrice" label="是否影响价格" valuePropName="checked">
              <Input />
            </Form.Item>
            <Form.Item name="sort" label="排序">
              <InputNumber min={0} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="description" label="描述">
              <TextArea rows={3} placeholder="请输入描述" />
            </Form.Item>
          </Form>
        </Modal>
      </Card>
    </div>
  )
}

export default Categories
