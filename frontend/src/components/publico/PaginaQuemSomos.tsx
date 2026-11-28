import { Box, Grid, Link as MuiLink, Paper, Stack, Typography } from '@mui/material';
import FavoriteOutlinedIcon from '@mui/icons-material/FavoriteOutlined';
import SpaOutlinedIcon from '@mui/icons-material/SpaOutlined';
import HandshakeOutlinedIcon from '@mui/icons-material/HandshakeOutlined';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import ScheduleOutlinedIcon from '@mui/icons-material/ScheduleOutlined';
import InstagramIcon from '@mui/icons-material/Instagram';
import { AppLayout } from '../layout/AppLayout';
import { PageHeader } from '../common/PageHeader';

export function PaginaQuemSomos() {
  return (
    <AppLayout>
      <PageHeader
        title="Mi Cakes"
        description="Feito com carinho, pensado para você."
      />

      {/* Apresentação Principal e História */}
      <Paper elevation={1} sx={{ p: { xs: 3, sm: 5 }, borderRadius: 3, border: '1px solid #f0e7e0', mb: 4 }}>
        <Typography variant="h2" sx={{ mb: 2, fontSize: { xs: '1.4rem', sm: '1.75rem' } }}>
          MiCakes — Feito com carinho, pensado para você!
        </Typography>
        <Typography color="text.secondary" sx={{ lineHeight: 1.9, fontSize: 15, mb: 2.5 }}>
          Na MiCakes, acreditamos que cada momento especial merece um toque único de carinho e doçura.
        </Typography>
        <Typography color="text.secondary" sx={{ lineHeight: 1.9, fontSize: 15 }}>
          Somos uma confeitaria artesanal dedicada a criar produtos personalizados, preparados com cuidado, atenção aos detalhes e muito amor em cada etapa. Cada encomenda é pensada de maneira individualizada, respeitando os gostos, desejos e expectativas de quem escolhe nossos produtos.
        </Typography>
        <Typography color="text.secondary" sx={{ lineHeight: 1.9, fontSize: 15, mb: 2.5 }}>
          Mais do que produzir bolos e doces, queremos proporcionar experiências. Por isso, valorizamos cada cliente, cada história e cada ocasião, oferecendo um atendimento próximo, respeitoso e atencioso.
        </Typography>
        <Typography color="text.secondary" sx={{ lineHeight: 1.9, fontSize: 15, mb: 2.5 }}>
          Aqui, cada detalhe importa. Desde a escolha dos ingredientes até a apresentação final, tudo é feito com dedicação para transformar pequenos momentos em lembranças especiais.
        </Typography>
        <Typography color="text.secondary" sx={{ lineHeight: 1.9, fontSize: 15, fontWeight: 700 }}>
          MiCakes: porque cada pessoa é única, e cada doce também merece ser.
        </Typography>
      </Paper>

      {/* Nosso Propósito */}
      <Paper
        elevation={0}
        sx={{
          p: { xs: 3, sm: 4 },
          borderRadius: 3,
          bgcolor: '#fff5ef',
          border: '1px solid #f6e8df',
          mb: 4,
        }}
      >
        <Typography variant="h3" sx={{ color: 'primary.dark', mb: 1, fontSize: 18 }}>
          Nosso Propósito
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.8 }}>
          Adoçar o dia a dia e celebrar os grandes momentos da vida com produtos preparados de forma honesta, artesanal e memorável.
        </Typography>
      </Paper>

      {/* Nossos Valores */}
      <Typography variant="h2" sx={{ mb: 2.5, fontSize: { xs: '1.3rem', sm: '1.5rem' } }}>
        Nossos Valores
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Paper elevation={0} sx={{ p: 3, height: '100%', bgcolor: '#ffffff', border: '1px solid #f0e7e0', borderRadius: 3 }}>
            <Box sx={{ color: 'primary.main', mb: 1.5 }}>
              <FavoriteOutlinedIcon fontSize="large" />
            </Box>
            <Typography variant="h3" sx={{ fontSize: 17, mb: 1 }}>
              Amor em Cada Detalhe
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
              Não fazemos apenas doces; dedicamos nosso tempo e sensibilidade para entregar afeto em forma de sabor.
            </Typography>
          </Paper>
        </Grid>

        <Paper elevation={0} sx={{ p: { xs: 3, sm: 4 }, mt: 4, borderRadius: 3, bgcolor: '#fff5ef', border: '1px solid #f6e8df' }}>
          <Typography variant="h2" sx={{ mb: 2, fontSize: { xs: '1.3rem', sm: '1.5rem' } }}>
            Contato
          </Typography>
          <Stack spacing={1.2}>
            <Stack direction="row" spacing={1} alignItems="center">
              <LocationOnOutlinedIcon color="primary" />
              <Typography>Cond. Village Horto — Horto — Macaé — RJ</Typography>
            </Stack>
            <MuiLink href="https://wa.me/5522999861465" target="_blank" rel="noopener noreferrer" underline="hover" color="inherit">
              <Stack direction="row" spacing={1} alignItems="center">
                <PhoneOutlinedIcon color="primary" />
                <Typography>(22) 99986-1465</Typography>
              </Stack>
            </MuiLink>
            <MuiLink href="mailto:micakes.contato@gmail.com" underline="hover" color="inherit">
              <Stack direction="row" spacing={1} alignItems="center">
                <EmailOutlinedIcon color="primary" />
                <Typography>micakes.contato@gmail.com</Typography>
              </Stack>
            </MuiLink>
            <Stack direction="row" spacing={1} alignItems="center">
              <ScheduleOutlinedIcon color="primary" />
              <Typography>Segunda a Segunda, das 9h às 21h</Typography>
            </Stack>
            <MuiLink href="https://www.instagram.com/micakesconfeitariaartesanal?r=nametag" target="_blank" rel="noopener noreferrer" underline="hover" color="inherit">
              <Stack direction="row" spacing={1} alignItems="center">
                <InstagramIcon color="primary" />
                <Typography>@micakesconfeitariaartesanal</Typography>
              </Stack>
            </MuiLink>
          </Stack>
        </Paper>

        <Grid item xs={12} md={4}>
          <Paper elevation={0} sx={{ p: 3, height: '100%', bgcolor: '#ffffff', border: '1px solid #f0e7e0', borderRadius: 3 }}>
            <Box sx={{ color: 'primary.main', mb: 1.5 }}>
              <SpaOutlinedIcon fontSize="large" />
            </Box>
            <Typography variant="h3" sx={{ fontSize: 17, mb: 1 }}>
              Ingredientes Nobres
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
              Respeito absoluto à pureza dos insumos, optando sempre por matérias-primas de alta qualidade e procedência.
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper elevation={0} sx={{ p: 3, height: '100%', bgcolor: '#ffffff', border: '1px solid #f0e7e0', borderRadius: 3 }}>
            <Box sx={{ color: 'primary.main', mb: 1.5 }}>
              <HandshakeOutlinedIcon fontSize="large" />
            </Box>
            <Typography variant="h3" sx={{ fontSize: 17, mb: 1 }}>
              Transparência e Cuidado
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
              Relacionamento próximo e atencioso com nossos clientes, fornecedores e parceiros em cada etapa.
            </Typography>
          </Paper>
        </Grid>
      </Grid>
    </AppLayout>
  );
}

