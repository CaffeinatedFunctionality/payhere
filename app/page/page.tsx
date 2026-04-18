import Link from 'next/link';
import {
  Box,
  Button,
  Typography,
  Container
} from '@mui/material';

export default function HomePage() {
  return (
    <Container maxWidth="sm">
      <Box sx={{ my: 8 }}>
        <Typography variant="h3" align="center" gutterBottom>
          PayHere
        </Typography>
        <Typography variant="h5" align="center" color="text.secondary">
          Get paid instantly after completing work
        </Typography>
        <Box sx={{ my: 6 }}>
          <Link href="/login">
            <Button variant="contained" size="large" sx={{ width: '100%', maxWidth: 400 }}>
              Sign In to Get Started
            </Button>
          </Link>
        </Box>
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="body2" color="text.secondary">
            Create invoices • Accept credit cards • Track income
          </Typography>
        </Box>
      </Box>
    </Container>
  );
}
