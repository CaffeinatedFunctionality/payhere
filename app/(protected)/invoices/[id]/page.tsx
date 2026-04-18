import { useAuth } from '@/src/context/AuthContext';
import { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Container,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Link as MuiLink,
  CircularProgress,
  Alert,
  TextField,
} from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import { invoiceService } from '@/lib/invoiceService';
import { stripeService } from '@/lib/stripeService';

export default function InvoiceDetail() {
  const { user } = useAuth();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [paymentIntentSecret, setPaymentIntentSecret] = useState<string | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'loading' | 'succeeded' | 'processing' | 'error'>('idle');

  useEffect(() => {
    loadInvoice();
  }, [id]);

  const loadInvoice = async () => {
    setLoading(true);
    try {
      const data = await invoiceService.getInvoice(id);
      if (data) {
        setInvoice(data);
      } else {
        setError('Invoice not found');
      }
    } catch (err) {
      setError('Failed to load invoice');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handlePay = async () => {
    if (!invoice) return;
    setPaymentStatus('loading');
    try {
      const clientSecret = await stripeService.createPaymentIntent(invoice.amount, 'usd');
      setPaymentIntentSecret(clientSecret);
    } catch (err) {
      setError('Failed to initiate payment');
      console.error(err);
      setPaymentStatus('error');
    } finally {
      setPaymentStatus('idle');
    }
  };

  const handleMarkAsSent = async () => {
    setLoading(true);
    try {
      await invoiceService.updateInvoice(id, { status: 'sent' });
      await loadInvoice();
    } catch (err) {
      setError('Failed to update invoice');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsPaid = async () => {
    setLoading(true);
    try {
      await invoiceService.updateInvoice(id, { status: 'paid', paidAt: new Date() });
      await loadInvoice();
    } catch (err) {
      setError('Failed to update invoice');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Container maxWidth="sm" sx={{ py: 8 }}>
        <Typography variant="h4" align="center">
          Loading...
        </Typography>
        <CircularProgress />
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="sm" sx={{ py: 8 }}>
        <Alert severity="error">{error}</Alert>
      </Container>
    );
  }

  if (!invoice) {
    return (
      <Container maxWidth="sm" sx={{ py: 8 }}>
        <Typography variant="h4" align="center">
          Invoice not found
        </Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4">Invoice #{invoice.invoiceNumber}</Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          {invoice.status === 'draft' && (
            <Button variant="outlined" onClick={handleMarkAsSent}>
              Mark as Sent
            </Button>
          )}
          {invoice.status === 'sent' && (
            <>
              <Button variant="contained" color="primary" onClick={handlePay}>
                Pay Now
              </Button>
              <Button variant="outlined" onClick={handleMarkAsPaid}>
                Mark as Paid
              </Button>
            </>
          )}
          {invoice.status === 'paid' && (
            <Button variant="outlined" color="success">
              Paid
            </Button>
          )}
          <Button variant="text" size="small" onClick={() => navigate(-1)}>
            Back to Dashboard
          </Button>
        </Box>
      </Box>

      <Paper sx={{ p: 3 }}>
        <Typography variant="h5" gutterBottom>
          Bill To
        </Typography>
        <Typography variant="body1">
          {invoice.customerName}
        </Typography>
        {invoice.customerEmail && (
          <Typography variant="body2" color="text.secondary">
            {invoice.customerEmail}
          </Typography>
        )}
      </Paper>

      <Box sx={{ mt: 4 }}>
        <Typography variant="h5" gutterBottom>
          Invoice Details
        </Typography>
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Description</TableCell>
                <TableCell align="right">Amount</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              <TableRow>
                <TableCell>{invoice.description}</TableCell>
                <TableCell align="right">
                  ${(invoice.amount / 100).toFixed(2)}
                </TableCell>
              </TableRow>
              {invoice.taxAmount && invoice.taxAmount > 0 && (
                <TableRow>
                  <TableCell>Tax</TableCell>
                  <TableCell align="right">
                    ${(invoice.taxAmount / 100).toFixed(2)}
                  </TableCell>
                </TableRow>
              )}
              <TableRow>
                <TableCell><strong>Total</strong></TableCell>
                <TableCell align="right"><strong>${(invoice.totalAmount / 100).toFixed(2)}</strong></TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>
      </Box>

      {invoice.status === 'sent' && paymentIntentSecret && (
        <Box sx={{ mt: 4 }}>
          <Typography variant="h5" gutterBottom>
            Payment
          </Typography>
          {/* In a real app, you would use the CardElement from @stripe/react-stripe-js here */}
          <Button
            variant="contained"
            color="primary"
            onClick={handlePay}
            disabled={paymentStatus === 'loading'}
          >
            {paymentStatus === 'loading' ? 'Processing...' : 'Pay with Card'}
          </Button>
          {paymentStatus === 'error' && (
            <Typography color="error">
              Payment failed. Please try again.
            </Typography>
          )}
        </Box>
      )}

      <Box sx={{ mt: 4, textAlign: 'right' }}>
        <Typography variant="body2" color="text.secondary">
          Created: {new Date(invoice.createdAt).toLocaleDateString()}
        </Typography>
        {invoice.paidAt && (
          <Typography variant="body2" color="text.secondary">
            Paid: {new Date(invoice.paidAt).toLocaleDateString()}
          </Typography
        )}
      </Box>
    </Container>
  );
}
