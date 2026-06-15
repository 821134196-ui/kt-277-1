import type { ValuationRule, RuleCondition } from '@recycle/api-contracts';
import { valuationRules } from '../data/rules';
import { v4 as uuidv4 } from 'uuid';

class RuleService {
  private rules: ValuationRule[];

  constructor() {
    this.rules = JSON.parse(JSON.stringify(valuationRules));
  }

  getAllRules(categoryId?: string): ValuationRule[] {
    let result = [...this.rules];
    if (categoryId) {
      result = result.filter(r => r.categoryId === categoryId);
    }
    return result.sort((a, b) => b.priority - a.priority);
  }

  getRuleById(id: string): ValuationRule | null {
    return this.rules.find(r => r.id === id) || null;
  }

  createRule(rule: Omit<ValuationRule, 'id'>): ValuationRule {
    const newRule: ValuationRule = {
      ...rule,
      id: `rule-${uuidv4()}`
    };
    this.rules.push(newRule);
    return newRule;
  }

  updateRule(id: string, updates: Partial<ValuationRule>): ValuationRule | null {
    const index = this.rules.findIndex(r => r.id === id);
    if (index === -1) return null;
    this.rules[index] = { ...this.rules[index], ...updates };
    return this.rules[index];
  }

  deleteRule(id: string): boolean {
    const index = this.rules.findIndex(r => r.id === id);
    if (index === -1) return false;
    this.rules.splice(index, 1);
    return true;
  }

  getRulesByCategoryId(categoryId: string): ValuationRule[] {
    return this.rules
      .filter(r => r.categoryId === categoryId && r.enabled)
      .sort((a, b) => b.priority - a.priority);
  }

  evaluateCondition(
    condition: RuleCondition,
    attributes: Record<string, string | string[] | number | boolean>
  ): boolean {
    const attrValue = condition.attributeId
      ? attributes[condition.attributeId]
      : null;

    switch (condition.operator) {
      case 'eq':
        return attrValue === condition.value;
      case 'ne':
        return attrValue !== condition.value;
      case 'gt':
        return Number(attrValue) > Number(condition.value);
      case 'lt':
        return Number(attrValue) < Number(condition.value);
      case 'gte':
        return Number(attrValue) >= Number(condition.value);
      case 'lte':
        return Number(attrValue) <= Number(condition.value);
      case 'in':
        if (Array.isArray(attrValue)) {
          return attrValue.includes(condition.value);
        }
        return attrValue === condition.value;
      case 'between':
        if (Array.isArray(condition.value) && condition.value.length === 2) {
          const val = Number(attrValue);
          return val >= Number(condition.value[0]) && val <= Number(condition.value[1]);
        }
        return false;
      default:
        return false;
    }
  }
}

export const ruleService = new RuleService();
