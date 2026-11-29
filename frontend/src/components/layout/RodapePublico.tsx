import { Box, Link as MuiLink, Stack, Typography } from '@mui/material';
import InstagramIcon from '@mui/icons-material/Instagram';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import CakeOutlinedIcon from '@mui/icons-material/CakeOutlined';

export function RodapePublico() {
  return (
    <Box component="footer" sx={{ mt: 5, px: { xs: 2, sm: 4 }, py: 3, borderTop: '1px solid #f0e7e0', bgcolor: '#fffdfb' }}>
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={{ xs: 2.5, md: 0 }}
        alignItems={{ xs: 'flex-start', md: 'center' }}
        justifyContent="space-between"
      >
        {/* Lado esquerdo: logo + nome */}
        <Stack direction="row" spacing={1.2} alignItems="center">
          <Box component="img" src="/images/logo/mi-cakes-icon.png" alt="Mi Cakes" sx={{ width: 42, height: 42, objectFit: 'contain' }} />
          {/*<Typography fontWeight={800} fontSize={16}>Mi Cakes</Typography>*/}
          <Typography fontFamily='"Dancing Script", cursive' fontWeight={800} fontSize= {{ xs: 32, sm: 24 }} color="text.primary" sx={{ letterSpacing: '0.01em' }}>
            Mi Cakes
          </Typography>
        </Stack>

        {/* Lado direito: endereço 🧁 telefone 🧁 instagram — ocupa todo o espaço restante */}
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          alignItems={{ xs: 'flex-start', md: 'center' }}
          justifyContent={{ md: 'space-evenly' }}
          gap={{ xs: 1.5, md: 0 }}
          sx={{ flex: { md: 1 }, ml: { md: 4 } }}
        >
          {/* Endereço */}
          <Stack direction="row" spacing={0.75} alignItems="center" justifyContent="center">
            <LocationOnOutlinedIcon sx={{ fontSize: 17, color: 'text.secondary' }} />
            <Typography variant="body2">Cond. Village Horto — Horto — Macaé — RJ</Typography>
          </Stack>

          {/* Separador cupcake — só no desktop */}
          <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', color: 'primary.light' }}>
            <CakeOutlinedIcon sx={{ fontSize: 16 }} />
          </Box>

          {/* WhatsApp */}
          <MuiLink href="https://wa.me/5522999861465" target="_blank" rel="noopener noreferrer" underline="hover" color="inherit">
            <Stack direction="row" spacing={0.75} alignItems="center" justifyContent="center">
              <PhoneOutlinedIcon sx={{ fontSize: 17, color: 'text.secondary' }} />
              <Typography variant="body2">(22) 99986-1465</Typography>
            </Stack>
          </MuiLink>

          {/* Separador cupcake — só no desktop */}
          <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', color: 'primary.light' }}>
            <CakeOutlinedIcon sx={{ fontSize: 16 }} />
          </Box>

          {/* Instagram */}
          <MuiLink href="https://www.instagram.com/micakesconfeitariaartesanal?r=nametag" target="_blank" rel="noopener noreferrer" underline="hover" color="inherit">
            <Stack direction="row" spacing={0.75} alignItems="center" justifyContent="center">
              <InstagramIcon sx={{ fontSize: 17, color: 'text.secondary' }} />
              <Typography variant="body2">@micakesconfeitariaartesanal</Typography>
            </Stack>
          </MuiLink>
        </Stack>
      </Stack>
    </Box>
  );
}
