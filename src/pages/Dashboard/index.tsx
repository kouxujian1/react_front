import React from 'react';
import {
  Row,
  Col,
  Card,
  Statistic,
  Typography,
  Space,
  Progress,
  Table,
  Tag,
} from 'antd';
import {
  UserOutlined,
  ShoppingCartOutlined,
  MoneyCollectOutlined,
  TeamOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
} from '@ant-design/icons';

const { Title } = Typography;

const Dashboard: React.FC = () => {
  // 模拟数据
  const statsData = [
    {
      title: '总用户数',
      value: 2543,
      precision: 0,
      prefix: <UserOutlined />,
      suffix: '人',
      valueStyle: { color: '#3f8600' },
    },
    {
      title: '订单总数',
      value: 1254,
      precision: 0,
      prefix: <ShoppingCartOutlined />,
      suffix: '单',
      valueStyle: { color: '#cf1322' },
    },
    {
      title: '总收入',
      value: 125430,
      precision: 2,
      prefix: <MoneyCollectOutlined />,
      suffix: '元',
      valueStyle: { color: '#1890ff' },
    },
    {
      title: '活跃用户',
      value: 892,
      precision: 0,
      prefix: <TeamOutlined />,
      suffix: '人',
      valueStyle: { color: '#722ed1' },
    },
  ];

  const recentOrders = [
    {
      key: '1',
      orderNo: 'ORD20240101001',
      customer: '张三',
      amount: 199.99,
      status: 'paid',
      createTime: '2024-01-01 10:30:00',
    },
    {
      key: '2',
      orderNo: 'ORD20240101002',
      customer: '李四',
      amount: 299.99,
      status: 'pending',
      createTime: '2024-01-01 11:15:00',
    },
    {
      key: '3',
      orderNo: 'ORD20240101003',
      customer: '王五',
      amount: 89.99,
      status: 'shipped',
      createTime: '2024-01-01 14:20:00',
    },
  ];

  const columns = [
    {
      title: '订单号',
      dataIndex: 'orderNo',
      key: 'orderNo',
    },
    {
      title: '客户',
      dataIndex: 'customer',
      key: 'customer',
    },
    {
      title: '金额',
      dataIndex: 'amount',
      key: 'amount',
      render: (amount: number) => `¥${amount.toFixed(2)}`,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const statusMap = {
          paid: { color: 'green', text: '已支付' },
          pending: { color: 'orange', text: '待付款' },
          shipped: { color: 'blue', text: '已发货' },
        };
        const config = statusMap[status as keyof typeof statusMap] || { color: 'default', text: status };
        return <Tag color={config.color}>{config.text}</Tag>;
      },
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      key: 'createTime',
    },
  ];

  return (
    <div>
      <Title level={2} style={{ marginBottom: 24 }}>
        仪表板
      </Title>

      {/* 统计卡片 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        {statsData.map((stat, index) => (
          <Col xs={24} sm={12} lg={6} key={index}>
            <Card>
              <Statistic
                title={stat.title}
                value={stat.value}
                precision={stat.precision}
                valueStyle={stat.valueStyle}
                prefix={stat.prefix}
                suffix={stat.suffix}
              />
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[16, 16]}>
        {/* 趋势图 */}
        <Col xs={24} lg={16}>
          <Card title="销售趋势" extra={<a href="#">查看详情</a>}>
            <div style={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ textAlign: 'center' }}>
                <Progress
                  type="circle"
                  percent={75}
                  format={() => '75%'}
                  style={{ marginBottom: 16 }}
                />
                <div>本月完成率</div>
              </div>
            </div>
          </Card>
        </Col>

        {/* 快速统计 */}
        <Col xs={24} lg={8}>
          <Card title="快速统计">
            <Space direction="vertical" style={{ width: '100%' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>今日访问</span>
                  <span>
                    1,234 <ArrowUpOutlined style={{ color: '#3f8600' }} />
                  </span>
                </div>
                <Progress percent={60} showInfo={false} />
              </div>
              
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>今日订单</span>
                  <span>
                    86 <ArrowDownOutlined style={{ color: '#cf1322' }} />
                  </span>
                </div>
                <Progress percent={40} showInfo={false} />
              </div>
              
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>转化率</span>
                  <span>
                    12.5% <ArrowUpOutlined style={{ color: '#3f8600' }} />
                  </span>
                </div>
                <Progress percent={80} showInfo={false} />
              </div>
            </Space>
          </Card>
        </Col>
      </Row>

      {/* 最近订单 */}
      <Card
        title="最近订单"
        extra={<a href="#">查看全部</a>}
        style={{ marginTop: 24 }}
      >
        <Table
          dataSource={recentOrders}
          columns={columns}
          pagination={false}
          size="small"
        />
      </Card>
    </div>
  );
};

export default Dashboard; 