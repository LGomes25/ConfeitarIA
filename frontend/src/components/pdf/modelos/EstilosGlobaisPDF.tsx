import { StyleSheet } from '@react-pdf/renderer';

export const coresPDF = {
  titulo: '#8B3A62',
  subtitulo: '#6B2D4F',
  tabela: '#F4E8EE',
  texto: '#333333',
  secundario: '#777777',
  borda: '#E5D9E0',
  bordaExterna: '#B8869E',
};

export const estilosGlobaisPDF = StyleSheet.create({
  page: {
    paddingTop: 40,
    paddingBottom: 48,
    paddingHorizontal: 42,
    fontFamily: 'Helvetica',
    fontSize: 12,
    color: coresPDF.texto,
  },
  tituloDocumento: {
    fontSize: 16,
    fontWeight: 'bold',
    color: coresPDF.titulo,
  },
  tituloSecao: {
    marginTop: 10,
    marginBottom: 9,
    paddingBottom: 5,
    borderBottomWidth: 0.5,
    borderBottomColor: coresPDF.borda,
    fontSize: 14,
    fontWeight: 'bold',
    color: coresPDF.subtitulo,
  },
  subtitulo: {
    marginTop: 10,
    marginBottom: 7,
    fontSize: 12,
    fontWeight: 'bold',
    color: coresPDF.subtitulo,
  },
  texto: {
    fontSize: 12,
    lineHeight: 1.45,
  },
  linhaInfo: {
    marginBottom: 7,
  },
  label: {
    marginBottom: 2,
    fontSize: 9,
    color: coresPDF.secundario,
  },
  valor: {
    fontSize: 12,
    color: coresPDF.texto,
  },
});
