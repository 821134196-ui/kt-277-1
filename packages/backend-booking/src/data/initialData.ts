import { AppointmentSlot, Collector, CollectorSchedule, CollectorSlot } from '@recycle/api-contracts';
import { v4 as uuidv4 } from 'uuid';

function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}

function generateSlots(): AppointmentSlot[] {
  const slots: AppointmentSlot[] = [];
  const timeSlots = [
    { startTime: '09:00', endTime: '11:00', capacity: 3 },
    { startTime: '11:00', endTime: '14:00', capacity: 2 },
    { startTime: '14:00', endTime: '17:00', capacity: 3 },
    { startTime: '17:00', endTime: '20:00', capacity: 2 },
  ];

  for (let i = 0; i < 7; i++) {
    const date = new Date();
    date.setDate(date.getDate() + i);
    const dateStr = formatDate(date);

    timeSlots.forEach((slot) => {
      slots.push({
        date: dateStr,
        startTime: slot.startTime,
        endTime: slot.endTime,
        capacity: slot.capacity,
        booked: 0,
        collectorIds: [],
      });
    });
  }

  return slots;
}

function generateCollectors(): Collector[] {
  return [
    {
      id: uuidv4(),
      name: '张师傅',
      phone: '13800138001',
      avatar: '',
      status: 'online',
      serviceArea: ['朝阳区', '海淀区'],
      rating: 4.8,
      orderCount: 156,
      skills: ['家电回收', '家具回收'],
    },
    {
      id: uuidv4(),
      name: '李师傅',
      phone: '13800138002',
      avatar: '',
      status: 'online',
      serviceArea: ['东城区', '西城区'],
      rating: 4.9,
      orderCount: 203,
      skills: ['电子产品回收', '衣物回收'],
    },
    {
      id: uuidv4(),
      name: '王师傅',
      phone: '13800138003',
      avatar: '',
      status: 'offline',
      serviceArea: ['丰台区', '石景山区'],
      rating: 4.7,
      orderCount: 89,
      skills: ['纸张回收', '塑料回收'],
    },
  ];
}

function generateCollectorSchedules(collectors: Collector[]): CollectorSchedule[] {
  const schedules: CollectorSchedule[] = [];

  for (let i = 0; i < 7; i++) {
    const date = new Date();
    date.setDate(date.getDate() + i);
    const dateStr = formatDate(date);

    collectors.forEach((collector, idx) => {
      if (collector.status === 'offline' && i > 3) return;

      const slots: CollectorSlot[] = [
        { startTime: '09:00', endTime: '11:00', status: 'available' },
        { startTime: '11:00', endTime: '14:00', status: idx % 2 === 0 ? 'available' : 'rest' },
        { startTime: '14:00', endTime: '17:00', status: 'available' },
        { startTime: '17:00', endTime: '20:00', status: i % 3 === 0 ? 'available' : 'rest' },
      ];

      schedules.push({
        id: uuidv4(),
        collectorId: collector.id,
        date: dateStr,
        slots,
      });
    });
  }

  return schedules;
}

export const initialSlots = generateSlots();
export const initialCollectors = generateCollectors();
export const initialCollectorSchedules = generateCollectorSchedules(initialCollectors);
