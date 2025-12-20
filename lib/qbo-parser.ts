import { parseStringPromise } from 'xml2js';
import { parse as parseDate, isValid } from 'date-fns';

export interface QBOTransaction {
  date: Date;
  description: string;
  amount: number;
  type: 'deposit' | 'payment' | 'transfer';
  memo?: string;
  checkNumber?: string;
  rawData?: any;
}

/**
 * Parse QBO (Quicken/QuickBooks Web Connect) file
 * QBO files are XML-based OFX (Open Financial Exchange) format
 */
export async function parseQBO(content: string): Promise<{
  transactions: QBOTransaction[];
  accountId?: string;
  bankName?: string;
}> {
  try {
    // QBO files can be in SGML (OFX 1.x) or XML (OFX 2.x) format
    const isXML = content.trim().startsWith('<?xml');
    
    let xmlContent = content;
    
    if (!isXML) {
      // Convert SGML OFX 1.x to XML
      xmlContent = convertSGMLToXML(content);
    }
    
    const parsed = await parseStringPromise(xmlContent, {
      explicitArray: false,
      ignoreAttrs: false,
    });
    
    // Navigate OFX structure
    const ofx = parsed.OFX || parsed.ofx;
    if (!ofx) {
      throw new Error('Invalid QBO/OFX file structure');
    }
    
    // Find bank statement
    const bankmsgsrs = ofx.BANKMSGSRSV1 || ofx.CREDITCARDMSGSRSV1;
    if (!bankmsgsrs) {
      throw new Error('No bank transaction data found in QBO file');
    }
    
    const stmttrnrs = bankmsgsrs.STMTTRNRS || bankmsgsrs.CCSTMTTRNRS;
    const stmtrs = stmttrnrs?.STMTRS || stmttrnrs?.CCSTMTRS;
    
    if (!stmtrs) {
      throw new Error('No statement data found');
    }
    
    const accountId = stmtrs.BANKACCTFROM?.ACCTID || stmtrs.CCACCTFROM?.ACCTID;
    const bankId = stmtrs.BANKACCTFROM?.BANKID || stmtrs.CCACCTFROM?.ACCTID;
    
    // Get transaction list
    const transList = stmtrs.BANKTRANLIST || stmtrs.CCSTMTLIST;
    if (!transList) {
      throw new Error('No transactions found');
    }
    
    let stmttrns = transList.STMTTRN;
    
    // Ensure it's an array
    if (!Array.isArray(stmttrns)) {
      stmttrns = stmttrns ? [stmttrns] : [];
    }
    
    const transactions: QBOTransaction[] = [];
    
    for (const trn of stmttrns) {
      const dateStr = trn.DTPOSTED || trn.DTUSER;
      const amount = parseFloat(trn.TRNAMT);
      const description = trn.NAME || trn.MEMO || '';
      const memo = trn.MEMO || '';
      const checkNum = trn.CHECKNUM || '';
      
      if (!dateStr || isNaN(amount)) continue;
      
      // Parse OFX date format (YYYYMMDDHHMMSS)
      const date = parseOFXDate(dateStr);
      if (!date) continue;
      
      const type: 'deposit' | 'payment' | 'transfer' = 
        amount >= 0 ? 'deposit' : 'payment';
      
      transactions.push({
        date,
        description: description.trim(),
        amount,
        type,
        memo: memo.trim(),
        checkNumber: checkNum,
        rawData: trn,
      });
    }
    
    return {
      transactions,
      accountId,
      bankName: bankId,
    };
  } catch (error: any) {
    throw new Error(`Failed to parse QBO file: ${error.message}`);
  }
}

/**
 * Parse OFX date format (YYYYMMDDHHMMSS or YYYYMMDD)
 */
function parseOFXDate(dateStr: string): Date | null {
  // Remove any timezone info
  const cleaned = dateStr.split('[')[0].trim();
  
  // Extract date parts
  const year = cleaned.substring(0, 4);
  const month = cleaned.substring(4, 6);
  const day = cleaned.substring(6, 8);
  
  const dateString = `${year}-${month}-${day}`;
  const date = new Date(dateString);
  
  return isValid(date) ? date : null;
}

/**
 * Convert SGML OFX 1.x format to XML
 * This is a simplified conversion for basic OFX files
 */
function convertSGMLToXML(sgml: string): string {
  // Remove header lines
  const lines = sgml.split('\n');
  const dataStart = lines.findIndex(line => line.trim().startsWith('<OFX>'));
  
  if (dataStart === -1) {
    throw new Error('Invalid OFX SGML format');
  }
  
  let xml = lines.slice(dataStart).join('\n');
  
  // Close self-closing tags
  xml = xml.replace(/<([A-Z][A-Z0-9]*)>([^<\n]+)(?!\<\/\1\>)/g, '<$1>$2</$1>');
  
  // Add XML declaration
  xml = '<?xml version="1.0" encoding="UTF-8"?>\n' + xml;
  
  return xml;
}

/**
 * Parse OFX file (alias for QBO)
 */
export async function parseOFX(content: string) {
  return parseQBO(content);
}









