import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import {
  Form,
  Input,
  Button,
  Card,
  Checkbox,
  message,
  Layout,
  Typography,
} from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useAuthStore } from '@/store/authStore';
import { LoginForm } from '@/types';
import './index.css';

const { Content } = Layout;
const { Title, Text } = Typography;

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login, isLoggedIn, isLoading } = useAuthStore();
  const [form] = Form.useForm();

  // 如果已经登录，重定向到仪表板
  if (isLoggedIn) {
    return <Navigate to="/dashboard" replace />;
  }

  // 处理登录提交
  const handleSubmit = async (values: LoginForm) => {
    try {
      const success = await login(values);
      if (success) {
        navigate('/dashboard');
      }
    } catch (error) {
      console.error('Login error:', error);
    }
  };

  // 处理登录失败
  const handleSubmitFailed = (errorInfo: any) => {
    console.error('Failed:', errorInfo);
    message.error('请检查输入信息');
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Content style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      }}>
        <Card
          style={{
            width: 400,
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
            borderRadius: '12px',
          }}
        >
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <Title level={2} style={{ marginBottom: 8 }}>
              React Admin
            </Title>
            <Text type="secondary">
              管理后台系统
            </Text>
          </div>

          <Form
            form={form}
            name="login"
            initialValues={{
              username: 'admin',
              password: 'admin123',
              remember: true,
            }}
            onFinish={handleSubmit}
            onFinishFailed={handleSubmitFailed}
            size="large"
          >
            <Form.Item
              name="username"
              rules={[
                {
                  required: true,
                  message: '请输入用户名',
                },
                {
                  min: 3,
                  message: '用户名至少3个字符',
                },
              ]}
            >
              <Input
                prefix={<UserOutlined />}
                placeholder="用户名"
                autoComplete="username"
              />
            </Form.Item>

            <Form.Item
              name="password"
              rules={[
                {
                  required: true,
                  message: '请输入密码',
                },
                {
                  min: 6,
                  message: '密码至少6个字符',
                },
              ]}
            >
              <Input.Password
                prefix={<LockOutlined />}
                placeholder="密码"
                autoComplete="current-password"
              />
            </Form.Item>

            <Form.Item name="remember" valuePropName="checked">
              <Checkbox>记住我</Checkbox>
            </Form.Item>

            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                loading={isLoading}
                style={{ width: '100%' }}
              >
                登录
              </Button>
            </Form.Item>
          </Form>

          <div style={{ textAlign: 'center', marginTop: 24 }}>
            <Text type="secondary" style={{ fontSize: '12px' }}>
              默认账号: admin / admin123
            </Text>
          </div>
        </Card>
      </Content>
    </Layout>
  );
};

export default Login; 