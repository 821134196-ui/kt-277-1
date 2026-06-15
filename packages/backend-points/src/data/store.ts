import { PointsAccount, PointsTransaction, ExchangeProduct, DonationProject } from '@recycle/api-contracts';
import { initialAccounts, initialTransactions, initialProducts, initialProjects } from './initialData';

export interface PointsStore {
  accounts: PointsAccount[];
  transactions: PointsTransaction[];
  products: ExchangeProduct[];
  projects: DonationProject[];
}

export const store: PointsStore = {
  accounts: initialAccounts,
  transactions: initialTransactions,
  products: initialProducts,
  projects: initialProjects,
};
