import { useAuth } from '@/src/context/AuthContext';
import { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Container,
  Typography,
  TextField,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Link as MuiLink,
  TypographyProps,
  Stack,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField as MuiTextField,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { invoiceService } from '@/lib/invoiceService';
import { AddIcon } from '@mui/icons-material';

export default function Dashboard() {
  const { user } = useAuth();
  const [invoices, setInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [openCreateDialog, setOpenCreateDialog] = useState<boolean>(false);
  const [formData, setFormData] = useState<{
    customerName: string;
    customerEmail: string;
    description: string;
    amount: number;
  }>({
    customerName: '',
    customerEmail: '',
    description: '',
    amount: 0,
  });
  const navigate = useNavigate();

  useEffect(() => {
    loadInvoices();
  }, []);

  const loadInvoices = async () => {
    setLoading(true);
    try {
      const data = await invoiceService.getInvoices();
      setInvoices(data);
    } catch (err) {
      setError('Failed to load invoices');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateInvoice = async () => {
    setLoading(true);
    try {
      const invoiceData = {
        customerName: formData.customerName,
        customerEmail: formData.customerEmail,
        description: formData.description,
        amount: formData.amount * 100, // convert to cents
        status: 'draft',
      };
      await invoiceService.createInvoice(invoiceData);
      setOpenCreateDialog(false);
      setFormData({
        customerName: '',
        customerEmail: '',
        description: '',
        amount: 0,
      });
      await loadInvoices();
    } catch (err) {
      setError('Failed to create invoice');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleViewInvoice = (id: string) => {
    navigate(`/invoices/${id}`);
  };

  const handleMarkAsSent = async (id: string) => {
    setLoading(true);
    try {
      await invoiceService.updateInvoice(id, { status: 'sent' });
      await loadInvoices();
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

  return (
    <>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Typography variant="h4" gutterBottom>
          Dashboard
        </Typography>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h6">Your Invoices</Typography>
          <Button variant="contained" color="primary" size="small" onClick={() => setOpenCreateDialog(true)}>
            <AddIcon fontSize="small" />
            New Invoice
          </Button>
        </Box>
        {invoices.length === 0 ? (
          <Typography variant="body2" color="text.secondary" align="center">
            No invoices yet. Create your first invoice!
          </Typography>
        ) : (
          <TableContainer component={Paper}>
            <Table sx={{ minWidth: 650 }} aria-label="simple table">
              <TableHead>
                <TableRow>
                  <TableCell>Invoice #</TableCell>
                  <TableCell align="left">Customer</TableCell>
                  <TableCell align="left">Description</TableCell>
                  <TableCell align="right">Amount</TableCell>
                  <TableCell align="center">Status</TableCell>
                  <TableCell align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {invoices.map((invoice) => (
                  <TableRow key={invoice.id}>
                    <TableCell component="th" scope="row">
                      {invoice.invoiceNumber || 'Draft'}
                    </TableCell>
                    <TableCell>{invoice.customerName}</TableCell>
                    <TableCell>{invoice.description}</TableCell>
                    <TableCell align="right">
                      ${(invoice.amount / 100).toFixed(2)}
                    </TableCell>
                    <TableCell align="center">
                      {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                    </TableCell>
                    <TableCell align="center">
                      <ButtonVariant
                        variant={invoice.status === 'draft' ? 'text' : 'contained'}
                        color={invoice.status === 'paid' ? 'success' : invoice.status === 'sent' ? 'warning' : 'error'}
                        size="small"
                        onClick={() => {
                          if (invoice.status === 'draft') {
                            handleMarkAsSent(invoice.id);
                          }
                        }}
                      >
                        {invoice.status === 'draft' ? 'Send' : 'Paid'}
                      </ButtonVariant>
                      <Button
                        variant="text"
                        size="small"
                        onClick={() => handleViewInvoice(invoice.id)}
                      >
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Container>

      {/* Create Invoice Dialog */}
      <Dialog open={openCreateDialog} onClose={() => setOpenCreateDialog(false)}>
        <DialogTitle>Create New Invoice</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Customer Name"
            type="text"
            fullWidth
            value={formData.customerName}
            onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
          />
          <TextField
            margin="dense"
            label="Customer Email"
            type="email"
            fullWidth
            value={formData.customerEmail}
            onChange={(e) => setFormData({ ...formData, customerEmail: e.target.value })}
          />
          <TextField
            margin="dense"
            label="Description"
            fullWidth
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
          <TextField
            margin="dense"
            label="Amount ($)"
            type="number"
            inputMode="decimal"
            fullWidth
            value={formData.amount}
            onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenCreateDialog(false)} color="secondary">
            Cancel
          </Button>
          <Button
            variant="contained"
            color="primary"
            onClick={handleCreateInvoice}
            disabled={loading}
          >
            {loading ? 'Creating...' : 'Create Invoice'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

// Helper component for button variants
function ButtonVariant(props: any) {
  return <Button {...props} />;
}
