import type { ReactNode } from 'react';
import { Box, Button } from '@mui/material';
import { Link } from 'react-router-dom';
import { PageHeader } from '../common/PageHeader';

interface PaginaCategoriaProps {
  titulo: string;
  descricao: string;
  children: ReactNode;
}

export function PaginaCategoria({ titulo, descricao, children }: PaginaCategoriaProps) {
  const botaoVoltar = (margin: 'top' | 'bottom') => (
    <Button
      component={Link}
      to="/produtos"
      variant="outlined"
      sx={{
        alignSelf: 'flex-start',
        borderRadius: 2.5,
        ...(margin === 'top'
          ? { mb: { xs: 3, sm: 4, md: 5 } }
          : { mt: { xs: 4, sm: 5, md: 6 } }),
      }}
    >
      ← Voltar para Produtos
    </Button>
  );

  return (
    <>
      {botaoVoltar('top')}
      <PageHeader title={titulo} description={descricao} />
      <Box>{children}</Box>
      {botaoVoltar('bottom')}
    </>
  );
}
