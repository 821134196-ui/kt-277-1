import React, { useState, useEffect } from 'react';
import {
  Card,
  Typography,
  Button,
  Progress,
  List,
  Tag,
  Spin,
  Empty,
  Modal,
  InputNumber,
  message,
  Space,
  Descriptions,
} from 'antd';
import { HeartOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { getDonationProjects, donate, getPointsAccount } from '@/api/points';
import { MOCK_USER_ID } from '@/utils/constants';
import type { DonationProject, PointsAccount } from '@/types';

const { Title, Text, Paragraph } = Typography;

const Donation: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [projects, setProjects] = useState<DonationProject[]>([]);
  const [account, setAccount] = useState<PointsAccount | null>(null);
  const [selectedProject, setSelectedProject] = useState<DonationProject | null>(null);
  const [donateModalVisible, setDonateModalVisible] = useState(false);
  const [donateAmount, setDonateAmount] = useState<number>(100);
  const [donating, setDonating] = useState(false);

  useEffect(() => {
    fetchProjects();
    fetchAccount();
  }, []);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const res = await getDonationProjects(undefined, { page: 1, pageSize: 20 });
      if (res.code === 0 && res.data) {
        setProjects(res.data.items || []);
      }
    } catch (error) {
      console.error('获取公益项目失败', error);
      message.error('获取公益项目失败');
    } finally {
      setLoading(false);
    }
  };

  const fetchAccount = async () => {
    try {
      const res = await getPointsAccount(MOCK_USER_ID);
      if (res.code === 0 && res.data) {
        setAccount(res.data);
      }
    } catch (error) {
      console.error('获取积分账户失败', error);
    }
  };

  const handleDonateClick = (project: DonationProject) => {
    setSelectedProject(project);
    setDonateAmount(100);
    setDonateModalVisible(true);
  };

  const handleDonate = async () => {
    if (!selectedProject || !donateAmount || donateAmount <= 0) {
      message.warning('请输入有效的捐赠数量');
      return;
    }

    if (account && account.balance < donateAmount) {
      message.error('积分不足，无法捐赠');
      return;
    }

    setDonating(true);
    try {
      const res = await donate(MOCK_USER_ID, selectedProject.id, donateAmount);
      if (res.code === 0) {
        message.success('捐赠成功！感谢您的爱心 💚');
        setDonateModalVisible(false);
        fetchProjects();
        fetchAccount();
      } else {
        message.error(res.message || '捐赠失败');
      }
    } catch (error) {
      message.error('捐赠失败，请稍后重试');
      console.error(error);
    } finally {
      setDonating(false);
    }
  };

  const getProgress = (current: number, target: number) => {
    if (target <= 0) return 0;
    return Math.min(100, (current / target) * 100);
  };

  const ongoingProjects = projects.filter((p) => p.status === 'ongoing');
  const completedProjects = projects.filter((p) => p.status === 'completed');

  return (
    <div>
      <Card
        style={{
          marginBottom: 16,
          background: 'linear-gradient(135deg, #fff1f0 0%, #ffccc7 100%)',
          border: 'none',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <Title level={4} style={{ margin: 0, color: '#cf1322' }}>
              ❤️ 公益捐赠
            </Title>
            <Paragraph style={{ color: '#a8071a', marginBottom: 0, marginTop: 4 }}>
              用积分传递爱心，让世界更美好
            </Paragraph>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 12, color: '#666' }}>我的积分</div>
            <div style={{ fontSize: 24, fontWeight: 'bold', color: '#cf1322' }}>
              {account?.balance?.toLocaleString() || 0}
            </div>
          </div>
        </div>
      </Card>

      <Card title="🌟 进行中的项目" style={{ marginBottom: 16 }}>
        <Spin spinning={loading}>
          {ongoingProjects.length > 0 ? (
            <List
              dataSource={ongoingProjects}
              renderItem={(project) => (
                <List.Item key={project.id} style={{ padding: '16px 0', borderBottom: '1px solid #f0f0f0' }}>
                  <List.Item.Meta
                    avatar={
                      <div
                        style={{
                          width: 64,
                          height: 64,
                          borderRadius: 8,
                          background: 'linear-gradient(135deg, #ffccc7 0%, #ffa39e 100%)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 32,
                        }}
                      >
                        🌱
                      </div>
                    }
                    title={
                      <Space>
                        <span style={{ fontWeight: 500, fontSize: 16 }}>{project.name}</span>
                        <Tag color="green">进行中</Tag>
                      </Space>
                    }
                    description={
                      <div>
                        <div style={{ color: '#666', marginBottom: 8 }}>{project.description}</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <Progress
                            percent={getProgress(project.currentPoints, project.targetPoints)}
                            showInfo={false}
                            strokeColor="#ff4d4f"
                            style={{ flex: 1, maxWidth: 200 }}
                          />
                          <span style={{ fontSize: 12, color: '#999' }}>
                            {project.currentPoints.toLocaleString()} / {project.targetPoints.toLocaleString()} 积分
                          </span>
                        </div>
                        <div style={{ fontSize: 12, color: '#999', marginTop: 4 }}>
                          主办方：{project.organizer}
                        </div>
                      </div>
                    }
                  />
                  <Button type="primary" danger icon={<HeartOutlined />} onClick={() => handleDonateClick(project)}>
                    立即捐赠
                  </Button>
                </List.Item>
              )}
            />
          ) : (
            <Empty description="暂无进行中的项目" style={{ padding: '32px 0' }} />
          )}
        </Spin>
      </Card>

      {completedProjects.length > 0 && (
        <Card title="✅ 已完成的项目">
          <List
            dataSource={completedProjects}
            renderItem={(project) => (
              <List.Item key={project.id} style={{ padding: '16px 0', borderBottom: '1px solid #f0f0f0' }}>
                <List.Item.Meta
                  avatar={
                    <div
                      style={{
                        width: 64,
                        height: 64,
                        borderRadius: 8,
                        background: 'linear-gradient(135deg, #d9f7be 0%, #95de64 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 32,
                      }}
                    >
                      🏆
                    </div>
                  }
                  title={
                    <Space>
                      <span style={{ fontWeight: 500 }}>{project.name}</span>
                      <Tag color="default">已完成</Tag>
                    </Space>
                  }
                  description={
                    <div>
                      <div style={{ color: '#666', marginBottom: 8 }}>{project.description}</div>
                      <div style={{ fontSize: 12, color: '#52c41a' }}>
                        <CheckCircleOutlined /> 已筹集 {project.currentPoints.toLocaleString()} 积分
                      </div>
                      <div style={{ fontSize: 12, color: '#999', marginTop: 4 }}>
                        主办方：{project.organizer}
                      </div>
                    </div>
                  }
                />
              </List.Item>
            )}
          />
        </Card>
      )}

      <Modal
        title="爱心捐赠"
        open={donateModalVisible}
        onCancel={() => setDonateModalVisible(false)}
        footer={null}
        width={400}
      >
        {selectedProject && (
          <div>
            <div
              style={{
                height: 100,
                background: 'linear-gradient(135deg, #ffccc7 0%, #ffa39e 100%)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 8,
                marginBottom: 16,
                color: '#fff',
              }}
            >
              <div style={{ fontSize: 32, marginBottom: 4 }}>❤️</div>
              <div style={{ fontSize: 16, fontWeight: 500 }}>{selectedProject.name}</div>
            </div>

            <Descriptions column={1} size="small" style={{ marginBottom: 16 }}>
              <Descriptions.Item label="当前进度">
                <Progress
                  percent={getProgress(selectedProject.currentPoints, selectedProject.targetPoints)}
                  size="small"
                  strokeColor="#ff4d4f"
                />
              </Descriptions.Item>
              <Descriptions.Item label="目标积分">{selectedProject.targetPoints.toLocaleString()} 积分</Descriptions.Item>
              <Descriptions.Item label="已筹集">{selectedProject.currentPoints.toLocaleString()} 积分</Descriptions.Item>
              <Descriptions.Item label="我的积分">
                <span style={{ color: '#52c41a' }}>{account?.balance?.toLocaleString() || 0} 积分</span>
              </Descriptions.Item>
            </Descriptions>

            <div style={{ marginBottom: 16 }}>
              <Text strong>捐赠积分数量：</Text>
              <div style={{ marginTop: 8 }}>
                <InputNumber
                  min={1}
                  max={account?.balance || 100}
                  value={donateAmount}
                  onChange={(value) => setDonateAmount(value || 0)}
                  style={{ width: '100%' }}
                  size="large"
                  addonAfter="积分"
                />
              </div>
              <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
                <Button size="small" onClick={() => setDonateAmount(100)}>100</Button>
                <Button size="small" onClick={() => setDonateAmount(500)}>500</Button>
                <Button size="small" onClick={() => setDonateAmount(1000)}>1000</Button>
                <Button size="small" onClick={() => setDonateAmount(account?.balance || 0)}>
                  全部
                </Button>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              <Button style={{ flex: 1 }} onClick={() => setDonateModalVisible(false)}>
                取消
              </Button>
              <Button
                type="primary"
                danger
                style={{ flex: 1 }}
                icon={<HeartOutlined />}
                onClick={handleDonate}
                loading={donating}
                disabled={!account || account.balance < (donateAmount || 0)}
              >
                确认捐赠
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Donation;
