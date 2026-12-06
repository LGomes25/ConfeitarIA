import { Card, CardActionArea, CardMedia, Typography } from '@mui/material';
import { Link } from 'react-router-dom';

interface CategoriaCardProps {
  titulo: string;
  imagem: string;
  caminho: string;
}

export function CategoriaCard({ titulo, imagem, caminho }: CategoriaCardProps) {
  return (
    <Card
      sx={{
        height: { xs: 220, sm: 250 },
        borderRadius: 3,
        border: '1px solid #f0e7e0',
        overflow: 'hidden',
        transition: 'transform 180ms ease, box-shadow 180ms ease',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: '0 12px 28px rgba(83, 48, 36, 0.16)',
        },
      }}
    >
      <CardActionArea component={Link} to={caminho} sx={{ height: '100%', position: 'relative' }}>
        <CardMedia
          component="img"
          image={imagem}
          alt={titulo}
          sx={{ height: '100%', width: '100%', objectFit: 'cover' }}
          onError={(event) => {
            event.currentTarget.style.display = 'none';
          }}
        />
        <Typography
          component="h2"
          sx={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            px: 2.5,
            py: 2,
            background: 'linear-gradient(180deg, rgba(35, 22, 18, 0) 0%, rgba(35, 22, 18, 0.82) 100%)',
            color: '#fff',
            fontSize: { xs: 20, sm: 22 },
            fontWeight: 800,
            textAlign: 'center',
          }}
        >
          {titulo}
        </Typography>
      </CardActionArea>
    </Card>
  );
}
