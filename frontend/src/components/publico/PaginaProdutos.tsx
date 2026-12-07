import { AppLayout } from '../layout/AppLayout';
import { Grid } from '@mui/material';
import { PageHeader } from '../common/PageHeader';
import { CategoriaCard } from '../produtos/CategoriaCard';
import { categoriasProdutos } from '../produtos/categoriasProdutos';

export function PaginaProdutos() {
  return (
    <AppLayout>
      <PageHeader
        title="Nossos Produtos"
        description="Cada criação é feita com carinho e atenção aos detalhes. Escolha uma categoria e encante-se! 🍰✨"
      />
      <Grid container spacing={2.5}>
        {categoriasProdutos.map((categoria) => (
          <Grid item xs={12} sm={6} md={4} key={categoria.slug}>
            <CategoriaCard
              titulo={categoria.titulo}
              imagem={categoria.imagem}
              caminho={`/produtos/${categoria.slug}`}
            />
          </Grid>
        ))}
      </Grid>
    </AppLayout>
  );
}
