import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Space,
  Tag,
  Avatar,
  Modal,
  Form,
  Input,
  Select,
  message,
  Popconfirm,
  Row,
  Col,
  Transfer,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  UserOutlined,
  SearchOutlined,
  ReloadOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import type { ColumnsType, TableProps } from 'antd/es/table';
import PermissionWrapper from '@/components/PermissionWrapper';
import { PERMISSIONS } from '@/constants';
import { User, Role } from '@/types';
import { userApi, CreateUserRequest, UpdateUserRequest } from '@/services/user';
import { roleApi } from '@/services/role';

const { Option } = Select;

const UserManagement: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [roleModalVisible, setRoleModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [searchForm] = Form.useForm();
  const [form] = Form.useForm();
  const [roleForm] = Form.useForm();

  // 初始化数据
  useEffect(() => {
    fetchUsers();
    fetchRoles();
  }, []);

  // 获取用户列表
  const fetchUsers = async (params?: any) => {
    try {
      setLoading(true);
      const searchParams = {
        current: pagination.current,
        pageSize: pagination.pageSize,
        ...params,
      };
      
      const response = await userApi.getUsers(searchParams);
      setUsers(response.data.list);
      setPagination({
        ...pagination,
        current: response.data.pagination.current,
        total: response.data.pagination.total,
      });
    } catch (error) {
      message.error('获取用户列表失败');
    } finally {
      setLoading(false);
    }
  };

  // 获取角色列表
  const fetchRoles = async () => {
    try {
      const response = await roleApi.getAllRoles();
      setRoles(response.data);
    } catch (error) {
      message.error('获取角色列表失败');
    }
  };

  // 搜索用户
  const handleSearch = async () => {
    const values = await searchForm.getFieldsValue();
    await fetchUsers(values);
  };

  // 重置搜索
  const handleReset = () => {
    searchForm.resetFields();
    setPagination({ ...pagination, current: 1 });
    fetchUsers();
  };

  // 表格选择配置
  const rowSelection: TableProps<User>['rowSelection'] = {
    selectedRowKeys,
    onChange: (newSelectedRowKeys: React.Key[]) => {
      setSelectedRowKeys(newSelectedRowKeys);
    },
  };

  // 表格分页变化处理
  const handleTableChange: TableProps<User>['onChange'] = (paginationInfo) => {
    const newPagination = {
      current: paginationInfo.current || 1,
      pageSize: paginationInfo.pageSize || 10,
      total: pagination.total,
    };
    setPagination(newPagination);
    fetchUsers({ current: newPagination.current, pageSize: newPagination.pageSize });
  };

  // 表格列配置
  const columns: ColumnsType<User> = [
    {
      title: '头像',
      dataIndex: 'avatar',
      key: 'avatar',
      width: 80,
      render: (avatar, record) => (
        <Avatar src={avatar} icon={<UserOutlined />}>
          {record.nickname?.charAt(0)}
        </Avatar>
      ),
    },
    {
      title: '用户名',
      dataIndex: 'username',
      key: 'username',
    },
    {
      title: '昵称',
      dataIndex: 'nickname',
      key: 'nickname',
    },
    {
      title: '邮箱',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: '手机号',
      dataIndex: 'phone',
      key: 'phone',
    },
    {
      title: '角色',
      dataIndex: 'roles',
      key: 'roles',
      render: (roles: User['roles']) => (
        <>
          {roles.map((role) => (
            <Tag key={role.id} color="blue">
              {role.name}
            </Tag>
          ))}
        </>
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
      width: 200,
      render: (_, record) => (
        <Space size="small">
          <PermissionWrapper permission={PERMISSIONS.USER_EDIT}>
            <Button
              type="link"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            >
              编辑
            </Button>
          </PermissionWrapper>
          
          <PermissionWrapper permission={PERMISSIONS.USER_EDIT}>
            <Button
              type="link"
              size="small"
              icon={<SettingOutlined />}
              onClick={() => handleAssignRoles(record)}
            >
              分配角色
            </Button>
          </PermissionWrapper>
          
          <PermissionWrapper permission={PERMISSIONS.USER_DELETE}>
            <Popconfirm
              title="确定要删除这个用户吗？"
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

  // 处理新增用户
  const handleAdd = () => {
    setEditingUser(null);
    form.resetFields();
    setModalVisible(true);
  };

  // 处理编辑用户
  const handleEdit = (user: User) => {
    setEditingUser(user);
    form.setFieldsValue({
      username: user.username,
      nickname: user.nickname,
      email: user.email,
      phone: user.phone,
      status: user.status,
    });
    setModalVisible(true);
  };

  // 处理删除用户
  const handleDelete = async (userId: number) => {
    try {
      await userApi.deleteUser(userId);
      message.success('删除成功');
      fetchUsers();
    } catch (error) {
      message.error('删除失败');
    }
  };

  // 处理批量删除
  const handleBatchDelete = async () => {
    if (selectedRowKeys.length === 0) {
      message.warning('请选择要删除的用户');
      return;
    }
    
    try {
      await userApi.batchDeleteUsers(selectedRowKeys as number[]);
      message.success('批量删除成功');
      setSelectedRowKeys([]);
      fetchUsers();
    } catch (error) {
      message.error('批量删除失败');
    }
  };

  // 处理分配角色
  const handleAssignRoles = (user: User) => {
    setEditingUser(user);
    const userRoleIds = user.roles.map(role => role.id);
    roleForm.setFieldsValue({ roleIds: userRoleIds });
    setRoleModalVisible(true);
  };

  // 处理表单提交
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      
      if (editingUser) {
        // 更新用户
        const updateData: UpdateUserRequest = {
          username: values.username,
          nickname: values.nickname,
          email: values.email,
          phone: values.phone,
          status: values.status,
          password: values.password, // 如果提供了密码则更新
        };
        await userApi.updateUser(editingUser.id, updateData);
        message.success('更新成功');
      } else {
        // 创建用户
        const createData: CreateUserRequest = {
          username: values.username,
          password: values.password,
          nickname: values.nickname,
          email: values.email,
          phone: values.phone,
          status: values.status,
        };
        await userApi.createUser(createData);
        message.success('创建成功');
      }
      
      setModalVisible(false);
      // 创建用户后回到第一页，更新用户后保持当前页
      if (!editingUser) {
        setPagination({ ...pagination, current: 1 });
        fetchUsers({ current: 1, pageSize: pagination.pageSize });
      } else {
        fetchUsers();
      }
    } catch (error) {
      message.error(editingUser ? '更新失败' : '创建失败');
    } finally {
      setLoading(false);
    }
  };

  // 处理角色分配提交
  const handleRoleSubmit = async () => {
    try {
      const values = await roleForm.validateFields();
      if (!editingUser) return;
      
      await userApi.assignRoles(editingUser.id, { roleIds: values.roleIds });
      message.success('角色分配成功');
      setRoleModalVisible(false);
      fetchUsers();
    } catch (error) {
      message.error('角色分配失败');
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
                    placeholder="搜索用户名、昵称、邮箱"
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
                <Form.Item name="roleId">
                  <Select placeholder="选择角色" style={{ width: 150 }} allowClear>
                    {roles.map(role => (
                      <Option key={role.id} value={role.id}>{role.name}</Option>
                    ))}
                  </Select>
                </Form.Item>
                <Button icon={<SearchOutlined />} onClick={handleSearch}>搜索</Button>
                <Button icon={<ReloadOutlined />} onClick={handleReset}>重置</Button>
              </Space>
            </Col>
            <Col>
              <Space>
                <PermissionWrapper permission={PERMISSIONS.USER_DELETE}>
                  <Popconfirm
                    title="确定要删除选中的用户吗？"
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
                
                <PermissionWrapper permission={PERMISSIONS.USER_CREATE}>
                  <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={handleAdd}
                  >
                    新增用户
                  </Button>
                </PermissionWrapper>
                
                <PermissionWrapper permission={PERMISSIONS.USER_EXPORT}>
                  <Button>导出</Button>
                </PermissionWrapper>
              </Space>
            </Col>
          </Row>
        </Form>
      </Card>

      {/* 用户表格 */}
      <Card style={{ marginTop: 16 }}>
        <Table
          columns={columns}
          dataSource={users}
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

      {/* 新增/编辑用户模态框 */}
      <Modal
        title={editingUser ? '编辑用户' : '新增用户'}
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
                name="username"
                label="用户名"
                rules={[
                  { required: true, message: '请输入用户名' },
                  { min: 3, message: '用户名至少3个字符' },
                ]}
              >
                <Input placeholder="请输入用户名" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="nickname"
                label="昵称"
                rules={[{ required: true, message: '请输入昵称' }]}
              >
                <Input placeholder="请输入昵称" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="email"
                label="邮箱"
                rules={[
                  { required: true, message: '请输入邮箱' },
                  { type: 'email', message: '请输入有效的邮箱地址' },
                ]}
              >
                <Input placeholder="请输入邮箱" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="phone"
                label="手机号"
                rules={[
                  { required: true, message: '请输入手机号' },
                  { pattern: /^1[3-9]\d{9}$/, message: '请输入有效的手机号' },
                ]}
              >
                <Input placeholder="请输入手机号" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="password"
                label="密码"
                rules={[
                  { required: !editingUser, message: '请输入密码' },
                  { min: 6, message: '密码至少6个字符' },
                ]}
              >
                <Input.Password placeholder={editingUser ? '不填写则不修改密码' : '请输入密码'} />
              </Form.Item>
            </Col>
            <Col span={12}>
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
            </Col>
          </Row>
        </Form>
      </Modal>

      {/* 分配角色模态框 */}
      <Modal
        title="分配角色"
        open={roleModalVisible}
        onOk={handleRoleSubmit}
        onCancel={() => setRoleModalVisible(false)}
        width={600}
      >
        <Form form={roleForm} layout="vertical">
          <Form.Item
            name="roleIds"
            label="选择角色"
            rules={[{ required: true, message: '请选择角色' }]}
          >
            <Select
              mode="multiple"
              placeholder="请选择角色"
              style={{ width: '100%' }}
            >
              {roles.map(role => (
                <Option key={role.id} value={role.id}>
                  <Space>
                    <span>{role.name}</span>
                    <Tag color={role.status === 'active' ? 'green' : 'red'}>
                      {role.status === 'active' ? '正常' : '禁用'}
                    </Tag>
                  </Space>
                </Option>
              ))}
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default UserManagement; 