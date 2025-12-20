import { Transaction } from '@prisma/client';

export interface RuleCondition {
  field: 'description' | 'amount' | 'date' | 'type';
  operator: 'contains' | 'equals' | 'greater_than' | 'less_than' | 'starts_with' | 'ends_with';
  value: string | number;
}

export interface RuleSplit {
  account: string;
  amount: number;
  percentage?: number;
  memo?: string;
  class?: string;
}

export interface RuleAction {
  rename?: string;
  account?: string;
  category?: string;
  memo?: string;
  class?: string;
  markAsTransfer?: boolean;
  splits?: RuleSplit[];
}

export interface ProcessedTransaction extends Transaction {
  matched?: boolean;
  appliedRule?: string;
  splits?: RuleSplit[];
  class?: string;
}

/**
 * Apply rules to transactions
 */
export function applyRules(
  transactions: Transaction[],
  rules: Array<{ id: string; name: string; condition: any; action: any; isActive: boolean }>
): ProcessedTransaction[] {
  return transactions.map(transaction => {
    let processed: ProcessedTransaction = { ...transaction };
    
    // Find matching rule
    for (const rule of rules) {
      if (!rule.isActive) continue;
      
      const condition = rule.condition as RuleCondition;
      const action = rule.action as RuleAction;
      
      if (matchesCondition(transaction, condition)) {
        processed = applyAction(processed, action);
        processed.matched = true;
        processed.appliedRule = rule.name;
        break; // Apply first matching rule only
      }
    }
    
    return processed;
  });
}

/**
 * Check if transaction matches condition
 */
function matchesCondition(transaction: Transaction, condition: RuleCondition): boolean {
  const { field, operator, value } = condition;
  
  let fieldValue: any;
  
  switch (field) {
    case 'description':
      fieldValue = transaction.description.toLowerCase();
      break;
    case 'amount':
      fieldValue = Math.abs(transaction.amount);
      break;
    case 'type':
      fieldValue = transaction.type;
      break;
    case 'date':
      fieldValue = transaction.date;
      break;
    default:
      return false;
  }
  
  switch (operator) {
    case 'contains':
      return String(fieldValue).includes(String(value).toLowerCase());
    
    case 'equals':
      return fieldValue === value;
    
    case 'starts_with':
      return String(fieldValue).startsWith(String(value).toLowerCase());
    
    case 'ends_with':
      return String(fieldValue).endsWith(String(value).toLowerCase());
    
    case 'greater_than':
      return Number(fieldValue) > Number(value);
    
    case 'less_than':
      return Number(fieldValue) < Number(value);
    
    default:
      return false;
  }
}

/**
 * Apply action to transaction
 */
function applyAction(
  transaction: ProcessedTransaction,
  action: RuleAction
): ProcessedTransaction {
  const updated = { ...transaction };
  
  if (action.rename) {
    updated.description = action.rename;
  }
  
  if (action.account) {
    updated.account = action.account;
  }
  
  if (action.category) {
    updated.category = action.category;
  }
  
  if (action.memo) {
    updated.memo = action.memo;
  }
  
  if (action.class) {
    updated.class = action.class;
  }
  
  if (action.markAsTransfer) {
    updated.type = 'transfer';
  }
  
  if (action.splits && action.splits.length > 0) {
    updated.splits = action.splits;
  }
  
  return updated;
}

/**
 * Validate rule splits add up to transaction amount
 */
export function validateSplits(transaction: Transaction, splits: RuleSplit[]): {
  valid: boolean;
  message?: string;
} {
  const totalAmount = Math.abs(transaction.amount);
  
  // Calculate split totals
  let splitTotal = 0;
  
  for (const split of splits) {
    if (split.percentage) {
      splitTotal += (totalAmount * split.percentage) / 100;
    } else {
      splitTotal += Math.abs(split.amount);
    }
  }
  
  const difference = Math.abs(totalAmount - splitTotal);
  
  // Allow small rounding errors (1 cent)
  if (difference > 0.01) {
    return {
      valid: false,
      message: `Split amounts ($${splitTotal.toFixed(2)}) don't match transaction amount ($${totalAmount.toFixed(2)})`,
    };
  }
  
  return { valid: true };
}

/**
 * Create rule from transaction (quick add)
 */
export function createRuleFromTransaction(
  transaction: Transaction,
  options: {
    matchField: 'description' | 'amount' | 'both';
    account: string;
    rename?: string;
    class?: string;
  }
): { condition: RuleCondition; action: RuleAction } {
  let condition: RuleCondition;
  
  switch (options.matchField) {
    case 'description':
      condition = {
        field: 'description',
        operator: 'contains',
        value: transaction.description,
      };
      break;
    
    case 'amount':
      condition = {
        field: 'amount',
        operator: 'equals',
        value: Math.abs(transaction.amount),
      };
      break;
    
    case 'both':
    default:
      condition = {
        field: 'description',
        operator: 'contains',
        value: transaction.description,
      };
      break;
  }
  
  const action: RuleAction = {
    account: options.account,
    rename: options.rename,
    class: options.class,
  };
  
  return { condition, action };
}









