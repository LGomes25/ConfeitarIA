import { Text, View } from '@react-pdf/renderer';
import { coresPDF } from './EstilosGlobaisPDF';
import { formatarQuantidade } from '../utils/formatos';

export interface LinhaInsumoPDF {
  nome: string;
  quantidade: number;
  unidadeMedida?: string | null;
}

export function TabelaInsumos({ insumos }: { insumos: LinhaInsumoPDF[] }) {
  if (!insumos.length) {
    return (
      <Text style={{ fontSize: 12, color: coresPDF.secundario }}>
        Nenhum insumo informado.
      </Text>
    );
  }

  return (
    <View
      style={{
        borderWidth: 1,
        borderColor: coresPDF.bordaExterna,
        marginBottom: 6,
      }}
    >
      <View
        fixed
        style={{
          flexDirection: 'row',
          backgroundColor: coresPDF.tabela,
          borderBottomWidth: 1.5,
          borderBottomColor: coresPDF.bordaExterna,
        }}
      >
        <Text style={{ width: '68%', paddingHorizontal: 8, paddingVertical: 7, fontSize: 12, fontWeight: 'bold' }}>
          Insumo
        </Text>
        <Text style={{ width: '32%', paddingHorizontal: 8, paddingVertical: 7, fontSize: 12, fontWeight: 'bold', textAlign: 'right' }}>
          Quantidade e Unidade
        </Text>
      </View>
      {insumos.map((item, index) => (
        <View
          key={`${item.nome}-${index}`}
          style={{
            flexDirection: 'row',
            borderBottomWidth: index === insumos.length - 1 ? 0 : 0.5,
            borderBottomColor: coresPDF.borda,
          }}
        >
          <Text style={{ width: '68%', paddingHorizontal: 8, paddingVertical: 7, fontSize: 12 }}>{item.nome}</Text>
          <Text style={{ width: '32%', paddingHorizontal: 8, paddingVertical: 7, fontSize: 12, textAlign: 'right' }}>
            {formatarQuantidade(item.quantidade, item.unidadeMedida)}
          </Text>
        </View>
      ))}
    </View>
  );
}
