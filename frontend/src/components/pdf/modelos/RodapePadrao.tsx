import { Text, View } from '@react-pdf/renderer';
import { coresPDF } from './EstilosGlobaisPDF';

export function RodapePadrao() {
  return (
    <View
      fixed
      style={{
        position: 'absolute',
        left: 42,
        right: 42,
        bottom: 18,
        borderTopWidth: 1,
        borderTopColor: coresPDF.borda,
        paddingTop: 6,
        flexDirection: 'row',
        alignItems: 'center',
      }}
    >
      <View style={{ width: '72%' }}>
        <Text style={{ fontSize: 9, fontStyle: 'italic', color: coresPDF.secundario }}>
          Mi Cakes - Confeitaria Artesanal
        </Text>
        <Text style={{ fontSize: 9, color: coresPDF.secundario }}>
          (22) 99986-1465 | @micakesconfeitariaartesanal
        </Text>
      </View>
      <Text
        render={({ pageNumber, totalPages }) => `Página ${pageNumber} de ${totalPages}`}
        style={{ width: '28%', textAlign: 'right', fontSize: 9, color: coresPDF.secundario }}
      />
    </View>
  );
}
