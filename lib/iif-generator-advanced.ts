import { format } from 'date-fns';

export interface AdvancedIIFTransaction {
  date: Date;
  description: string;
  amount: number;
  type: 'deposit' | 'payment' | 'transfer';
  account?: string;
  category?: string;
  memo?: string;
  class?: string;
  checkNumber?: string;
  splits?: Array<{
    account: string;
    amount: number;
    memo?: string;
    class?: string;
  }>;
}

/**
 * Generate IIF file with advanced features:
 * - Split transactions
 * - Classes
 * - Check numbers
 * - Transfers
 */
export function generateAdvancedIIF(
  transactions: AdvancedIIFTransaction[],
  accountName: string = 'Checking'
): string {
  const lines: string[] = [];

  // IIF Header
  lines.push('!TRNS\tTRNSID\tTRNSTYPE\tDATE\tACCNT\tNAME\tCLASS\tAMOUNT\tDOCNUM\tCLEAR\tTOPRINT\tMEMO');
  lines.push('!SPL\tSPLID\tTRNSTYPE\tDATE\tACCNT\tNAME\tCLASS\tAMOUNT\tDOCNUM\tCLEAR\tTOPRINT\tMEMO');
  lines.push('!ENDTRNS');

  for (const transaction of transactions) {
    const dateStr = format(transaction.date, 'MM/dd/yyyy');
    const transType = transaction.type === 'transfer' 
      ? 'TRANSFER' 
      : transaction.type === 'deposit' 
      ? 'DEPOSIT' 
      : 'CHECK';
    
    const memo = transaction.memo || transaction.description;
    const qbClass = transaction.class || '';
    const checkNum = transaction.checkNumber || '';
    const clearStatus = transaction.type === 'transfer' ? 'X' : '';

    // Handle split transactions
    if (transaction.splits && transaction.splits.length > 0) {
      // Main transaction line
      lines.push(
        `TRNS\t\t${transType}\t${dateStr}\t${accountName}\t\t${qbClass}\t${transaction.amount.toFixed(2)}\t${checkNum}\t${clearStatus}\t\t${memo}`
      );
      
      // Split lines
      for (const split of transaction.splits) {
        const splitClass = split.class || qbClass;
        const splitMemo = split.memo || memo;
        lines.push(
          `SPL\t\t${transType}\t${dateStr}\t${split.account}\t\t${splitClass}\t${split.amount.toFixed(2)}\t\t\t\t${splitMemo}`
        );
      }
    } else {
      // Regular transaction (single split)
      const category = transaction.category || (transaction.type === 'deposit' ? 'Income' : 'Expenses');
      
      // Main transaction line (affects the bank account)
      lines.push(
        `TRNS\t\t${transType}\t${dateStr}\t${accountName}\t\t${qbClass}\t${transaction.amount.toFixed(2)}\t${checkNum}\t${clearStatus}\t\t${memo}`
      );
      
      // Split line (offsetting account)
      const splitAmount = -transaction.amount;
      lines.push(
        `SPL\t\t${transType}\t${dateStr}\t${category}\t\t${qbClass}\t${splitAmount.toFixed(2)}\t\t\t\t${memo}`
      );
    }
    
    lines.push('ENDTRNS');
  }

  return lines.join('\n');
}

/**
 * Validate IIF structure before export
 */
export function validateIIF(transactions: AdvancedIIFTransaction[]): {
  valid: boolean;
  errors: string[];
  warnings: string[];
} {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  for (let i = 0; i < transactions.length; i++) {
    const t = transactions[i];
    
    // Check for missing required fields
    if (!t.date) {
      errors.push(`Transaction ${i + 1}: Missing date`);
    }
    
    if (!t.description) {
      warnings.push(`Transaction ${i + 1}: Missing description`);
    }
    
    if (t.amount === 0) {
      warnings.push(`Transaction ${i + 1}: Amount is zero`);
    }
    
    // Validate splits
    if (t.splits && t.splits.length > 0) {
      const totalSplits = t.splits.reduce((sum, s) => sum + s.amount, 0);
      const diff = Math.abs(totalSplits - (-t.amount));
      
      if (diff > 0.01) {
        errors.push(
          `Transaction ${i + 1}: Split amounts ($${totalSplits.toFixed(2)}) don't match transaction amount ($${Math.abs(t.amount).toFixed(2)})`
        );
      }
      
      // Check for empty account names
      for (const split of t.splits) {
        if (!split.account || split.account.trim() === '') {
          errors.push(`Transaction ${i + 1}: Split has empty account name`);
        }
      }
    }
    
    // Validate account names (no special characters that QB can't handle)
    if (t.account && /[<>]/.test(t.account)) {
      errors.push(`Transaction ${i + 1}: Account name contains invalid characters`);
    }
  }
  
  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}









