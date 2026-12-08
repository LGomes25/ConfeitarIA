import { Document, Page, Text, View } from '@react-pdf/renderer';
import type { Componente } from '../../../types/componente.types';
import { CabecalhoPadrao } from './CabecalhoPadrao';
import { RodapePadrao } from './RodapePadrao';
import { TabelaInsumos } from './TabelaInsumos';
import { estilosGlobaisPDF } from './EstilosGlobaisPDF';

export function FichaComponente({ dados }: { dados: Componente }) {
  const insumos = (dados.itens ?? [])
    .filter((item) => item.insumoId && item.insumoNome)
    .map((item) => ({
      nome: item.insumoNome ?? 'Insumo',
      quantidade: item.quantidade,
      unidadeMedida: item.unidadeMedida,
    }));

  return (
    <Document title={`Ficha de Componente - ${dados.nome}`} subject="Ficha técnica sem valores monetários">
      <Page size="A4" style={estilosGlobaisPDF.page}>
        <CabecalhoPadrao titulo="Ficha de Componente" />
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
          <Text style={estilosGlobaisPDF.label}>Tempo de preparo</Text>
          <Text style={estilosGlobaisPDF.valor}>
            {dados.tempoPreparoMinutos ? `${dados.tempoPreparoMinutos} min` : 'Não informado'}
          </Text>
        </View>
        <View style={estilosGlobaisPDF.linhaInfo}>
          <Text style={estilosGlobaisPDF.label}>Status</Text>
          <Text style={estilosGlobaisPDF.valor}>{dados.ativo ? 'Ativo' : 'Inativo'}</Text>
        </View>

        <Text style={estilosGlobaisPDF.tituloSecao}>Insumos Utilizados</Text>
        <TabelaInsumos insumos={insumos} />

        <Text style={estilosGlobaisPDF.tituloSecao}>Descrição e Modo de Preparo</Text>
        <Text style={estilosGlobaisPDF.texto}>
          {dados.descricao || 'Nenhuma descrição ou modo de preparo informado'}
        </Text>
        <RodapePadrao />
      </Page>
    </Document>
  );
}
