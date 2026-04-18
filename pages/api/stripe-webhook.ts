import type { NextApiRequest, NextApiResponse } from 'next';
import Stripe from 'stripe';
import { db } from '@/lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2022-11-15',
});

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    const buf = req.body;
    const sig = req.headers['stripe-signature'] as string;

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(buf, sig, process.env.STRIPE_WEBHOOK_SECRET!);
    } catch (err) {
      console.log(`⚠️  Webhook signature verification failed.`, err);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // Handle the event
    switch (event.type) {
      case 'payment_intent.succeeded':
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        // Update invoice status to paid
        const invoiceId = paymentIntent.metadata.invoiceId;
        if (invoiceId) {
          const invoiceRef = doc(db, 'invoices', invoiceId);
          await updateDoc(invoiceRef, {
            status: 'paid',
            paidAt: new Date(),
            paymentIntentId: paymentIntent.id
          });
        }
        break;
      case 'payment_intent.payment_failed':
        const paymentIntentFailed = event.data.object as Stripe.PaymentIntent;
        const invoiceIdFailed = paymentIntentFailed.metadata.invoiceId;
        if (invoiceIdFailed) {
          const invoiceRefFailed = doc(db, 'invoices', invoiceIdFailed);
          await updateDoc(invoiceRefFailed, {
            status: 'sent', // or failed? we'll keep as sent for now
          });
        }
        break;
      default:
        console.log(`Unhandled event type ${event.type}`);
    }

    // Return a response to acknowledge receipt of the event
    res.json({ received: true });
  } else {
    res.setHeader('Allow', 'POST');
    res.status(405).end('Method Not Allowed');
  }
}
