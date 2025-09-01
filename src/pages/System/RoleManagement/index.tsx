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
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  ReloadOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import type { ColumnsType, TableProps } from 'antd/es/table';
import type { TreeProps } from 'antd/es/tree';
import PermissionWrapper from '@/components/PermissionWrapper';
import { PERMISSIONS } from '@/constants';
import { Role, Permission } from '@/types';
import { roleApi, CreateRoleRequest, UpdateRoleRequest } from '@/services/role';
import { permissionApi } from '@/services/permission';

const { Option } = Select;
const { TextArea } = Input;

const RoleManagement: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [permissionModalVisible, setPermissionModalVisible] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [permissionTree, setPermissionTree] = useState<any[]>([]);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [searchForm] = Form.useForm();
  const [form] = Form.useForm();
  const [permissionForm] = Form.useForm();

  // 初始化数据
  useEffect(() => {
    fetchRoles();
    fetchPermissions();
    fetchPermissionTree();
  }, []);

  // 获取角色列表
  const fetchRoles = async (params?: any) => {
    try {
      setLoading(true);
      const searchParams = {
        current: pagination.current,
        pageSize: pagination.pageSize,
        ...params,
      };
      
      const response = await roleApi.getRoles(searchParams);
      setRoles(response.data.list);
      setPagination({
        ...pagination,
        current: response.data.pagination.current,
        total: response.data.pagination.total,
      });
    } catch (error) {
      message.error('获取角色列表失败');
    } finally {
      setLoading(false);
    }
  };

  // 获取权限列表
  const fetchPermissions = async () => {
    try {
      const response = await permissionApi.getAllPermissions();
      setPermissions(response.data);
    } catch (error) {
      message.error('获取权限列表失败');
    }
  };

  // 获取权限树
  const fetchPermissionTree = async () => {
    try {
      const response = await permissionApi.getPermissionTree();
      const treeData = buildTreeData(response.data);
      setPermissionTree(treeData);
    } catch (error) {
      message.error('获取权限树失败');
    }
  };

  // 构建权限树数据
  const buildTreeData = (nodes: any[]): any[] => {
    return nodes.map(node => ({
      title: node.name,
      key: node.id,
      children: node.children ? buildTreeData(node.children) : [],
    }));
  };

  // 搜索角色
  const handleSearch = async () => {
    const values = await searchForm.getFieldsValue();
    await fetchRoles(values);
  };

  // 重置搜索
  const handleReset = () => {
    searchForm.resetFields();
    setPagination({ ...pagination, current: 1 });
    fetchRoles();
  };

  // 表格选择配置
  const rowSelection: TableProps<Role>['rowSelection'] = {
    selectedRowKeys,
    onChange: (newSelectedRowKeys: React.Key[]) => {
      setSelectedRowKeys(newSelectedRowKeys);
    },
  };

  // 表格分页变化处理
  const handleTableChange: TableProps<Role>['onChange'] = (paginationInfo) => {
    const newPagination = {
      current: paginationInfo.current || 1,
      pageSize: paginationInfo.pageSize || 10,
      total: pagination.total,
    };
    setPagination(newPagination);
    fetchRoles({ current: newPagination.current, pageSize: newPagination.pageSize });
  };

  // 表格列配置
  const columns: ColumnsType<Role> = [
    {
      title: '角色名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '角色代码',
      dataIndex: 'code',
      key: 'code',
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
    },
    {
      title: '权限数量',
      dataIndex: 'permissions',
      key: 'permissions',
      render: (permissions: Permission[]) => (
        <Tag color="blue">{permissions?.length || 0}</Tag>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'active' ? 'green' : 'red'}>
          {status === 'active' ? '正常' : '禁用'}
        </Tag>
      ),
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      key: 'createTime',
    },
    {
      title: '操作',
      key: 'action',
      width: 250,
      render: (_, record) => (
        <Space size="small">
          <PermissionWrapper permission={PERMISSIONS.ROLE_EDIT}>
            <Button
              type="link"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            >
              编辑
            </Button>
          </PermissionWrapper>
          
          <PermissionWrapper permission={PERMISSIONS.ROLE_EDIT}>
            <Button
              type="link"
              size="small"
              icon={<SettingOutlined />}
              onClick={() => handleAssignPermissions(record)}
            >
              分配权限
            </Button>
          </PermissionWrapper>
          
          <PermissionWrapper permission={PERMISSIONS.ROLE_DELETE}>
            <Popconfirm
              title="确定要删除这个角色吗？"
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

  // 处理新增角色
  const handleAdd = () => {
    setEditingRole(null);
    form.resetFields();
    setModalVisible(true);
  };

  // 处理编辑角色
  const handleEdit = (role: Role) => {
    setEditingRole(role);
    form.setFieldsValue({
      name: role.name,
      code: role.code,
      description: role.description,
      status: role.status,
    });
    setModalVisible(true);
  };

  // 处理删除角色
  const handleDelete = async (roleId: number) => {
    try {
      await roleApi.deleteRole(roleId);
      message.success('删除成功');
      fetchRoles();
    } catch (error) {
      message.error('删除失败');
    }
  };

  // 处理批量删除
  const handleBatchDelete = async () => {
    if (selectedRowKeys.length === 0) {
      message.warning('请选择要删除的角色');
      return;
    }
    
    try {
      await roleApi.batchDeleteRoles(selectedRowKeys as number[]);
      message.success('批量删除成功');
      setSelectedRowKeys([]);
      fetchRoles();
    } catch (error) {
      message.error('批量删除失败');
    }
  };

  // 处理分配权限
  const handleAssignPermissions = (role: Role) => {
    setEditingRole(role);
    const rolePermissionIds = role.permissions?.map(permission => permission.id) || [];
    permissionForm.setFieldsValue({ permissionIds: rolePermissionIds });
    setPermissionModalVisible(true);
  };

  // 处理表单提交
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      
      if (editingRole) {
        // 更新角色
        const updateData: UpdateRoleRequest = {
          name: values.name,
          code: values.code,
          description: values.description,
          status: values.status,
        };
        await roleApi.updateRole(editingRole.id, updateData);
        message.success('更新成功');
      } else {
        // 创建角色
        const createData: CreateRoleRequest = {
          name: values.name,
          code: values.code,
          description: values.description,
          status: values.status,
        };
        await roleApi.createRole(createData);
        message.success('创建成功');
      }
      
      setModalVisible(false);
      // 创建角色后回到第一页，更新角色后保持当前页
      if (!editingRole) {
        setPagination({ ...pagination, current: 1 });
        fetchRoles({ current: 1, pageSize: pagination.pageSize });
      } else {
        fetchRoles();
      }
    } catch (error) {
      message.error(editingRole ? '更新失败' : '创建失败');
    } finally {
      setLoading(false);
    }
  };

  // 处理权限分配提交
  const handlePermissionSubmit = async () => {
    try {
      const values = await permissionForm.validateFields();
      if (!editingRole) return;
      
      await roleApi.assignPermissions(editingRole.id, { permissionIds: values.permissionIds });
      message.success('权限分配成功');
      setPermissionModalVisible(false);
      fetchRoles();
    } catch (error) {
      message.error('权限分配失败');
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
                    placeholder="搜索角色名称、代码、描述"
                    style={{ width: 300 }}
                    onSearch={handleSearch}
                  />
                </Form.Item>
                <Form.Item name="status">
                  <Select placeholder="选择状态" style={{ width: 120 }} allowClear>
                    <Option value="active">正常</Option>
                    <Option value="inactive">禁用</Option>
                  </Select>
                </Form.Item>
                <Button icon={<SearchOutlined />} onClick={handleSearch}>搜索</Button>
                <Button icon={<ReloadOutlined />} onClick={handleReset}>重置</Button>
              </Space>
            </Col>
            <Col>
              <Space>
                <PermissionWrapper permission={PERMISSIONS.ROLE_DELETE}>
                  <Popconfirm
                    title="确定要删除选中的角色吗？"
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
                
                <PermissionWrapper permission={PERMISSIONS.ROLE_CREATE}>
                  <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={handleAdd}
                  >
                    新增角色
                  </Button>
                </PermissionWrapper>
              </Space>
            </Col>
          </Row>
        </Form>
      </Card>

      {/* 角色表格 */}
      <Card style={{ marginTop: 16 }}>
        <Table
          columns={columns}
          dataSource={roles}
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
      </Card>

      {/* 新增/编辑角色模态框 */}
      <Modal
        title={editingRole ? '编辑角色' : '新增角色'}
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
                label="角色名称"
                rules={[
                  { required: true, message: '请输入角色名称' },
                  { max: 50, message: '角色名称不能超过50个字符' },
                ]}
              >
                <Input placeholder="请输入角色名称" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="code"
                label="角色代码"
                rules={[
                  { required: true, message: '请输入角色代码' },
                  { min: 2, message: '角色代码至少2个字符' },
                  { max: 50, message: '角色代码不能超过50个字符' },
                  { pattern: /^[a-zA-Z_][a-zA-Z0-9_]*$/, message: '角色代码只能包含字母、数字和下划线，且以字母或下划线开头' },
                ]}
              >
                <Input placeholder="请输入角色代码" />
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

          <Form.Item
            name="status"
            label="状态"
            rules={[{ required: true, message: '请选择状态' }]}
          >
            <Select placeholder="请选择状态">
              <Option value="active">正常</Option>
              <Option value="inactive">禁用</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      {/* 分配权限模态框 */}
      <Modal
        title="分配权限"
        open={permissionModalVisible}
        onOk={handlePermissionSubmit}
        onCancel={() => setPermissionModalVisible(false)}
        width={800}
        style={{ top: 20 }}
      >
        <Form form={permissionForm} layout="vertical">
          <Form.Item
            name="permissionIds"
            label="选择权限"
            rules={[{ required: true, message: '请选择权限' }]}
            valuePropName="checkedKeys"
            trigger="onCheck"
          >
            <Tree
              checkable
              defaultExpandAll
              treeData={permissionTree}
              height={400}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default RoleManagement; 