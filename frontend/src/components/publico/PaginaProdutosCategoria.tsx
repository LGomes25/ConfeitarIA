import { useCallback } from 'react';
import { Alert, Button, Grid } from '@mui/material';
import { Navigate, useParams } from 'react-router-dom';
import { AppLayout } from '../layout/AppLayout';
import { PaginaCategoria } from '../produtos/PaginaCategoria';
import { ProdutoCardPublico } from '../vitrine/ProdutoCardPublico';
import { EmptyState, LoadingState } from '../feedback/AsyncStates';
import { useAsyncData } from '../../hooks/useAsyncData';
import { fase4Service } from '../../services/fase4Service';
import { categoriasProdutos } from '../produtos/categoriasProdutos';

export function PaginaProdutosCategoria() {
  const { slug } = useParams<{ slug: string }>();
  const categoria = categoriasProdutos.find((item) => item.slug === slug);

  const carregar = useCallback(
    () => categoria ? fase4Service.listarProdutosAtivos(categoria.categoria) : Promise.resolve([]),
    [categoria],
  );
  const { data: produtos, loading, error, reload } = useAsyncData(carregar);

  if (!categoria) {
    return <Navigate to="/produtos" replace />;
  }

  return (
    <AppLayout>
      <PaginaCategoria titulo={categoria.titulo} descricao={categoria.descricao}>
        {loading && <LoadingState label="Carregando produtos..." />}
        {!loading && error && (
          <Alert severity="error" action={<Button color="inherit" onClick={reload}>Tentar novamente</Button>}>
            {error}
          </Alert>
        )}
        {!loading && !error && !produtos?.length && (
          <EmptyState>Em breve teremos novidades por aqui! 🧁✨</EmptyState>
        )}
        {!loading && !error && Boolean(produtos?.length) && (
          <Grid container spacing={2.5}>
            {produtos?.map((produto, index) => (
              <Grid item xs={12} sm={6} md={4} key={`${produto.nomePublico}-${index}`}>
                <ProdutoCardPublico produto={produto} />
              </Grid>
            ))}
          </Grid>
        )}
      </PaginaCategoria>
    </AppLayout>
  );
}
