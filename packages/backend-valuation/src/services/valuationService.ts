import type {
  ValuationRequest,
  ValuationResult,
  ValuationFactor,
  ValuationRule
} from '@recycle/api-contracts';
import { v4 as uuidv4 } from 'uuid';
import { ruleService } from './ruleService';
import { categoryService } from './categoryService';

class ValuationService {
  private quotes: Map<string, ValuationResult> = new Map();

  calculateValuation(request: ValuationRequest): ValuationResult {
    const { categoryId, attributes } = request;
    const category = categoryService.getCategoryById(categoryId);
    const categoryName = category?.name || '未知类目';

    const rules = ruleService.getRulesByCategoryId(categoryId);
    const rulesApplied: string[] = [];
    const factors: ValuationFactor[] = [];

    let basePrice = 0;
    let totalMultiplier = 1;
    let addAmount = 0;

    for (const rule of rules) {
      if (!rule.enabled) continue;

      const conditionMet = this.checkRuleCondition(rule, attributes);
      if (!conditionMet) continue;

      rulesApplied.push(rule.id);

      switch (rule.action.type) {
        case 'set_base_price':
          basePrice = rule.action.value;
          factors.push({
            name: rule.name,
            impact: 'neutral',
            description: `基础价格: ${rule.action.value}${rule.action.unit || ''}`,
            value: rule.action.value
          });
          break;
        case 'multiply_ratio':
          totalMultiplier *= rule.action.value;
          const ratioImpact = rule.action.value >= 1 ? 'positive' : 'negative';
          factors.push({
            name: rule.name,
            impact: ratioImpact,
            description: `价格系数: ${rule.action.value}倍`,
            value: rule.action.value
          });
          break;
        case 'add_amount':
          addAmount += rule.action.value;
          const addImpact = rule.action.value >= 0 ? 'positive' : 'negative';
          factors.push({
            name: rule.name,
            impact: addImpact,
            description: `价格调整: ${rule.action.value > 0 ? '+' : ''}${rule.action.value}${rule.action.unit || ''}`,
            value: rule.action.value
          });
          break;
      }
    }

    const suggestedPrice = Math.round(basePrice * totalMultiplier + addAmount);
    const priceMin = Math.round(suggestedPrice * 0.85);
    const priceMax = Math.round(suggestedPrice * 1.15);

    const marketTrends: Array<'up' | 'down' | 'stable'> = ['up', 'down', 'stable'];
    const marketTrend = marketTrends[Math.floor(Math.random() * marketTrends.length)];
    const marketChange = Math.round(Math.random() * 10) - 5;

    const quoteId = uuidv4();
    const validFor = 30 * 24 * 60 * 60 * 1000;

    const result: ValuationResult = {
      categoryId,
      categoryName,
      priceMin,
      priceMax,
      priceSuggested: suggestedPrice,
      priceUnit: '元',
      marketTrend,
      marketChange,
      valuationFactors: factors,
      rulesApplied,
      validFor,
      quoteId
    };

    this.quotes.set(quoteId, result);
    return result;
  }

  getValuationByQuoteId(quoteId: string): ValuationResult | null {
    return this.quotes.get(quoteId) || null;
  }

  private checkRuleCondition(
    rule: ValuationRule,
    attributes: Record<string, string | string[] | number | boolean>
  ): boolean {
    const condition = rule.condition;

    if (!condition.attributeId) {
      return true;
    }

    return ruleService.evaluateCondition(condition, attributes);
  }
}

export const valuationService = new ValuationService();
