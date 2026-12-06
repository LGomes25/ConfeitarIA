import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  Alert,
  Box,
  Button,
  IconButton,
  InputAdornment,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import RemoveRoundedIcon from '@mui/icons-material/RemoveRounded';
import type { Insumo } from '../../types/insumo';
import type { Compra, CompraFormData } from '../../types/compra';
import { formatCurrency, formatDate, todayAsInputValue } from '../../utils/format';

interface CompraFormProps {
  insumos: Insumo[];
  ultimaCompra?: Compra | null;
  initialInsumoId?: string;
  loading: boolean;
  saving: boolean;
  onInsumoChange: (insumoId: string) => void;
  onSubmit: (data: CompraFormData) => Promise<boolean>;
}

export function CompraForm({
  insumos,
  ultimaCompra,
  initialInsumoId = '',
  loading,
  saving,
  onInsumoChange,
  onSubmit,
}: CompraFormProps) {
  const [insumoId, setInsumoId] = useState('');
  const [dataCompra, setDataCompra] = useState(todayAsInputValue);
  const [quantidade, setQuantidade] = useState('');
  const [valorTotal, setValorTotal] = useState('');
  const [fornecedor, setFornecedor] = useState('');
  const initialSelectionApplied = useRef(false);
  const activeInsumos = insumos.filter((insumo) => insumo.ativo);

  useEffect(() => {
    if (initialSelectionApplied.current) return;

    if (
      !insumoId &&
      initialInsumoId &&
      insumos.some((insumo) => insumo.ativo && String(insumo.id) === initialInsumoId)
    ) {
      setInsumoId(initialInsumoId);
      onInsumoChange(initialInsumoId);
      initialSelectionApplied.current = true;
    }
  }, [initialInsumoId, insumoId, insumos, onInsumoChange]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const saved = await onSubmit({
      insumoId: Number(insumoId),
      dataCompra,
      quantidade: Number(quantidade),
      valorTotal: Number(valorTotal),
      fornecedor: fornecedor.trim(),
    });
    if (saved) {
      initialSelectionApplied.current = true;
      setInsumoId('');
      onInsumoChange('');
      setDataCompra(todayAsInputValue());
      setQuantidade('');
      setValorTotal('');
      setFornecedor('');
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit}>
      <Stack spacing={2.5}>
        {activeInsumos.length === 0 && !loading && (
          <Alert severity="info">
            Cadastre ou reative um insumo antes de registrar uma compra.
          </Alert>
        )}
        {insumoId && ultimaCompra !== undefined && (
          ultimaCompra ? (
            <Alert severity="success">
              <Typography variant="body2">
                📌 <strong>Última compra:</strong> {formatDate(ultimaCompra.dataCompra)} — Quantidade:{' '}
                {new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 4 }).format(ultimaCompra.quantidade)}{' '}
                {ultimaCompra.unidadeMedida} — <strong>{formatCurrency(ultimaCompra.valorTotal)}</strong>{' '}
                (valor total)
              </Typography>
            </Alert>
          ) : (
            <Alert
              severity="info"
              icon={false}
              sx={{ bgcolor: '#f5f5f5', color: 'text.secondary' }}
            >
              ℹ️ Nenhum registro de compra anterior para este insumo
            </Alert>
          )
        )}
        <TextField
          select
          label="Insumo"
          value={insumoId}
          onChange={(event) => {
            setInsumoId(event.target.value);
            onInsumoChange(event.target.value);
          }}
          required
          disabled={loading || activeInsumos.length === 0}
          fullWidth
        >
          <MenuItem value="">
            Insumo*
          </MenuItem>
          {activeInsumos.map((insumo) => (
            <MenuItem key={insumo.id} value={insumo.id}>
              {insumo.nome} ({insumo.unidadeMedida})
            </MenuItem>
          ))}
        </TextField>

        <TextField
          label="Data da compra"
          type="date"
          value={dataCompra}
          onChange={(event) => setDataCompra(event.target.value)}
          required
          InputLabelProps={{ shrink: true }}
          fullWidth
        />
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
          <TextField
            label="Quantidade"
            type="number"
            value={quantidade}
            onChange={(event) => setQuantidade(event.target.value)}
            inputProps={{ min: '0.0001', step: 'any' }}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    aria-label="Diminuir quantidade em uma unidade"
                    disabled={!quantidade || Number(quantidade) <= 1}
                    onClick={() => setQuantidade(String(Number(quantidade) - 1))}
                    edge="end"
                    size="small"
                  >
                    <RemoveRoundedIcon fontSize="small" />
                  </IconButton>
                  <IconButton
                    aria-label="Aumentar quantidade em uma unidade"
                    onClick={() => setQuantidade(String((Number(quantidade) || 0) + 1))}
                    edge="end"
                    size="small"
                  >
                    <AddRoundedIcon fontSize="small" />
                  </IconButton>
                </InputAdornment>
              ),
            }}
            helperText="Informe a quantidade adquirida nesta compra."
            required
            fullWidth
          />
          <TextField
            label="Valor Total (R$)"
            type="number"
            value={valorTotal}
            onChange={(event) => setValorTotal(event.target.value)}
            inputProps={{ min: '0', step: '0.01' }}
            helperText="Informe o valor gasto neste item."
            required
            fullWidth
          />
        </Box>
        <TextField
          label="Fornecedor (opcional)"
          value={fornecedor}
          onChange={(event) => setFornecedor(event.target.value)}
          inputProps={{ maxLength: 200 }}
          fullWidth
        />
        <Alert severity="info" icon={false} sx={{ bgcolor: '#fff8f1', color: 'text.secondary' }}>
          <Typography variant="body2">
            Não é necessário informar o valor unitário. Ele será calculado automaticamente com base
            na quantidade e no valor total.
          </Typography>
        </Alert>
        <Button
          type="submit"
          variant="contained"
          startIcon={<AddRoundedIcon />}
          disabled={
            saving ||
            loading ||
            activeInsumos.length === 0 ||
            !insumoId ||
            !dataCompra ||
            Number(quantidade) <= 0 ||
            Number(valorTotal) < 0
          }
          fullWidth
          sx={{ mt: 0.5 }}
        >
          {saving ? 'Registrando compra...' : 'Registrar compra'}
        </Button>
      </Stack>
    </Box>
  );
}
