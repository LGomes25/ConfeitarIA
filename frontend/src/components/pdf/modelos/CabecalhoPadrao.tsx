import { Image, Text, View } from '@react-pdf/renderer';
import { coresPDF } from './EstilosGlobaisPDF';
import { formatarDataPDF } from '../utils/formatos';

export function CabecalhoPadrao({ titulo }: { titulo: string }) {
  const logo = `${window.location.origin}/images/logo/mi-cakes-logo.png`;

  return (
    <View
      fixed
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: coresPDF.borda,
        paddingBottom: 8,
        marginBottom: 6,
      }}
    >
      <View style={{ width: '28%' }}>
        <Image src={logo} style={{ width: 72, height: 72, objectFit: 'contain' }} />
      </View>
      <View style={{ width: '44%', alignItems: 'center' }}>
        <Text style={{ fontSize: 16, fontWeight: 'bold', color: coresPDF.titulo }}>
          {titulo}
        </Text>
      </View>
      <View style={{ width: '28%', alignItems: 'flex-end' }}>
        <Text style={{ fontSize: 9, color: coresPDF.secundario }}>
          Emitido em {formatarDataPDF()}
        </Text>
      </View>
    </View>
  );
}
