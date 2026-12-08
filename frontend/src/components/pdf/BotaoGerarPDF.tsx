import { useMemo, useState } from 'react';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';
import PrintRoundedIcon from '@mui/icons-material/PrintRounded';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { PDFDownloadLink, PDFViewer } from '@react-pdf/renderer';
import type { Componente } from '../../types/componente.types';
import type { ReceitaCompleta } from '../../types/receitaCompleta.types';
import type { Produto } from '../../types/produto.types';
import { fase4Service } from '../../services/fase4Service';
import { FichaComponente } from './modelos/FichaComponente';
import { FichaReceita } from './modelos/FichaReceita';
import { FichaProduto, type GrupoComposicaoPDF } from './modelos/FichaProduto';
import { formatarDataPDF, nomeArquivoSeguro } from './utils/formatos';

export type TipoFichaPDF = 'componente' | 'receita' | 'produto';

interface BotaoGerarPDFProps {
  tipo: TipoFichaPDF;
  dados: Componente | ReceitaCompleta | Produto;
  nomeArquivo: string;
  label?: string;
}

export function BotaoGerarPDF({
  tipo,
  dados,
  nomeArquivo,
  label = '📄 Imprimir Ficha',
}: BotaoGerarPDFProps) {
  const [aberto, setAberto] = useState(false);
  const [gruposProduto, setGruposProduto] = useState<GrupoComposicaoPDF[]>([]);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const abrir = async () => {
    setErro(null);
    if (tipo === 'produto') {
      setCarregando(true);
      try {
        const produto = dados as Produto;
        const grupos: GrupoComposicaoPDF[] = [];
        const receitas = new Map<number, ReceitaCompleta>();
        const componentes = new Map<number, Componente>();

        if (produto.receitaCompletaId) {
          const receita = await fase4Service.obterReceita('receita', produto.receitaCompletaId) as ReceitaCompleta;
          receitas.set(receita.id, receita);
          grupos.push(montarGrupoReceita(receita));
        }

        for (const link of produto.componentes ?? []) {
          if (link.receitaCompletaId && !receitas.has(link.receitaCompletaId)) {
            const receita = await fase4Service.obterReceita('receita', link.receitaCompletaId) as ReceitaCompleta;
            receitas.set(receita.id, receita);
            grupos.push(montarGrupoReceita(receita));
          }
          if (link.componenteId && !componentes.has(link.componenteId)) {
            const componente = await fase4Service.obterReceita('componente', link.componenteId) as Componente;
            componentes.set(componente.id, componente);
            grupos.push({
              titulo: `Componente - ${componente.nome}`,
              insumos: (componente.itens ?? [])
                .filter((item) => item.insumoId && item.insumoNome)
                .map((item) => ({
                  nome: item.insumoNome ?? 'Insumo',
                  quantidade: item.quantidade,
                  unidadeMedida: item.unidadeMedida,
                })),
            });
          }
        }

        const extrasComInsumo = (produto.itensExtras ?? [])
          .filter((extra) => extra.insumoId)
          .map((extra) => ({
            nome: extra.insumoNome ?? 'Insumo',
            quantidade: extra.quantidade ?? 1,
          }));
        if (extrasComInsumo.length > 0) {
          grupos.push({ titulo: 'Insumos adicionais', insumos: extrasComInsumo });
        }
        const itensLivres = (produto.itensExtras ?? [])
          .filter((extra) => !extra.insumoId)
          .map((extra) => ({
            nome: extra.descricaoItem ?? 'Item',
            quantidade: extra.quantidade ?? 1,
          }));
        if (itensLivres.length > 0) {
          grupos.push({ titulo: 'Itens de texto livre', insumos: itensLivres });
        }

        setGruposProduto(grupos);
      } catch (cause) {
        setErro(cause instanceof Error ? cause.message : 'Não foi possível montar a composição.');
      } finally {
        setCarregando(false);
      }
    }
    setAberto(true);
  };

  const documento = useMemo(() => {
    if (tipo === 'componente') return <FichaComponente dados={dados as Componente} />;
    if (tipo === 'receita') return <FichaReceita dados={dados as ReceitaCompleta} />;
    return <FichaProduto dados={dados as Produto} grupos={gruposProduto} />;
  }, [tipo, dados, gruposProduto]);

  const prefixoTipo = tipo === 'componente'
    ? 'Ficha-Componente'
    : tipo === 'receita'
      ? 'Ficha-Receita'
      : 'Ficha-Produto';
  const nomeFinal = `MiCakes_${prefixoTipo}_${nomeArquivoSeguro(nomeArquivo)}_${formatarDataPDF().replace(/\//g, '-')}.pdf`;

  return (
    <>
      <Button
        variant="outlined"
        startIcon={<PrintRoundedIcon />}
        onClick={() => void abrir()}
        disabled={carregando}
      >
        {carregando ? 'Preparando ficha...' : label}
      </Button>
      <Dialog open={aberto} onClose={() => setAberto(false)} fullWidth maxWidth="md">
        <DialogTitle>Pré-visualização da ficha</DialogTitle>
        <DialogContent sx={{ p: 1 }}>
          {erro && <Alert severity="error" sx={{ m: 1 }}>{erro}</Alert>}
          {!erro && (
            <PDFViewer width="100%" height="720px" showToolbar>
              {documento}
            </PDFViewer>
          )}
        </DialogContent>
        <DialogActions>
          <PDFDownloadLink document={documento} fileName={nomeFinal}>
            {({ loading }) => (
              <Button startIcon={<DownloadRoundedIcon />} disabled={loading || Boolean(erro)}>
                {loading ? 'Preparando download...' : 'Baixar PDF'}
              </Button>
            )}
          </PDFDownloadLink>
          <Button startIcon={<CloseRoundedIcon />} onClick={() => setAberto(false)}>
            Fechar
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

function montarGrupoReceita(receita: ReceitaCompleta): GrupoComposicaoPDF {
  return {
    titulo: `Receita - ${receita.nome}`,
    insumos: (receita.itens ?? [])
      .filter((item) => item.insumoId && item.insumoNome)
      .map((item) => ({
        nome: item.insumoNome ?? 'Insumo',
        quantidade: item.quantidade,
        unidadeMedida: item.unidadeMedida,
      })),
    componentes: (receita.itens ?? [])
      .filter((item) => item.componenteId)
      .map((item) => ({
        titulo: `Componente - ${item.componenteNome ?? 'Componente'}`,
        insumos: (item.itensComponente ?? [])
          .filter((sub) => sub.insumoId && sub.insumoNome)
          .map((sub) => ({
            nome: sub.insumoNome ?? 'Insumo',
            quantidade: sub.quantidade * item.quantidade,
            unidadeMedida: sub.unidadeMedida,
          })),
      })),
  };
}
