import Papa from 'papaparse';
import { parse as parseDate, isValid } from 'date-fns';

export interface BankFormat {
  name: string;
  dateColumn: string | string[];
  descriptionColumn: string | string[];
  amountColumn: string | string[];
  typeColumn?: string | string[];
  dateFormats: string[];
}

export interface ParsedTransaction {
  date: Date;
  description: string;
  amount: number;
  type: 'deposit' | 'payment' | 'transfer';
  rawData?: any;
}

// Bank format definitions
export const BANK_FORMATS: Record<string, BankFormat> = {
  chase: {
    name: 'Chase Bank',
    dateColumn: ['Posting Date', 'Transaction Date', 'Date'],
    descriptionColumn: ['Description', 'Details'],
    amountColumn: ['Amount'],
    dateFormats: ['MM/dd/yyyy', 'MM/dd/yy'],
  },
  bankofamerica: {
    name: 'Bank of America',
    dateColumn: ['Date', 'Posted Date'],
    descriptionColumn: ['Description', 'Payee'],
    amountColumn: ['Amount'],
    dateFormats: ['MM/dd/yyyy', 'MM/dd/yy'],
  },
  wellsfargo: {
    name: 'Wells Fargo',
    dateColumn: ['Date'],
    descriptionColumn: ['Description', '*'],
    amountColumn: ['Amount'],
    dateFormats: ['MM/dd/yyyy', 'MM/dd/yy'],
  },
  citi: {
    name: 'Citibank',
    dateColumn: ['Date'],
    descriptionColumn: ['Description'],
    amountColumn: ['Debit', 'Credit'],
    dateFormats: ['MM/dd/yyyy', 'MM/dd/yy'],
  },
  capitalone: {
    name: 'Capital One',
    dateColumn: ['Transaction Date', 'Posted Date'],
    descriptionColumn: ['Description'],
    amountColumn: ['Debit', 'Credit'],
    dateFormats: ['yyyy-MM-dd', 'MM/dd/yyyy'],
  },
  usbank: {
    name: 'U.S. Bank',
    dateColumn: ['Date'],
    descriptionColumn: ['Name', 'Memo'],
    amountColumn: ['Amount'],
    dateFormats: ['MM/dd/yyyy', 'MM/dd/yy'],
  },
  generic: {
    name: 'Generic CSV',
    dateColumn: ['Date', 'Transaction Date', 'Posting Date', 'date'],
    descriptionColumn: ['Description', 'Details', 'Payee', 'Memo', 'description', 'Name'],
    amountColumn: ['Amount', 'Debit', 'Credit', 'amount', 'Transaction Amount', 'Value'],
    dateFormats: ['MM/dd/yyyy', 'MM/dd/yy', 'yyyy-MM-dd', 'dd/MM/yyyy', 'M/d/yyyy', 'yyyy/MM/dd'],
  },
};

export function detectBankFormat(headers: string[]): string {
  const headerLower = headers.map(h => h.toLowerCase().trim());

  // Check each bank format
  for (const [bankKey, format] of Object.entries(BANK_FORMATS)) {
    if (bankKey === 'generic') continue;

    const dateColumns = Array.isArray(format.dateColumn) ? format.dateColumn : [format.dateColumn];
    const descColumns = Array.isArray(format.descriptionColumn) ? format.descriptionColumn : [format.descriptionColumn];
    const amountColumns = Array.isArray(format.amountColumn) ? format.amountColumn : [format.amountColumn];

    const hasDateMatch = dateColumns.some(col => headerLower.includes(col.toLowerCase()));
    const hasDescMatch = descColumns.some(col => headerLower.includes(col.toLowerCase()));
    const hasAmountMatch = amountColumns.some(col => headerLower.includes(col.toLowerCase()));

    if (hasDateMatch && hasDescMatch && hasAmountMatch) {
      return bankKey;
    }
  }

  return 'generic';
}

function findColumn(headers: string[], possibleNames: string | string[]): number {
  const names = Array.isArray(possibleNames) ? possibleNames : [possibleNames];
  const headerLower = headers.map(h => h.toLowerCase().trim());

  for (const name of names) {
    const index = headerLower.indexOf(name.toLowerCase());
    if (index !== -1) return index;
  }

  return -1;
}

function parseAmount(value: string | number): number {
  if (!value) return 0;
  
  // If already a number, return it
  if (typeof value === 'number') return value;
  
  // Remove currency symbols, spaces, commas, and quotes
  const cleaned = value.replace(/[$,\s"']/g, '').trim();
  
  // Handle parentheses as negative
  if (cleaned.startsWith('(') && cleaned.endsWith(')')) {
    return -parseFloat(cleaned.slice(1, -1));
  }
  
  return parseFloat(cleaned) || 0;
}

function tryParseDate(dateStr: string, formats: string[]): Date | null {
  if (!dateStr || typeof dateStr !== 'string') {
    return null;
  }

  const trimmedDate = dateStr.trim();
  
  // Try standard date formats first
  for (const format of formats) {
    try {
      const parsed = parseDate(trimmedDate, format, new Date());
      if (isValid(parsed)) {
        return parsed;
      }
    } catch (e) {
      continue;
    }
  }
  
  // Try native JavaScript Date parsing as fallback
  try {
    const nativeDate = new Date(trimmedDate);
    if (isValid(nativeDate) && !isNaN(nativeDate.getTime())) {
      return nativeDate;
    }
  } catch (e) {
    // Continue
  }
  
  return null;
}

export function parseCSV(csvContent: string): {
  transactions: ParsedTransaction[];
  bankDetected: string;
  headers: string[];
  raw: any[];
} {
  const result = Papa.parse(csvContent, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (header: string) => header.trim(),
  });

  if (result.errors.length > 0) {
    throw new Error(`CSV parsing error: ${result.errors[0].message}`);
  }

  const data = result.data as any[];
  const headers = result.meta.fields || [];

  if (headers.length === 0 || data.length === 0) {
    throw new Error('CSV file is empty or invalid');
  }

  const bankDetected = detectBankFormat(headers);
  const format = BANK_FORMATS[bankDetected];

  const dateColIdx = findColumn(headers, format.dateColumn);
  const descColIdx = findColumn(headers, format.descriptionColumn);
  const amountColIdx = findColumn(headers, format.amountColumn);

  if (dateColIdx === -1 || descColIdx === -1 || amountColIdx === -1) {
    console.error('Column detection failed:', {
      headers,
      dateColIdx,
      descColIdx,
      amountColIdx,
      format: bankDetected
    });
    throw new Error(`Unable to detect required columns. Found headers: ${headers.join(', ')}. Please ensure your CSV has Date, Description, and Amount columns.`);
  }

  const transactions: ParsedTransaction[] = [];
  const parseErrors: string[] = [];

  for (let i = 0; i < data.length; i++) {
    const row = data[i];
    const dateStr = row[headers[dateColIdx]];
    const description = row[headers[descColIdx]];
    const amountStr = row[headers[amountColIdx]];

    if (!dateStr || !description) {
      parseErrors.push(`Row ${i + 1}: Missing date or description`);
      continue;
    }

    const date = tryParseDate(dateStr, format.dateFormats);
    if (!date) {
      parseErrors.push(`Row ${i + 1}: Could not parse date "${dateStr}" with formats ${format.dateFormats.join(', ')}`);
      continue;
    }

    const amount = parseAmount(amountStr);
    const type: 'deposit' | 'payment' | 'transfer' = amount >= 0 ? 'deposit' : 'payment';

    transactions.push({
      date,
      description: description.trim(),
      amount,
      type,
      rawData: row,
    });
  }

  if (transactions.length === 0 && parseErrors.length > 0) {
    console.error('Parse errors:', parseErrors);
    throw new Error(`Failed to parse transactions. Errors: ${parseErrors.slice(0, 3).join('; ')}`);
  }

  return {
    transactions,
    bankDetected,
    headers,
    raw: data,
  };
}










