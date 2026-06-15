import { RecycleFlow } from '@recycle/api-contracts';
import { initialFlows } from './initialData';

export interface FlowStore {
  flows: RecycleFlow[];
}

export const store: FlowStore = {
  flows: [...initialFlows],
};
