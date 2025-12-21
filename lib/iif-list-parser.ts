/**
 * IIF List Parser - Parse QuickBooks Desktop IIF files to extract lists
 * Supports: Customers, Vendors, Other Names, Accounts, Classes
 */

export interface QBCustomer {
  name: string;
  fullName?: string;
  balance?: number;
  limit?: number;
  terms?: string;
  taxable?: boolean;
  salesTaxCode?: string;
  hidden?: boolean;
}

export interface QBVendor {
  name: string;
  fullName?: string;
  balance?: number;
  limit?: number;
  terms?: string;
  taxable?: boolean;
  hidden?: boolean;
}

export interface QBOtherName {
  name: string;
  fullName?: string;
  hidden?: boolean;
}

export interface QBAccount {
  name: string;
  type: string;
  description?: string;
  accountNumber?: string;
  balance?: number;
  hidden?: boolean;
}

export interface QBClass {
  name: string;
  fullName?: string;
  hidden?: boolean;
}

export interface ParsedQBLists {
  customers: QBCustomer[];
  vendors: QBVendor[];
  otherNames: QBOtherName[];
  accounts: QBAccount[];
  classes: QBClass[];
  raw?: string;
}

/**
 * Parse IIF content and extract QuickBooks lists
 */
export function parseIIFLists(iifContent: string): ParsedQBLists {
  const lines = iifContent.split('\n').map(line => line.trim());
  
  const customers: QBCustomer[] = [];
  const vendors: QBVendor[] = [];
  const otherNames: QBOtherName[] = [];
  const accounts: QBAccount[] = [];
  const classes: QBClass[] = [];

  let currentSection: string | null = null;
  let headers: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    // Skip empty lines
    if (!line || line.length === 0) {
      currentSection = null;
      headers = [];
      continue;
    }

    // Detect section headers
    if (line.startsWith('!CUST')) {
      currentSection = 'CUST';
      headers = parseIIFLine(line.substring(1)); // Remove '!'
      continue;
    } else if (line.startsWith('!VEND')) {
      currentSection = 'VEND';
      headers = parseIIFLine(line.substring(1));
      continue;
    } else if (line.startsWith('!OTHERNAME')) {
      currentSection = 'OTHERNAME';
      headers = parseIIFLine(line.substring(1));
      continue;
    } else if (line.startsWith('!ACCNT')) {
      currentSection = 'ACCNT';
      headers = parseIIFLine(line.substring(1));
      continue;
    } else if (line.startsWith('!CLASS')) {
      currentSection = 'CLASS';
      headers = parseIIFLine(line.substring(1));
      continue;
    }

    // Skip other section types (transactions, etc.)
    if (line.startsWith('!')) {
      currentSection = null;
      headers = [];
      continue;
    }

    // Parse data lines
    if (currentSection && headers.length > 0) {
      const values = parseIIFLine(line);
      const data = zipArrays(headers, values);

      switch (currentSection) {
        case 'CUST':
          customers.push(parseCustomer(data));
          break;
        case 'VEND':
          vendors.push(parseVendor(data));
          break;
        case 'OTHERNAME':
          otherNames.push(parseOtherName(data));
          break;
        case 'ACCNT':
          accounts.push(parseAccount(data));
          break;
        case 'CLASS':
          classes.push(parseClass(data));
          break;
      }
    }
  }

  return {
    customers,
    vendors,
    otherNames,
    accounts,
    classes,
    raw: iifContent,
  };
}

/**
 * Parse a single IIF line into fields (tab-delimited)
 */
function parseIIFLine(line: string): string[] {
  return line.split('\t').map(field => field.trim());
}

/**
 * Combine headers and values into an object
 */
function zipArrays(headers: string[], values: string[]): Record<string, string> {
  const result: Record<string, string> = {};
  headers.forEach((header, index) => {
    result[header] = values[index] || '';
  });
  return result;
}

/**
 * Parse customer data
 */
function parseCustomer(data: Record<string, string>): QBCustomer {
  return {
    name: data.NAME || data.CUST || '',
    fullName: data.NAME || data.CUST || '',
    balance: parseFloat(data.BADDR1 || data.BALANCE || '0') || 0,
    limit: parseFloat(data.LIMIT || '0') || 0,
    terms: data.TERMS || undefined,
    taxable: data.TAXABLE === 'Y',
    salesTaxCode: data.SALESTAXCODE || undefined,
    hidden: data.HIDDEN === 'Y',
  };
}

/**
 * Parse vendor data
 */
function parseVendor(data: Record<string, string>): QBVendor {
  return {
    name: data.NAME || data.VEND || '',
    fullName: data.NAME || data.VEND || '',
    balance: parseFloat(data.BALANCE || '0') || 0,
    limit: parseFloat(data.LIMIT || '0') || 0,
    terms: data.TERMS || undefined,
    taxable: data.TAXABLE === 'Y',
    hidden: data.HIDDEN === 'Y',
  };
}

/**
 * Parse other name data
 */
function parseOtherName(data: Record<string, string>): QBOtherName {
  return {
    name: data.NAME || data.OTHERNAME || '',
    fullName: data.NAME || data.OTHERNAME || '',
    hidden: data.HIDDEN === 'Y',
  };
}

/**
 * Parse account data
 */
function parseAccount(data: Record<string, string>): QBAccount {
  return {
    name: data.NAME || data.ACCNT || '',
    type: data.ACCNTTYPE || data.TYPE || 'BANK',
    description: data.DESC || undefined,
    accountNumber: data.ACCNUM || undefined,
    balance: parseFloat(data.BALANCE || '0') || 0,
    hidden: data.HIDDEN === 'Y',
  };
}

/**
 * Parse class data
 */
function parseClass(data: Record<string, string>): QBClass {
  return {
    name: data.NAME || data.CLASS || '',
    fullName: data.NAME || data.CLASS || '',
    hidden: data.HIDDEN === 'Y',
  };
}

/**
 * Filter out hidden items
 */
export function filterHidden<T extends { hidden?: boolean }>(items: T[]): T[] {
  return items.filter(item => !item.hidden);
}

/**
 * Get unique names from a list
 */
export function getUniqueNames<T extends { name: string }>(items: T[]): string[] {
  const names = items.map(item => item.name).filter(name => name && name.length > 0);
  return Array.from(new Set(names)).sort();
}

































