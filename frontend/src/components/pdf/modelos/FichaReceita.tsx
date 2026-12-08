import { Document, Page, Text, View } from '@react-pdf/renderer';
import type { ReceitaCompleta } from '../../../types/receitaCompleta.types';
import { CabecalhoPadrao } from './CabecalhoPadrao';
import { RodapePadrao } from './RodapePadrao';
import { TabelaInsumos } from './TabelaInsumos';
import { estilosGlobaisPDF } from './EstilosGlobaisPDF';

export function FichaReceita({ dados }: { dados: ReceitaCompleta }) {
  const componentes = (dados.itens ?? []).filter((item) => item.componenteId);
  const insumosDiretos = (dados.itens ?? [])
    .filter((item) => item.insumoId && item.insumoNome)
    .map((item) => ({
      nome: item.insumoNome ?? 'Insumo',
      quantidade: item.quantidade,
      unidadeMedida: item.unidadeMedida,
    }));

  return (
    <Document title={`Ficha de Receita - ${dados.nome}`} subject="Ficha técnica sem valores monetários">
      <Page size="A4" style={estilosGlobaisPDF.page}>
        <CabecalhoPadrao titulo="Ficha de Receita" />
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
            {dados.nome}
          </Text>
        </View>
        <View style={estilosGlobaisPDF.linhaInfo}>
          <Text style={estilosGlobaisPDF.label}>Rendimento</Text>
          <Text style={estilosGlobaisPDF.valor}>{dados.rendimento || 'Não informado'}</Text>
        </View>
        <View style={estilosGlobaisPDF.linhaInfo}>
          <Text style={estilosGlobaisPDF.label}>Tempo de preparo</Text>
          <Text style={estilosGlobaisPDF.valor}>
            {dados.tempoPreparoMinutos ? `${dados.tempoPreparoMinutos} min` : 'Não informado'}
          </Text>
        </View>

        <Text style={estilosGlobaisPDF.tituloSecao}>Composição da Receita</Text>
        {componentes.map((item) => (
          <View key={item.id} wrap={false}>
            <Text style={estilosGlobaisPDF.subtitulo}>{item.componenteNome ?? 'Componente'}</Text>
            <TabelaInsumos
              insumos={(item.itensComponente ?? [])
                .filter((sub) => sub.insumoId && sub.insumoNome)
                .map((sub) => ({
                  nome: sub.insumoNome ?? 'Insumo',
                  quantidade: sub.quantidade * item.quantidade,
                  unidadeMedida: sub.unidadeMedida,
                }))}
            />
          </View>
        ))}
        {insumosDiretos.length > 0 && (
          <View wrap={false}>
            <Text style={estilosGlobaisPDF.subtitulo}>Insumos diretos</Text>
            <TabelaInsumos insumos={insumosDiretos} />
          </View>
        )}

        <Text style={estilosGlobaisPDF.tituloSecao}>Descrição e Modo de Preparo</Text>
        <Text style={estilosGlobaisPDF.texto}>
          {dados.descricao || 'Nenhuma descrição ou modo de preparo informado'}
        </Text>
        <RodapePadrao />
      </Page>
    </Document>
  );
}
