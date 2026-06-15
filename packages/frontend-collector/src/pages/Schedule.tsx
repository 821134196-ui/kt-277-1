import React, { useState, useEffect } from 'react';
import { Card, List, Tag, Button, DatePicker, message } from 'antd';
import { useNavigate } from 'react-router-dom';
import { ArrowLeftOutlined, ClockCircleOutlined, CheckCircleOutlined, CoffeeOutlined } from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';
import { getCollectorSchedules } from '@/api/collector';
import { COLLECTOR_ID, formatDateOnly } from '@/utils';
import type { CollectorSchedule } from '@/types';
import BottomNav from '@/components/BottomNav';

const { RangePicker } = DatePicker;

const Schedule: React.FC = () => {
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState<Dayjs>(dayjs());
  const [schedules, setSchedules] = useState<CollectorSchedule[]>([]);
  const [currentSchedule, setCurrentSchedule] = useState<CollectorSchedule | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadSchedules();
  }, [selectedDate]);

  const loadSchedules = async () => {
    setLoading(true);
    try {
      const dateStr = selectedDate.format('YYYY-MM-DD');
      const data = await getCollectorSchedules(dateStr, COLLECTOR_ID);
      setSchedules(data);
      setCurrentSchedule(data[0] || null);
    } catch (error) {
      console.error('加载排班失败:', error);
      message.error('加载排班失败');
    } finally {
      setLoading(false);
    }
  };

  const getSlotIcon = (status: string) => {
    switch (status) {
      case 'booked':
        return <CheckCircleOutlined style={{ color: '#52c41a' }} />;
      case 'rest':
        return <CoffeeOutlined style={{ color: '#fa8c16' }} />;
      default:
        return <ClockCircleOutlined style={{ color: '#1890ff' }} />;
    }
  };

  const getSlotStatusText = (status: string) => {
    switch (status) {
      case 'booked':
        return '已预约';
      case 'rest':
        return '休息';
      default:
        return '可预约';
    }
  };

  const getSlotStatusColor = (status: string) => {
    switch (status) {
      case 'booked':
        return 'green';
      case 'rest':
        return 'orange';
      default:
        return 'blue';
    }
  };

  const weekDays = ['日', '一', '二', '三', '四', '五', '六'];

  const renderWeekCalendar = () => {
    const days = [];
    const today = dayjs();
    
    for (let i = 0; i < 7; i++) {
      const day = today.add(i, 'day');
      const isSelected = day.format('YYYY-MM-DD') === selectedDate.format('YYYY-MM-DD');
      const isToday = day.format('YYYY-MM-DD') === today.format('YYYY-MM-DD');
      
      days.push(
        <div
          key={i}
          onClick={() => setSelectedDate(day)}
          style={{
            flex: 1,
            textAlign: 'center',
            padding: '12px 0',
            cursor: 'pointer',
            background: isSelected ? '#1890ff' : 'transparent',
            color: isSelected ? '#fff' : isToday ? '#1890ff' : '#333',
            borderRadius: 8,
          }}
        >
          <div style={{ fontSize: 12, marginBottom: 4 }}>
            {weekDays[day.day()]}
          </div>
          <div style={{ fontSize: 16, fontWeight: isSelected ? 600 : 400 }}>
            {day.date()}
          </div>
        </div>
      );
    }
    
    return days;
  };

  return (
    <div style={{ background: '#f5f5f5', minHeight: '100vh', paddingBottom: 70 }}>
      <div
        style={{
          background: '#1890ff',
          color: '#fff',
          padding: '12px 16px',
          position: 'sticky',
          top: 0,
          zIndex: 10,
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <ArrowLeftOutlined
          style={{ fontSize: 20, cursor: 'pointer', marginRight: 12 }}
          onClick={() => navigate(-1)}
        />
        <span style={{ fontSize: 16, fontWeight: 500 }}>我的排班</span>
      </div>

      <div style={{ background: '#fff', padding: '12px 8px' }}>
        <div style={{ display: 'flex', gap: 4 }}>
          {renderWeekCalendar()}
        </div>
      </div>

      <div style={{ padding: 12 }}>
        <Card
          title={`${formatDateOnly(selectedDate.format('YYYY-MM-DD'))} 排班`}
          bodyStyle={{ padding: 0 }}
        >
          {currentSchedule && currentSchedule.slots.length > 0 ? (
            <List
              dataSource={currentSchedule.slots}
              renderItem={(slot, index) => (
                <List.Item key={index}>
                  <List.Item.Meta
                    avatar={getSlotIcon(slot.status)}
                    title={
                      <span>
                        {slot.startTime} - {slot.endTime}
                      </span>
                    }
                    description={
                      slot.orderId ? `订单：${slot.orderId}` : '暂无订单'
                    }
                  />
                  <Tag color={getSlotStatusColor(slot.status)}>
                    {getSlotStatusText(slot.status)}
                  </Tag>
                </List.Item>
              )}
            />
          ) : (
            <div style={{ padding: '40px 0', textAlign: 'center', color: '#999' }}>
              <ClockCircleOutlined style={{ fontSize: 48, marginBottom: 12, opacity: 0.3 }} />
              <p>暂无排班信息</p>
            </div>
          )}
        </Card>

        <Card title="图例说明" style={{ marginTop: 12 }} bodyStyle={{ padding: 16 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <ClockCircleOutlined style={{ color: '#1890ff', marginRight: 6 }} />
              <span>可预约</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <CheckCircleOutlined style={{ color: '#52c41a', marginRight: 6 }} />
              <span>已预约</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <CoffeeOutlined style={{ color: '#fa8c16', marginRight: 6 }} />
              <span>休息</span>
            </div>
          </div>
        </Card>
      </div>

      <BottomNav />
    </div>
  );
};

export default Schedule;
