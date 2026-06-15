import { DonationProject } from '@recycle/api-contracts';
import { store } from '../data/store';
import { spendPoints } from './pointsService';

export function getProjects(
  status?: string,
  page: number = 1,
  pageSize: number = 20,
): { items: DonationProject[]; total: number } {
  let projects = [...store.projects];

  if (status) {
    projects = projects.filter(p => p.status === status);
  }

  projects.sort((a, b) => a.sort - b.sort);

  const total = projects.length;
  const start = (page - 1) * pageSize;
  const items = projects.slice(start, start + pageSize);

  return { items, total };
}

export function getProjectById(projectId: string): DonationProject | null {
  return store.projects.find(p => p.id === projectId) || null;
}

export function donate(
  userId: string,
  projectId: string,
  amount: number,
): { success: boolean; message: string; transactionId?: string } {
  const project = getProjectById(projectId);

  if (!project) {
    return { success: false, message: '项目不存在' };
  }

  if (project.status === 'completed') {
    return { success: false, message: '项目已完成' };
  }

  if (amount <= 0) {
    return { success: false, message: '捐赠金额必须大于0' };
  }

  const result = spendPoints(
    userId,
    amount,
    'donate',
    `捐赠项目：${project.name}`,
  );

  if (!result.success || !result.transaction) {
    return { success: false, message: result.message };
  }

  project.currentPoints += amount;

  if (project.currentPoints >= project.targetPoints) {
    project.status = 'completed';
  }

  return {
    success: true,
    message: '捐赠成功',
    transactionId: result.transaction.id,
  };
}
