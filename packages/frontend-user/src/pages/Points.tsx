import React, { useState, useEffect } from 'react';
import {
  Card,
  Typography,
  List,
  Tag,
  Tabs,
  Spin,
  Empty,
  Progress,
  Space,
  Row,
  Col,
  message,
} from 'antd';
import {
  ArrowUpOutlined,
  ArrowDownOutlined,
  GiftOutlined,
  TrophyOutlined,
  ShoppingOutlined,
  HeartOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { getPointsAccount, getPointsTransactions } from '@/api/points';
import { MOCK_USER_ID } from '@/utils/constants';
import { formatDate, getPointsSourceText } from '@/utils';
import type { PointsAccount, PointsTransaction } from '@/types';

const { Title } = Typography;

const levelConfig = [
  { level: 1, name: '青铜会员', minPoints: 0, color: '#cd7f32' },
  { level: 2, name: '白银会员', minPoints: 1000, color: '#c0c0c0' },
  { level: 3, name: '黄金会员', minPoints: 5000, color: '#ffd700' },
  { level: 4, name: '铂金会员', minPoints: 10000, color: '#e5e4e2' },
  { level: 5, name: '钻石会员', minPoints: 50000, color: '#b9f2ff' },
];

const Points: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [account, setAccount] = useState<PointsAccount | null>(null);
  const [transactions, setTransactions] = useState<PointsTransaction[]>([]);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    fetchAccount();
    fetchTransactions();
  }, []);

  const fetchAccount = async () => {
    try {
      const res = await getPointsAccount(MOCK_USER_ID);
      if (res.code === 0 && res.data) {
        setAccount(res.data);
      }
    } catch (error) {
      console.error('获取积分账户失败', error);
      message.error('获取积分信息失败');
    }
  };

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const res = await getPointsTransactions(MOCK_USER_ID, { page: 1, pageSize: 20 });
      if (res.code === 0 && res.data) {
        setTransactions(res.data.items || []);
      }
    } catch (error) {
      console.error('获取积分明细失败', error);
    } finally {
      setLoading(false);
    }
  };

  const getLevelInfo = (level: number) => {
    return levelConfig.find((l) => l.level === level) || levelConfig[0];
  };

  const getNextLevelInfo = (level: number) => {
    return levelConfig.find((l) => l.level === level + 1);
  };

  const getProgress = (balance: number, currentLevel: number) => {
    const current = getLevelInfo(currentLevel);
    const next = getNextLevelInfo(currentLevel);
    if (!next) return 100;
    const range = next.minPoints - current.minPoints;
    const progress = balance - current.minPoints;
    return Math.min(100, Math.max(0, (progress / range) * 100));
  };

  const filteredTransactions = transactions.filter((t) => {
    if (activeTab === 'all') return true;
    if (activeTab === 'earn') return t.type === 'earn';
    if (activeTab === 'spend') return t.type === 'spend';
    return true;
  });

  const currentLevelInfo = account ? getLevelInfo(account.level) : levelConfig[0];
  const nextLevelInfo = account ? getNextLevelInfo(account.level) : null;

  return (
    <div>
      <Card
        style={{
          marginBottom: 16,
          background: 'linear-gradient(135deg, #52c41a 0%, #389e0d 100%)',
          border: 'none',
          color: '#fff',
        }}
        bodyStyle={{ padding: 24 }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ fontSize: 14, opacity: 0.9, marginBottom: 8 }}>我的积分</div>
            <div style={{ fontSize: 42, fontWeight: 'bold', lineHeight: 1 }}>
              {account?.balance?.toLocaleString() || 0}
            </div>
            <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Tag color="gold" icon={<TrophyOutlined />} style={{ margin: 0 }}>
                {currentLevelInfo.name}
              </Tag>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 14, opacity: 0.9 }}>
              累计获得 {account?.totalEarned?.toLocaleString() || 0}
            </div>
            <div style={{ fontSize: 12, opacity: 0.8, marginTop: 4 }}>
              累计消费 {account?.totalSpent?.toLocaleString() || 0}
            </div>
          </div>
        </div>

        {nextLevelInfo && (
          <div style={{ marginTop: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 6 }}>
              <span>距离 {nextLevelInfo.name}</span>
              <span>还需 {(nextLevelInfo.minPoints - (account?.balance || 0)).toLocaleString()} 积分</span>
            </div>
            <Progress
              percent={getProgress(account?.balance || 0, account?.level || 1)}
              showInfo={false}
              strokeColor="#ffd700"
              trailColor="rgba(255,255,255,0.3)"
              size="small"
            />
          </div>
        )}
      </Card>

      <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
        <Col xs={8}>
          <Card size="small" style={{ textAlign: 'center', cursor: 'pointer' }} onClick={() => navigate('/mall')}>
            <ShoppingOutlined style={{ fontSize: 24, color: '#52c41a' }} />
            <div style={{ fontSize: 13, marginTop: 6 }}>兑换商城</div>
          </Card>
        </Col>
        <Col xs={8}>
          <Card size="small" style={{ textAlign: 'center', cursor: 'pointer' }} onClick={() => navigate('/donation')}>
            <HeartOutlined style={{ fontSize: 24, color: '#ff4d4f' }} />
            <div style={{ fontSize: 13, marginTop: 6 }}>公益捐赠</div>
          </Card>
        </Col>
        <Col xs={8}>
          <Card size="small" style={{ textAlign: 'center' }}>
            <GiftOutlined style={{ fontSize: 24, color: '#faad14' }} />
            <div style={{ fontSize: 13, marginTop: 6 }}>积分任务</div>
          </Card>
        </Col>
      </Row>

      <Card>
        <Title level={5} style={{ marginTop: 0 }}>
          积分等级
        </Title>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            overflowX: 'auto',
            paddingBottom: 8,
          }}
        >
          {levelConfig.map((level) => {
            const isCurrent = account?.level === level.level;
            const isAchieved = (account?.level || 1) >= level.level;
            return (
              <div
                key={level.level}
                style={{
                  textAlign: 'center',
                  padding: '12px 16px',
                  background: isCurrent ? '#f6ffed' : '#fafafa',
                  borderRadius: 8,
                  border: isCurrent ? '1px solid #b7eb8f' : '1px solid #f0f0f0',
                  minWidth: 80,
                  opacity: isAchieved ? 1 : 0.5,
                  marginRight: 8,
                  flexShrink: 0,
                }}
              >
                <div style={{ fontSize: 20 }}>
                  {isAchieved ? '🏆' : '🔒'}
                </div>
                <div style={{ fontSize: 12, color: level.color, fontWeight: 500, marginTop: 4 }}>
                  {level.name}
                </div>
                <div style={{ fontSize: 10, color: '#999', marginTop: 2 }}>
                  {level.minPoints}+
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <Card style={{ marginTop: 16 }}>
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={[
            { key: 'all', label: '全部' },
            { key: 'earn', label: '获得' },
            { key: 'spend', label: '消费' },
          ]}
          size="small"
        />

        <Spin spinning={loading}>
          {filteredTransactions.length > 0 ? (
            <List
              dataSource={filteredTransactions}
              renderItem={(item) => (
                <List.Item key={item.id}>
                  <List.Item.Meta
                    avatar={
                      <div
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: '50%',
                          background: item.type === 'earn' ? '#f6ffed' : '#fff1f0',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: item.type === 'earn' ? '#52c41a' : '#ff4d4f',
                          fontSize: 18,
                        }}
                      >
                        {item.type === 'earn' ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
                      </div>
                    }
                    title={
                      <Space>
                        <span>{item.description}</span>
                        <Tag color="default" style={{ fontSize: 12 }}>
                          {getPointsSourceText(item.source)}
                        </Tag>
                      </Space>
                    }
                    description={formatDate(item.createdAt, 'YYYY-MM-DD HH:mm')}
                  />
                  <div style={{ textAlign: 'right' }}>
                    <div
                      style={{
                        fontSize: 16,
                        fontWeight: 500,
                        color: item.type === 'earn' ? '#52c41a' : '#ff4d4f',
                      }}
                    >
                      {item.type === 'earn' ? '+' : '-'}
                      {item.amount}
                    </div>
                    <div style={{ fontSize: 12, color: '#999', marginTop: 4 }}>
                      余额：{item.balanceAfter}
                    </div>
                  </div>
                </List.Item>
              )}
            />
          ) : (
            <Empty description="暂无记录" style={{ padding: '32px 0' }} />
          )}
        </Spin>
      </Card>
    </div>
  );
};

export default Points;
