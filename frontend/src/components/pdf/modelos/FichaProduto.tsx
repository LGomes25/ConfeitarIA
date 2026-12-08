import { Document, Page, Text, View } from '@react-pdf/renderer';
import type { Produto } from '../../../types/produto.types';
import { TIPOS_PRODUTO } from '../../../types/produto.types';
import { CabecalhoPadrao } from './CabecalhoPadrao';
import { RodapePadrao } from './RodapePadrao';
import { TabelaInsumos, type LinhaInsumoPDF } from './TabelaInsumos';
import { estilosGlobaisPDF } from './EstilosGlobaisPDF';

export interface GrupoComposicaoPDF {
  titulo: string;
  insumos: LinhaInsumoPDF[];
  componentes?: Array<{ titulo: string; insumos: LinhaInsumoPDF[] }>;
}

export function FichaProduto({
  dados,
  grupos,
}: {
  dados: Produto;
  grupos: GrupoComposicaoPDF[];
}) {
  const tipoLabel = TIPOS_PRODUTO.find((tipo) => tipo.value === dados.tipoProduto)?.label
    ?? dados.tipoProduto
    ?? 'Não informado';
  const caracteristicas = [
    dados.semLactose ? 'Sem Lactose' : null,
    dados.semGluten ? 'Sem Glúten' : null,
    dados.vegano ? 'Vegano' : null,
  ].filter(Boolean);
  const especificacoes = dados.especificacoesAdicionais || dados.especificacaoExtra;

  return (
    <Document title={`Ficha de Produto - ${dados.nomePublico}`} subject="Ficha técnica sem valores monetários">
      <Page size="A4" style={estilosGlobaisPDF.page}>
        <CabecalhoPadrao titulo="Ficha de Produto" />
        <Text style={estilosGlobaisPDF.tituloSecao}>Informações Gerais</Text>
        <View style={estilosGlobaisPDF.linhaInfo}>
          <Text style={estilosGlobaisPDF.label}>Nome</Text>
          <Text
            style={{
              fontSize: 14,
              fontWeight: 'bold',
              color: '#6B2D4F',
            }}
          >
            {dados.nomePublico}
          </Text>
        </View>
        <View style={estilosGlobaisPDF.linhaInfo}>
          <Text style={estilosGlobaisPDF.label}>Tipo de produto</Text>
          <Text style={estilosGlobaisPDF.valor}>{tipoLabel}</Text>
        </View>
        <View style={estilosGlobaisPDF.linhaInfo}>
          <Text style={estilosGlobaisPDF.label}>Características especiais</Text>
          <Text style={estilosGlobaisPDF.valor}>
            {[
              ...caracteristicas,
              ...(especificacoes ? [especificacoes] : []),
            ].join(', ') || 'Nenhuma característica especial assinalada'}
          </Text>
        </View>

        <Text style={estilosGlobaisPDF.tituloSecao}>Ingredientes Principais</Text>
        <Text style={estilosGlobaisPDF.texto}>
          {dados.ingredientesPrincipais || 'Não informados'}
        </Text>

        <Text style={estilosGlobaisPDF.tituloSecao}>Composição da Receita</Text>
        {grupos.length === 0 ? (
          <Text style={estilosGlobaisPDF.texto}>Nenhum componente ou insumo cadastrado.</Text>
        ) : grupos.map((grupo, index) => (
          <View key={`${grupo.titulo}-${index}`} wrap={false}>
            <Text style={estilosGlobaisPDF.subtitulo}>{grupo.titulo}</Text>
            {grupo.componentes?.map((componente, componenteIndex) => (
              <View key={`${componente.titulo}-${componenteIndex}`}>
                <Text style={{ ...estilosGlobaisPDF.subtitulo, fontSize: 12 }}>{componente.titulo}</Text>
                <TabelaInsumos insumos={componente.insumos} />
              </View>
            ))}
            {grupo.insumos.length > 0 && <TabelaInsumos insumos={grupo.insumos} />}
          </View>
        ))}
        <RodapePadrao />
      </Page>
    </Document>
  );
}
