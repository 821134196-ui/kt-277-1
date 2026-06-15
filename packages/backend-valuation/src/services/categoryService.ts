import type { Category, AttributeDefinition } from '@recycle/api-contracts';
import { categories, attributeDefinitions } from '../data/categories';

class CategoryService {
  private categories: Category[];
  private attributes: AttributeDefinition[];

  constructor() {
    this.categories = JSON.parse(JSON.stringify(categories));
    this.attributes = JSON.parse(JSON.stringify(attributeDefinitions));
  }

  getCategoryTree(): Category[] {
    return this.categories;
  }

  getCategoryById(id: string): Category | null {
    const findCategory = (cats: Category[]): Category | null => {
      for (const cat of cats) {
        if (cat.id === id) {
          const result = { ...cat };
          result.attributes = this.getAttributesByCategoryId(id);
          if (cat.children && cat.children.length > 0) {
            result.children = cat.children.map(child => {
              const childCat = this.getCategoryById(child.id);
              return childCat || child;
            });
          }
          return result;
        }
        if (cat.children && cat.children.length > 0) {
          const found = findCategory(cat.children);
          if (found) return found;
        }
      }
      return null;
    };
    return findCategory(this.categories);
  }

  getAttributesByCategoryId(categoryId: string): AttributeDefinition[] {
    return this.attributes
      .filter(attr => attr.categoryId === categoryId)
      .sort((a, b) => a.sort - b.sort);
  }

  getLeafCategories(): Category[] {
    const leaves: Category[] = [];
    const collectLeaves = (cats: Category[]) => {
      for (const cat of cats) {
        if (!cat.children || cat.children.length === 0) {
          leaves.push(cat);
        } else if (cat.children) {
          collectLeaves(cat.children);
        }
      }
    };
    collectLeaves(this.categories);
    return leaves;
  }
}

export const categoryService = new CategoryService();
