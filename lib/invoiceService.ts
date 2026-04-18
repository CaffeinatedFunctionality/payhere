import { db } from '@/lib/firebase';
import { collection, addDoc, getDoc, doc, updateDoc, query, where, orderBy, limit, getDocs, deleteDoc } from 'firebase/firestore';
import { Invoice } from '@/lib/models';

const INVOICES_COLLECTION = 'invoices';

export const invoiceService = {
  createInvoice: async (invoiceData: Omit<Invoice, 'id'>) => {
    const docRef = await addDoc(collection(db, INVOICES_COLLECTION), {
      ...invoiceData,
      createdAt: new Date(),
      updatedAt: new Date(),
      invoiceNumber: `INV-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    });
    return docRef.id;
  },

  getInvoice: async (id: string) => {
    const docRef = doc(db, INVOICES_COLLECTION, id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as Invoice;
    }
    return null;
  },

  updateInvoice: async (id: string, invoiceData: Partial<Invoice>) => {
    const docRef = doc(db, INVOICES_COLLECTION, id);
    await updateDoc(docRef, {
      ...invoiceData,
      updatedAt: new Date(),
    });
  },

  getInvoices: async (limitCount = 50) => {
    const q = query(
      collection(db, INVOICES_COLLECTION),
      orderBy('createdAt', 'desc'),
      limit(limitCount)
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Invoice));
  },

  getInvoicesByStatus: async (status: Invoice['status'], limitCount = 50) => {
    const q = query(
      collection(db, INVOICES_COLLECTION),
      where('status', '==', status),
      orderBy('createdAt', 'desc'),
      limit(limitCount)
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Invoice));
  },

  deleteInvoice: async (id: string) => {
    const docRef = doc(db, INVOICES_COLLECTION, id);
    await deleteDoc(docRef);
  }
};
