import React, { useState, useEffect } from 'react';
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
  message,
  Popconfirm,
  Row,
  Col,
  Tree,
  Tabs,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  ReloadOutlined,
  FolderOutlined,
  FileOutlined,
} from '@ant-design/icons';
import type { ColumnsType, TableProps } from 'antd/es/table';
import PermissionWrapper from '@/components/PermissionWrapper';
import { PERMISSIONS } from '@/constants';
import { Permission } from '@/types';
import { permissionApi, CreatePermissionRequest, UpdatePermissionRequest, PermissionTreeNode } from '@/services/permission';

const { Option } = Select;
const { TextArea } = Input;
const { TabPane } = Tabs;

const PermissionManagement: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingPermission, setEditingPermission] = useState<Permission | null>(null);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [permissionTree, setPermissionTree] = useState<PermissionTreeNode[]>([]);
  const [parentPermissions, setParentPermissions] = useState<Permission[]>([]);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [searchForm] = Form.useForm();
  const [form] = Form.useForm();

  // 初始化数据
  useEffect(() => {
    fetchPermissions();
    fetchPermissionTree();
    fetchParentPermissions();
  }, []);

  // 获取权限列表
  const fetchPermissions = async (params?: any) => {
    try {
      setLoading(true);
      const searchParams = {
        current: pagination.current,
        pageSize: pagination.pageSize,
        ...params,
      };
      
      const response = await permissionApi.getPermissions(searchParams);
      setPermissions(response.data.list);
      setPagination({
        ...pagination,
        current: response.data.pagination.current,
        total: response.data.pagination.total,
      });
    } catch (error) {
      message.error('获取权限列表失败');
    } finally {
      setLoading(false);
    }
  };

  // 获取权限树
  const fetchPermissionTree = async () => {
    try {
      const response = await permissionApi.getPermissionTree();
      setPermissionTree(response.data);
    } catch (error) {
      message.error('获取权限树失败');
    }
  };

  // 获取父权限列表
  const fetchParentPermissions = async () => {
    try {
      const response = await permissionApi.getAllPermissions();
      // 只显示 menu 类型的权限作为父权限选项
      const menuPermissions = response.data.filter(p => p.type === 'menu');
      setParentPermissions(menuPermissions);
    } catch (error) {
      message.error('获取父权限列表失败');
    }
  };

  // 搜索权限
  const handleSearch = async () => {
    const values = await searchForm.getFieldsValue();
    await fetchPermissions(values);
  };

  // 重置搜索
  const handleReset = () => {
    searchForm.resetFields();
    setPagination({ ...pagination, current: 1 });
    fetchPermissions();
  };

  // 表格选择配置
  const rowSelection: TableProps<Permission>['rowSelection'] = {
    selectedRowKeys,
    onChange: (newSelectedRowKeys: React.Key[]) => {
      setSelectedRowKeys(newSelectedRowKeys);
    },
  };

  // 表格分页变化处理
  const handleTableChange: TableProps<Permission>['onChange'] = (paginationInfo) => {
    const newPagination = {
      current: paginationInfo.current || 1,
      pageSize: paginationInfo.pageSize || 10,
      total: pagination.total,
    };
    setPagination(newPagination);
    fetchPermissions({ current: newPagination.current, pageSize: newPagination.pageSize });
  };

  // 表格列配置
  const columns: ColumnsType<Permission> = [
    {
      title: '权限名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '权限代码',
      dataIndex: 'code',
      key: 'code',
      render: (code: string) => (
        <code style={{ backgroundColor: '#f5f5f5', padding: '2px 6px', borderRadius: '3px' }}>
          {code}
        </code>
      ),
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => {
        const typeMap = {
          menu: { color: 'blue', text: '菜单' },
          button: { color: 'green', text: '按钮' },
          api: { color: 'orange', text: 'API' },
        };
        const config = typeMap[type as keyof typeof typeMap];
        return <Tag color={config.color}>{config.text}</Tag>;
      },
    },
    {
      title: '资源',
      dataIndex: 'resource',
      key: 'resource',
    },
    {
      title: '操作',
      dataIndex: 'action',
      key: 'action',
    },
    {
      title: '父权限',
      dataIndex: 'parent',
      key: 'parent',
      render: (parent: Permission) => parent ? parent.name : '-',
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      key: 'createTime',
    },
    {
      title: '操作',
      key: 'actions',
      width: 200,
      render: (_, record) => (
        <Space size="small">
          <PermissionWrapper permission={PERMISSIONS.PERMISSION_EDIT}>
            <Button
              type="link"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            >
              编辑
            </Button>
          </PermissionWrapper>
          
          <PermissionWrapper permission={PERMISSIONS.PERMISSION_DELETE}>
            <Popconfirm
              title="确定要删除这个权限吗？"
              onConfirm={() => handleDelete(record.id)}
              okText="确定"
              cancelText="取消"
            >
              <Button
                type="link"
                size="small"
                danger
                icon={<DeleteOutlined />}
              >
                删除
              </Button>
            </Popconfirm>
          </PermissionWrapper>
        </Space>
      ),
    },
  ];

  // 渲染权限树
  const renderTreeNodes = (nodes: PermissionTreeNode[]): any[] => {
    return nodes.map(node => ({
      title: (
        <span>
          {node.type === 'menu' ? <FolderOutlined /> : <FileOutlined />}
          <span style={{ marginLeft: 8 }}>{node.name}</span>
          <Tag size="small" style={{ marginLeft: 8 }}>
            {node.type === 'menu' ? '菜单' : node.type === 'button' ? '按钮' : 'API'}
          </Tag>
        </span>
      ),
      key: node.id,
      children: node.children ? renderTreeNodes(node.children) : [],
    }));
  };

  // 处理新增权限
  const handleAdd = () => {
    setEditingPermission(null);
    form.resetFields();
    setModalVisible(true);
  };

  // 处理编辑权限
  const handleEdit = (permission: Permission) => {
    setEditingPermission(permission);
    form.setFieldsValue({
      code: permission.code,
      name: permission.name,
      type: permission.type,
      resource: permission.resource,
      action: permission.action,
      description: permission.description,
      parentId: permission.parentId,
    });
    setModalVisible(true);
  };

  // 处理删除权限
  const handleDelete = async (permissionId: number) => {
    try {
      await permissionApi.deletePermission(permissionId);
      message.success('删除成功');
      fetchPermissions();
      fetchPermissionTree();
    } catch (error) {
      message.error('删除失败');
    }
  };

  // 处理批量删除
  const handleBatchDelete = async () => {
    if (selectedRowKeys.length === 0) {
      message.warning('请选择要删除的权限');
      return;
    }
    
    try {
      await permissionApi.batchDeletePermissions(selectedRowKeys as number[]);
      message.success('批量删除成功');
      setSelectedRowKeys([]);
      fetchPermissions();
      fetchPermissionTree();
    } catch (error) {
      message.error('批量删除失败');
    }
  };

  // 处理表单提交
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      
      if (editingPermission) {
        // 更新权限
        const updateData: UpdatePermissionRequest = {
          code: values.code,
          name: values.name,
          type: values.type,
          resource: values.resource,
          action: values.action,
          description: values.description,
          parentId: values.parentId || undefined,
        };
        await permissionApi.updatePermission(editingPermission.id, updateData);
        message.success('更新成功');
      } else {
        // 创建权限
        const createData: CreatePermissionRequest = {
          code: values.code,
          name: values.name,
          type: values.type,
          resource: values.resource,
          action: values.action,
          description: values.description,
          parentId: values.parentId || undefined,
        };
        await permissionApi.createPermission(createData);
        message.success('创建成功');
      }
      
      setModalVisible(false);
      // 创建权限后回到第一页，更新权限后保持当前页
      if (!editingPermission) {
        setPagination({ ...pagination, current: 1 });
        fetchPermissions({ current: 1, pageSize: pagination.pageSize });
      } else {
        fetchPermissions();
      }
      fetchPermissionTree();
      fetchParentPermissions();
    } catch (error) {
      message.error(editingPermission ? '更新失败' : '创建失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {/* 页面头部 */}
      <Card>
        <Form form={searchForm} layout="inline">
          <Row gutter={[16, 16]} style={{ width: '100%' }}>
            <Col flex="auto">
              <Space wrap>
                <Form.Item name="keyword">
                  <Input.Search
                    placeholder="搜索权限名称、代码、描述"
                    style={{ width: 300 }}
                    onSearch={handleSearch}
                  />
                </Form.Item>
                <Form.Item name="type">
                  <Select placeholder="选择类型" style={{ width: 120 }} allowClear>
                    <Option value="menu">菜单</Option>
                    <Option value="button">按钮</Option>
                    <Option value="api">API</Option>
                  </Select>
                </Form.Item>
                <Form.Item name="resource">
                  <Input placeholder="资源" style={{ width: 120 }} />
                </Form.Item>
                <Button icon={<SearchOutlined />} onClick={handleSearch}>搜索</Button>
                <Button icon={<ReloadOutlined />} onClick={handleReset}>重置</Button>
              </Space>
            </Col>
            <Col>
              <Space>
                <PermissionWrapper permission={PERMISSIONS.PERMISSION_DELETE}>
                  <Popconfirm
                    title="确定要删除选中的权限吗？"
                    onConfirm={handleBatchDelete}
                    disabled={selectedRowKeys.length === 0}
                  >
                    <Button 
                      danger 
                      disabled={selectedRowKeys.length === 0}
                    >
                      批量删除
                    </Button>
                  </Popconfirm>
                </PermissionWrapper>
                
                <PermissionWrapper permission={PERMISSIONS.PERMISSION_CREATE}>
                  <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={handleAdd}
                  >
                    新增权限
                  </Button>
                </PermissionWrapper>
              </Space>
            </Col>
          </Row>
        </Form>
      </Card>

      {/* 权限内容 */}
      <Card style={{ marginTop: 16 }}>
        <Tabs defaultActiveKey="table">
          <TabPane tab="表格视图" key="table">
            <Table
              columns={columns}
              dataSource={permissions}
              rowKey="id"
              loading={loading}
              rowSelection={rowSelection}
              pagination={{
                current: pagination.current,
                pageSize: pagination.pageSize,
                total: pagination.total,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total, range) =>
                  `共 ${total} 条记录，当前显示 ${range[0]}-${range[1]} 条`,
              }}
              onChange={handleTableChange}
            />
          </TabPane>
          <TabPane tab="树形视图" key="tree">
            <Tree
              showLine
              showIcon
              defaultExpandAll
              treeData={renderTreeNodes(permissionTree)}
              height={500}
            />
          </TabPane>
        </Tabs>
      </Card>

      {/* 新增/编辑权限模态框 */}
      <Modal
        title={editingPermission ? '编辑权限' : '新增权限'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        confirmLoading={loading}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          style={{ marginTop: 24 }}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="name"
                label="权限名称"
                rules={[
                  { required: true, message: '请输入权限名称' },
                  { max: 50, message: '权限名称不能超过50个字符' },
                ]}
              >
                <Input placeholder="请输入权限名称" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="code"
                label="权限代码"
                rules={[
                  { required: true, message: '请输入权限代码' },
                  { min: 2, message: '权限代码至少2个字符' },
                  { max: 100, message: '权限代码不能超过100个字符' },
                  { pattern: /^[a-zA-Z][a-zA-Z0-9:_-]*$/, message: '权限代码只能包含字母、数字、冒号、下划线和连字符，且以字母开头' },
                ]}
              >
                <Input placeholder="如: user:create" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="type"
                label="权限类型"
                rules={[{ required: true, message: '请选择权限类型' }]}
              >
                <Select placeholder="请选择权限类型">
                  <Option value="menu">菜单</Option>
                  <Option value="button">按钮</Option>
                  <Option value="api">API</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="parentId"
                label="父权限"
              >
                <Select placeholder="选择父权限" allowClear>
                  {parentPermissions.map(permission => (
                    <Option key={permission.id} value={permission.id}>
                      {permission.name}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="resource"
                label="资源"
                rules={[
                  { required: true, message: '请输入资源' },
                  { max: 50, message: '资源不能超过50个字符' },
                ]}
              >
                <Input placeholder="如: user" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="action"
                label="操作"
                rules={[
                  { required: true, message: '请输入操作' },
                  { max: 50, message: '操作不能超过50个字符' },
                ]}
              >
                <Input placeholder="如: create" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="description"
            label="描述"
            rules={[
              { max: 255, message: '描述不能超过255个字符' },
            ]}
          >
            <TextArea rows={4} placeholder="请输入描述" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default PermissionManagement; 