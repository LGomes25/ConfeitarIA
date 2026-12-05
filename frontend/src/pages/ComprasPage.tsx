import { useCallback, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Alert, Box, Button, Paper, Stack, Typography } from '@mui/material';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import { PageHeader } from '../components/common/PageHeader';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { CompraForm } from '../components/forms/CompraForm';
import { ComprasTable } from '../components/data/ComprasTable';
import { EmptyState, ErrorState, LoadingState } from '../components/feedback/AsyncStates';
import { insumosService } from '../services/insumosService';
import { comprasService } from '../services/comprasService';
import { getApiErrorMessage } from '../services/api';
import { useAsyncData } from '../hooks/useAsyncData';
import type { Compra, CompraFormData } from '../types/compra';
import { formatDate } from '../utils/format';

interface HistoricoCompras {
  insumoId: string;
  version: number;
  compras: Compra[];
}

export function ComprasPage() {
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ severity: 'success' | 'error'; text: string } | null>(null);
  const [searchParams] = useSearchParams();
  const initialInsumoId = searchParams.get('insumoId') ?? '';
  const [selectedInsumoId, setSelectedInsumoId] = useState('');
  const [historyVersion, setHistoryVersion] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState<Compra | null>(null);
  const [deleting, setDeleting] = useState(false);
  const loadInsumos = useCallback(() => insumosService.listar('ativos'), []);
  const { data: insumos, loading, error } = useAsyncData(loadInsumos);
  const loadHistory = useCallback(async (): Promise<HistoricoCompras> => {
    const compras = selectedInsumoId
      ? await insumosService.listarCompras(Number(selectedInsumoId))
      : [];
    return { insumoId: selectedInsumoId, version: historyVersion, compras };
  }, [historyVersion, selectedInsumoId]);
  const {
    data: historico,
    loading: historyLoading,
    error: historyError,
    reload: reloadHistory,
  } = useAsyncData(loadHistory);
  const historyMatchesSelection = historico?.insumoId === selectedInsumoId
    && historico.version === historyVersion;
  const comprasSelecionadas = historyMatchesSelection && !historyLoading && !historyError
    ? historico.compras
    : null;

  const registerPurchase = async (data: CompraFormData): Promise<boolean> => {
    setSaving(true);
    setMessage(null);
    try {
      await comprasService.registrar(data);
      setMessage({
        severity: 'success',
        text: 'Compra registrada com sucesso.',
      });
      setHistoryVersion((version) => version + 1);
      return true;
    } catch (cause: unknown) {
      setMessage({ severity: 'error', text: getApiErrorMessage(cause) });
      return false;
    } finally {
      setSaving(false);
    }
  };

  const deletePurchase = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setMessage(null);
    try {
      await comprasService.excluir(deleteTarget.id);
      setMessage({
        severity: 'success',
        text: 'Compra excluída. O histórico e o custo atual foram atualizados.',
      });
      setDeleteTarget(null);
      setHistoryVersion((version) => version + 1);
    } catch (cause: unknown) {
      setMessage({ severity: 'error', text: getApiErrorMessage(cause) });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Registrar compra"
        description="Registre a entrada de ingredientes e mantenha seu histórico sempre atualizado."
      />
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1fr) minmax(240px, 280px)' },
          gap: 2.5,
          alignItems: 'start',
        }}
      >
        <Paper elevation={1} sx={{ p: { xs: 2, sm: 3 } }}>
          <Stack spacing={2.5}>
            <Box>
              <Typography variant="h3">Dados da compra</Typography>
              <Typography color="text.secondary" fontSize={14} sx={{ mt: 0.6 }}>
                Preencha os dados da nota ou do comprovante.
              </Typography>
            </Box>
            {message && <Alert severity={message.severity}>{message.text}</Alert>}
            {loading && <LoadingState label="Carregando insumos disponíveis..." />}
            {error && <ErrorState message={error} />}
            {!error && (
              <CompraForm
                insumos={insumos ?? []}
                initialInsumoId={initialInsumoId}
                ultimaCompra={comprasSelecionadas ? comprasSelecionadas[0] ?? null : undefined}
                loading={loading}
                saving={saving}
                onInsumoChange={setSelectedInsumoId}
                onSubmit={registerPurchase}
              />
            )}
          </Stack>
        </Paper>

        <Paper
          elevation={1}
          sx={{
            p: 2,
            bgcolor: '#fff8f4',
            border: '1px solid #f4e7df',
          }}
        >
          <Box
            sx={{
              width: 44,
              height: 40,
              display: 'grid',
              placeItems: 'center',
              color: 'primary.dark',
              bgcolor: '#fbe5ed',
              borderRadius: 3,
              mb: 1.5,
            }}
          >
            <ReceiptLongOutlinedIcon />
          </Box>
          <Typography variant="h3">Cada compra conta</Typography>
          <Typography color="text.secondary" fontSize={13} sx={{ mt: 1, lineHeight: 1.6 }}>
            O valor unitário é calculado automaticamente pela API a partir do valor total dividido
            pela quantidade. Assim, o histórico de preços fica consistente e confiável.
          </Typography>
          <Typography color="text.secondary" fontSize={13} sx={{ mt: 1.5, lineHeight: 1.6 }}>
            Para consultar ou excluir registros, abra os detalhes do insumo correspondente.
          </Typography>
        </Paper>

        <Paper elevation={1} sx={{ p: { xs: 1.5, sm: 2.5 } }}>
          <Typography variant="h3" sx={{ mb: 2 }}>Histórico de compras</Typography>
          {!selectedInsumoId ? (
            <EmptyState>Selecione um insumo para visualizar seu histórico de compras</EmptyState>
          ) : historyError ? (
            <Alert
              severity="error"
              action={<Button color="inherit" onClick={reloadHistory}>Tentar novamente</Button>}
            >
              {historyError}
            </Alert>
          ) : !historyMatchesSelection || historyLoading ? (
            <LoadingState label="Carregando histórico de compras..." />
          ) : comprasSelecionadas?.length ? (
            <ComprasTable compras={comprasSelecionadas} onDelete={setDeleteTarget} />
          ) : (
            <EmptyState>Este insumo ainda não possui registros de compra</EmptyState>
          )}
        </Paper>
      </Box>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Excluir compra?"
        message={`O registro de ${formatDate(deleteTarget?.dataCompra)} será removido. O insumo e os demais registros serão mantidos.`}
        confirmLabel="Excluir compra"
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={deletePurchase}
      />
    </>
  );
}
