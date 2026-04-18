export interface Invoice {
  id?: string;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  description: string;
  amount: number; // in cents
  status: 'draft' | 'sent' | 'paid' | 'cancelled';
  createdAt: Date;
  updatedAt: Date;
  dueDate?: Date;
  paidAt?: Date;
  invoiceNumber: string;
  taxRate?: number; // percentage
  taxAmount?: number; // in cents
  totalAmount: number; // amount + tax
  paymentIntentId?: string;
  receiptUrl?: string;
}

export interface InvoiceItem {
  description: string;
  quantity: number;
  unitPrice: number; // in cents
  amount: number; // quantity * unitPrice
}
