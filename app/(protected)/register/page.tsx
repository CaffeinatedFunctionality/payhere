import Link from 'next/link';
import {
  Box,
  Button,
  Container,
  TextField,
  Typography,
  Link as MuiLink,
  Stack
} from '@mui/material';
import { useState } from 'react';
import { createUserWithEmailPassword } from '@/lib/auth';

export default function RegisterPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await createUserWithEmailPassword(email, password);
      // Redirect to dashboard on success
      window.location.href = '/dashboard';
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="xs" sx={{ py: 8 }}>
      <Box sx={{ textAlign: 'center', mb: 4 }}>
        <Typography variant="h4">PayHere</Typography>
        <Typography variant="body2" color="text.secondary">
          Create your account
        </Typography>
      </Box>
      <Box sx={{ boxShadow: 3, borderRadius: 2, p: 4 }}>
        <form onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Typography variant="h5" gutterBottom>
            Register
          </Typography>
          <TextField
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoFocus
          />
          <TextField
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {error && (
            <Typography color="error" sx={{ mb: 2 }}>
              {error}
            </Typography>
          )}
          <Button
            type="submit"
            variant="contained"
            color="primary"
            disabled={loading}
            sx={{ px: 3 }}
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </Button>
          <Box sx={{ mt: 3, textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              Already have an account?
            </Typography>
            <Link href="/login" passThru>
              <Typography variant="body2" color="primary" sx={{ cursor: 'pointer' }}>
                Sign in
              </Typography>
            </Link>
          </Box>
        </form>
      </Box>
    </Container>
  );
}
