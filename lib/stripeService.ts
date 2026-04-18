import { loadStripe } from '@stripe/stripe-js';

let stripePromise: Promise<ReturnType<typeof loadStripe> | null> | null = null;

const getStripe = () => {
  if (!stripePromise) {
    stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);
  }
  return stripePromise;
};

export const stripeService = {
  createPaymentIntent: async (amount: number, currency: string = 'usd') => {
    try {
      const response = await fetch('/api/create-payment-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount, currency })
      });
      const data = await response.json();
      return data.clientSecret;
    } catch (error) {
      console.error('Error creating payment intent:', error);
      throw error;
    }
  },

  retrievePaymentIntent: async (clientSecret: string) => {
    try {
      const response = await fetch('/api/retrieve-payment-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientSecret })
      });
      return await response.json();
    } catch (error) {
      console.error('Error retrieving payment intent:', error);
      throw error;
    }
  },

  getStripe: getStripe
};
