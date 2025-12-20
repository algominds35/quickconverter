import { format } from 'date-fns';

export interface IIFTransaction {
  date: Date;
  description: string;
  amount: number;
  type: 'deposit' | 'payment' | 'transfer';
  account?: string;
  payee?: string;
  class?: string;
  category?: string;
  memo?: string;
}

export function generateIIF(transactions: IIFTransaction[], accountName: string = 'Checking'): string {
  const lines: string[] = [];

  // IIF Header
  lines.push('!TRNS\tTRNSID\tTRNSTYPE\tDATE\tACCNT\tNAME\tCLASS\tAMOUNT\tDOCNUM\tCLEAR\tTOPRINT\tMEMO');
  lines.push('!SPL\tSPLID\tTRNSTYPE\tDATE\tACCNT\tNAME\tCLASS\tAMOUNT\tDOCNUM\tCLEAR\tTOPRINT\tMEMO');
  lines.push('!ENDTRNS');

  for (const transaction of transactions) {
    const dateStr = format(transaction.date, 'MM/dd/yyyy');
    const transType = transaction.type === 'deposit' ? 'DEPOSIT' : 'CHECK';
    const amount = Math.abs(transaction.amount);
    const memo = transaction.memo || transaction.description;
    const payee = transaction.payee || '';
    const qbClass = transaction.class || '';
    
    // Determine the account (use provided account or default based on type)
    const targetAccount = transaction.account || 
                         transaction.category || 
                         (transaction.type === 'deposit' ? 'Income' : 'Expenses');

    // Main transaction line (affects the bank account)
    // Format: TRNS	ID	TYPE	DATE	ACCNT	NAME	CLASS	AMOUNT	DOCNUM	CLEAR	TOPRINT	MEMO
    lines.push(`TRNS\t\t${transType}\t${dateStr}\t${accountName}\t${payee}\t${qbClass}\t${transaction.amount.toFixed(2)}\t\t\t\t${memo}`);
    
    // Split line (offsetting account)
    // Format: SPL	ID	TYPE	DATE	ACCNT	NAME	CLASS	AMOUNT	DOCNUM	CLEAR	TOPRINT	MEMO
    const splitAmount = -transaction.amount;
    lines.push(`SPL\t\t${transType}\t${dateStr}\t${targetAccount}\t${payee}\t${qbClass}\t${splitAmount.toFixed(2)}\t\t\t\t${memo}`);
    
    lines.push('ENDTRNS');
  }

  return lines.join('\n');
}

export function downloadIIF(iifContent: string, filename: string): void {
  const blob = new Blob([iifContent], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.iif') ? filename : `${filename}.iif`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}










