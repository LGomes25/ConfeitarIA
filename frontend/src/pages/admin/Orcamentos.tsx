import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Alert, Autocomplete, Box, Button, Card, CardActionArea, CardContent, Checkbox, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Divider, Fade, FormControl, FormControlLabel, FormLabel, Grid, InputAdornment, InputLabel, MenuItem, OutlinedInput, Paper, Radio, RadioGroup, Select, Stack, Tab, Tabs, Table, TableBody, TableCell, TableHead, TableRow, TextField, Tooltip, Typography, IconButton } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded';
import KeyboardArrowUpRoundedIcon from '@mui/icons-material/KeyboardArrowUpRounded';
import PrintRoundedIcon from '@mui/icons-material/PrintRounded';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import CreditCardOutlinedIcon from '@mui/icons-material/CreditCardOutlined';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { PageHeader } from '../../components/common/PageHeader';
import { ErrorState, LoadingState, EmptyState } from '../../components/feedback/AsyncStates';
import { getApiErrorMessage } from '../../services/api';
import { orcamentosService } from '../../services/orcamentosService';
import type { PedidoDashboard } from '../../services/orcamentosService';
import { fase4Service } from '../../services/fase4Service';
import { insumosService } from '../../services/insumosService';
import type {
  ClienteOrcamento,
  ClienteOrcamentoRequest,
  Orcamento,
  OrcamentoRequest,
  ItemOrcamentoRequest,
} from '../../types/orcamento.types';
import type { Produto } from '../../types/produto.types';
import type { Insumo } from '../../types/insumo';
import { useAsyncData } from '../../hooks/useAsyncData';
import { formatCurrency, formatDate } from '../../utils/format';

const money = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
const statusColor = (status: string): 'default' | 'info' | 'success' | 'warning' | 'error' =>
  status === 'Aprovado' ? 'success' : status === 'Enviado' ? 'info' : status === 'Recusado' ? 'error' : status === 'Vencido' ? 'warning' : 'default';

const STATUS_ORCAMENTO = ['Rascunho', 'Enviado', 'Aprovado', 'Recusado', 'Vencido'] as const;
const TODOS_STATUS = '__todos__';
type StatusOrcamento = typeof STATUS_ORCAMENTO[number];
const ID_OPCAO_NOVO_CLIENTE = '__novo_cliente__';
const TELEFONE_PADRAO = '(22) 9999-9999';
const OPCAO_NOVO_CLIENTE: ClienteOrcamento = {
  id: ID_OPCAO_NOVO_CLIENTE,
  clienteOrcamentoId: null,
  nome: 'Cadastrar novo cliente',
  apelido: null,
  email: null,
  telefone: null,
  endereco: null,
  ativo: true,
  dataCriacao: '',
};

const formatarTelefone = (value: string) => {
  const digits = value.replace(/\D/g, '').slice(0, 13);
  if (!digits) return '';
  if (digits.length > 11) {
    if (digits.startsWith('55') && [12, 13].includes(digits.length)) {
      const ddd = digits.slice(2, 4);
      const subscriber = digits.slice(4);
      return digits.length === 12
        ? `+55 (${ddd}) ${subscriber.slice(0, 4)}-${subscriber.slice(4)}`
        : `+55 (${ddd}) ${subscriber.slice(0, 5)}-${subscriber.slice(5)}`;
    }
    return `+${digits}`;
  }
  if (digits.length <= 2) return `(${digits}`;
  const ddd = digits.slice(0, 2);
  const subscriber = digits.slice(2);
  if (subscriber.length <= 4) return `(${ddd}) ${subscriber}`;
  if (digits.length <= 10) return `(${ddd}) ${subscriber.slice(0, 4)}-${subscriber.slice(4)}`;
  return `(${ddd}) ${subscriber.slice(0, 5)}-${subscriber.slice(5)}`;
};

const telefoneExibido = (telefone?: string | null) =>
  telefone?.trim() ? formatarTelefone(telefone) : TELEFONE_PADRAO;

const telefoneValido = (value: string) => {
  const digits = value.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 13;
};

const nomeClienteAdministrativo = (nome: string, apelido?: string | null) =>
  apelido?.trim() ? `${nome} (${apelido.trim()})` : nome;

const clienteEstaCompleto = (
  cliente: ClienteOrcamento | null | undefined,
): cliente is ClienteOrcamento =>
  Boolean(
    cliente &&
    typeof cliente.id === 'string' &&
    cliente.id.trim() &&
    cliente.id !== ID_OPCAO_NOVO_CLIENTE &&
    (cliente.clienteOrcamentoId === null ||
      (Number.isInteger(cliente.clienteOrcamentoId) && cliente.clienteOrcamentoId > 0)) &&
    typeof cliente.nome === 'string' &&
    cliente.nome.trim() &&
    (typeof cliente.apelido === 'string' || cliente.apelido === null) &&
    (typeof cliente.email === 'string' || cliente.email === null) &&
    (typeof cliente.telefone === 'string' || cliente.telefone === null) &&
    (typeof cliente.endereco === 'string' || cliente.endereco === null || cliente.endereco === undefined) &&
    typeof cliente.ativo === 'boolean' &&
    typeof cliente.dataCriacao === 'string',
  );

function OrcamentoStatusChip({ status }: { status: string }) {
  const style: Record<string, { backgroundColor: string; color: string }> = {
    Rascunho: { backgroundColor: '#f1efed', color: '#82736d' },
    Enviado: { backgroundColor: '#e8f1ff', color: '#2179fd' },
    Aprovado: { backgroundColor: '#e6f5ee', color: '#4f806a' },
    Recusado: { backgroundColor: '#ffebee', color: '#d32f2f' },
    Vencido: { backgroundColor: '#fff4e5', color: '#e69500' },
  };
  return (
    <Chip
      size="small"
      label={status}
      sx={{ fontWeight: 600, ...(style[status] ?? { backgroundColor: '#f1efed', color: '#82736d' }) }}
    />
  );
}

const startOfWeek = (date: Date) => {
  const result = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  result.setDate(result.getDate() - ((result.getDay() + 6) % 7));
  return result;
};

const addDays = (date: Date, amount: number) => {
  const result = new Date(date);
  result.setDate(result.getDate() + amount);
  return result;
};

const dateKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

const entregaEstaNoPassado = (data: string, hora: string, agora = new Date()) => {
  if (!data) return false;
  const hoje = dateKey(agora);
  if (data < hoje) return true;
  if (data > hoje || !hora) return false;
  const horaAtual = `${String(agora.getHours()).padStart(2, '0')}:${String(agora.getMinutes()).padStart(2, '0')}`;
  return hora < horaAtual;
};

const formatWeekRange = (start: Date, end: Date) => {
  const sameMonth = start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear();
  if (sameMonth) {
    const monthAndYear = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(end);
    return `${start.getDate()} a ${end.getDate()} de ${monthAndYear}`;
  }
  const formatter = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
  return `${formatter.format(start)} a ${formatter.format(end)}`;
};

const formatWeekRangeCompact = (start: Date, end: Date) => {
  const sameMonth = start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear();
  const formatter = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short' });
  return sameMonth
    ? `${start.getDate()}–${formatter.format(end)} ${end.getFullYear()}`
    : `${formatter.format(start)}–${formatter.format(end)} ${end.getFullYear()}`;
};

const espacamentoCamposOrcamento = 1.5;
const paddingSecaoOrcamento = { xs:1.5, sm:3 };
const pedidoGridColumns = 'minmax(260px, 1.7fr) minmax(130px, 0.8fr) minmax(155px, 0.9fr) minmax(150px, 0.9fr) 48px';

type ItemOrcamentoDraft = Omit<ItemOrcamentoRequest, 'valorUnitario'> & {
  valorUnitario: number | '';
};

type OrcamentoFormSnapshot = {
  clienteId: string | null;
  enderecoCliente: string;
  observacoes: string;
  tipoEntrega: string;
  valorEntrega: number | '';
  dataEntrega: string;
  horaEntrega: string;
  validade: string;
  tipoDesconto: 'Valor' | 'Percentual';
  valorDesconto: number | '';
  tipoPagamentoCartao: string;
  valorCartao: number | '';
  numeroParcelas: string;
  itens: ItemOrcamentoDraft[];
};

const criarSnapshotOrcamento = (snapshot: OrcamentoFormSnapshot) => JSON.stringify(snapshot);

const arredondarCentavos = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;
const formatarValorMonetario = (value: number) =>
  new Intl.NumberFormat('pt-BR', { minimumFractionDigits:2, maximumFractionDigits:2 })
    .format(arredondarCentavos(value));
const calcularSubtotalItem = (item: Pick<ItemOrcamentoDraft, 'quantidade' | 'valorUnitario'>) =>
  arredondarCentavos(item.quantidade * arredondarCentavos(Number(item.valorUnitario) || 0));

function QuantidadeInteiraPedido({
  value,
  onChange,
  ariaLabel,
}: {
  value: number;
  onChange: (value: number) => void;
  ariaLabel: string;
}) {
  const [text, setText] = useState(String(value));

  useEffect(() => {
    setText(String(value));
  }, [value]);

  const handleChange = (raw: string) => {
    if (raw === '') {
      setText('');
      return;
    }
    if (!/^\d+$/.test(raw)) return;
    const nextValue = Number(raw);
    if (!Number.isSafeInteger(nextValue) || nextValue < 1) return;
    setText(raw);
    onChange(nextValue);
  };

  const step = (amount: number) => {
    const current = Number(text);
    const base = Number.isSafeInteger(current) && current >= 1 ? current : Math.max(1, Math.round(value));
    const nextValue = Math.max(1, base + amount);
    setText(String(nextValue));
    onChange(nextValue);
  };

  return (
    <TextField
      fullWidth
      size="small"
      type="number"
      value={text}
      onChange={event => handleChange(event.target.value)}
      onBlur={() => {
        if (text === '' || !Number.isSafeInteger(Number(text)) || Number(text) < 1) {
          setText(String(value));
        }
      }}
      inputProps={{ min:1, step:1, inputMode:'numeric', 'aria-label':ariaLabel }}
      InputProps={{
        endAdornment: (
          <InputAdornment position="end" sx={{ ml:0.25 }}>
            <Box
              className="pedido-quantidade-stepper"
              sx={{
                display:'flex',
                flexDirection:'column',
                height:32,
                justifyContent:'center',
                opacity:0,
                pointerEvents:'none',
                transition:'opacity 120ms ease',
              }}
            >
              <IconButton
                size="small"
                aria-label={`Aumentar ${ariaLabel}`}
                onClick={() => step(1)}
                onMouseDown={event => event.preventDefault()}
                sx={{ p:0, height:15, width:22 }}
              >
                <KeyboardArrowUpRoundedIcon sx={{ fontSize:16 }} />
              </IconButton>
              <IconButton
                size="small"
                aria-label={`Diminuir ${ariaLabel}`}
                onClick={() => step(-1)}
                disabled={Number.isSafeInteger(value) && value <= 1}
                onMouseDown={event => event.preventDefault()}
                sx={{ p:0, height:15, width:22 }}
              >
                <KeyboardArrowDownRoundedIcon sx={{ fontSize:16 }} />
              </IconButton>
            </Box>
          </InputAdornment>
        ),
      }}
      sx={{
        '& .pedido-quantidade-stepper': { pointerEvents:'none' },
        '&:hover .pedido-quantidade-stepper, &:focus-within .pedido-quantidade-stepper': {
          opacity:1,
          pointerEvents:'auto',
        },
        '& .MuiOutlinedInput-input': { textAlign:'center' },
        '& input::-webkit-outer-spin-button, & input::-webkit-inner-spin-button': {
          WebkitAppearance:'none',
          margin:0,
        },
        '& input[type=number]': { MozAppearance:'textfield' },
      }}
    />
  );
}

function ValorUnitarioPedido({
  value,
  onChange,
  ariaLabel,
  label,
  size = 'small',
  prefix = 'R$',
  suffix,
}: {
  value: number | '';
  onChange: (value: number | '') => void;
  ariaLabel: string;
  label?: string;
  size?: 'small' | 'medium';
  prefix?: string | null;
  suffix?: string;
}) {
  const [emEdicao, setEmEdicao] = useState(false);
  const valorFormatado = value === '' ? '' : formatarValorMonetario(value);
  const [texto, setTexto] = useState(valorFormatado);

  useEffect(() => {
    if (!emEdicao) setTexto(valorFormatado);
  }, [emEdicao, valorFormatado]);

  const handleChange = (raw: string) => {
    if (!/^\d*(?:[.,]\d{0,2})?$/.test(raw)) return;
    setTexto(raw);
    if (raw === '' || raw === ',' || raw === '.') {
      onChange('');
      return;
    }
    const parsed = Number(raw.replace(',', '.'));
    if (Number.isFinite(parsed)) onChange(arredondarCentavos(parsed));
  };

  const handleBlur = () => {
    setEmEdicao(false);
    if (texto === '' || texto === ',' || texto === '.') {
      setTexto('');
      onChange('');
      return;
    }
    const parsed = Number(texto.replace(',', '.'));
    if (!Number.isFinite(parsed)) return;
    const rounded = arredondarCentavos(parsed);
    setTexto(formatarValorMonetario(rounded));
    onChange(rounded);
  };

  return (
    <TextField
      fullWidth
      size={size}
      type="text"
      label={label}
      value={texto}
      onFocus={() => {
        setEmEdicao(true);
        setTexto(valorFormatado);
      }}
      onChange={event => handleChange(event.target.value)}
      onBlur={handleBlur}
      inputProps={{ inputMode:'decimal', 'aria-label':ariaLabel }}
      InputProps={{
        startAdornment:prefix ? <InputAdornment position="start">{prefix}</InputAdornment> : undefined,
        endAdornment:suffix ? <InputAdornment position="end">{suffix}</InputAdornment> : undefined,
      }}
      sx={{ '& .MuiOutlinedInput-input': { textAlign:'right' } }}
    />
  );
}

const quantidadePedidos = (total: number) => `${total} ${total === 1 ? 'pedido' : 'pedidos'}`;

const statusPedidoColor = (pedido: PedidoDashboard): 'default' | 'info' | 'success' | 'warning' | 'error' => {
  if (pedido.atrasado) return 'error';
  if (pedido.statusProducao === 'Entregue / Retirado' || pedido.statusProducao === 'Produzido') return 'success';
  if (pedido.statusProducao === 'Em produção') return 'warning';
  return 'info';
};

export function OrcamentosListaPage() {
  const navigate = useNavigate();
  const [statusSelecionados, setStatusSelecionados] = useState<StatusOrcamento[]>([]);
  const [termoCliente, setTermoCliente] = useState('');
  const [dataEntregaDe, setDataEntregaDe] = useState('');
  const [dataEntregaAte, setDataEntregaAte] = useState('');
  const carregarOrcamentos = useCallback(() => orcamentosService.listar(), []);
  const { data: orcamentos, loading, error } = useAsyncData(carregarOrcamentos);

  const orcamentosFiltrados = useMemo(() => {
    const termo = termoCliente.trim().toLocaleLowerCase('pt-BR');
    const filtrarStatus = statusSelecionados.length > 0 && statusSelecionados.length < STATUS_ORCAMENTO.length;
    return [...(orcamentos ?? [])]
      .filter((orcamento) => {
        if (filtrarStatus && !statusSelecionados.some((status) => status === orcamento.status)) return false;
        const nomeCliente = `${orcamento.cliente.nome} ${orcamento.cliente.apelido ?? ''}`
          .toLocaleLowerCase('pt-BR');
        if (termo && !nomeCliente.includes(termo)) return false;
        const entrega = orcamento.dataEntrega?.slice(0, 10);
        if (dataEntregaDe && (!entrega || entrega < dataEntregaDe)) return false;
        if (dataEntregaAte && (!entrega || entrega > dataEntregaAte)) return false;
        return true;
      })
      .sort((a, b) => new Date(b.dataCriacao).getTime() - new Date(a.dataCriacao).getTime());
  }, [orcamentos, statusSelecionados, termoCliente, dataEntregaDe, dataEntregaAte]);

  const todosStatusSelecionados =
    statusSelecionados.length === 0 || statusSelecionados.length === STATUS_ORCAMENTO.length;
  const filtrosAtivos =
    !todosStatusSelecionados || Boolean(termoCliente.trim()) || Boolean(dataEntregaDe) || Boolean(dataEntregaAte);
  const atualizarStatus = (value: string[]) => {
    if (value.includes(TODOS_STATUS)) {
      setStatusSelecionados((current) =>
        current.length === STATUS_ORCAMENTO.length ? [] : [...STATUS_ORCAMENTO],
      );
      return;
    }
    setStatusSelecionados(
      value.filter((status): status is StatusOrcamento =>
        STATUS_ORCAMENTO.some((option) => option === status),
      ),
    );
  };
  const abrirOrcamento = (id: number) => navigate(`/orcamentos/${id}`);

  return <>
    <PageHeader
      title="Orçamentos"
      description="Crie, envie e acompanhe propostas comerciais"
      action={
        <Button component={Link} to="/orcamentos/novo" variant="contained" startIcon={<AddRoundedIcon />}>
          Novo orçamento
        </Button>
      }
    />
    <Paper elevation={1} sx={{ p: { xs: 1.5, sm: 2.5 } }}>
      <Stack spacing={2}>
        <Stack direction={{ xs: 'column', lg: 'row' }} spacing={1.5} alignItems={{ lg: 'center' }}>
          <FormControl size="small" sx={{ width: { xs: '100%', lg: 220 }, flexShrink: 0 }}>
            <InputLabel id="orcamentos-status-label">Status</InputLabel>
            <Select
              labelId="orcamentos-status-label"
              multiple
              value={statusSelecionados}
              onChange={(event) => {
                const value = typeof event.target.value === 'string'
                  ? event.target.value.split(',')
                  : event.target.value;
                atualizarStatus(value);
              }}
              input={<OutlinedInput label="Status" />}
              renderValue={(selected) =>
                selected.length === 0 || selected.length === STATUS_ORCAMENTO.length
                  ? 'Todos'
                  : `${selected.length} selecionados`
              }
              MenuProps={{ PaperProps: { sx: { maxHeight: 360 } } }}
            >
              <MenuItem value={TODOS_STATUS}>
                <Checkbox
                  checked={todosStatusSelecionados}
                  indeterminate={!todosStatusSelecionados && statusSelecionados.length > 0}
                />
                <Typography>Todos</Typography>
              </MenuItem>
              {STATUS_ORCAMENTO.map((status) => (
                <MenuItem key={status} value={status}>
                  <Checkbox checked={statusSelecionados.includes(status)} />
                  <Typography>{status}</Typography>
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <TextField
            size="small"
            label="Nome do cliente"
            placeholder="Buscar por nome do cliente..."
            value={termoCliente}
            onChange={(event) => setTermoCliente(event.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRoundedIcon fontSize="small" />
                </InputAdornment>
              ),
            }}
            sx={{ flex: 1, minWidth: { lg: 220 } }}
          />
          <Stack direction="row" spacing={1.5} sx={{ width: { xs: '100%', lg: 340 }, flexShrink: 0 }}>
            <TextField
              size="small"
              type="date"
              label="De"
              value={dataEntregaDe}
              onChange={(event) => setDataEntregaDe(event.target.value)}
              InputLabelProps={{ shrink: true }}
              fullWidth
            />
            <TextField
              size="small"
              type="date"
              label="Até"
              value={dataEntregaAte}
              onChange={(event) => setDataEntregaAte(event.target.value)}
              InputLabelProps={{ shrink: true }}
              fullWidth
            />
          </Stack>
        </Stack>

        {!loading && !error && (
          <Typography variant="body2" color="text.secondary" fontWeight={600}>
            {orcamentosFiltrados.length} {orcamentosFiltrados.length === 1 ? 'orçamento encontrado' : 'orçamentos encontrados'}
          </Typography>
        )}

        {loading && <LoadingState label="Carregando orçamentos..." />}
        {!loading && error && <ErrorState message={error} />}
        {!loading && !error && orcamentosFiltrados.length === 0 && (
          filtrosAtivos ? (
            <EmptyState>Nenhum orçamento encontrado para os filtros informados.</EmptyState>
          ) : (
            <Paper variant="outlined" sx={{ borderColor: 'divider' }}>
              <Box sx={{ px: 2, py: 5, textAlign: 'center' }}>
                <Typography fontWeight={700} sx={{ mb: 0.75 }}>Nenhum orçamento ainda 📝</Typography>
                <Typography color="text.secondary">
                  Clique em &quot;Novo orçamento&quot; para criar sua primeira proposta comercial!
                </Typography>
              </Box>
            </Paper>
          )
        )}
        {!loading && !error && orcamentosFiltrados.length > 0 && (
          <Paper variant="outlined" sx={{ overflow: 'hidden', borderColor: 'divider' }}>
            <Box
              role="region"
              aria-label="Tabela de orçamentos"
              tabIndex={0}
              sx={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}
            >
              <Table sx={{ minWidth: 1050 }}>
                <TableHead>
                  <TableRow>
                    <TableCell>Orçamento</TableCell>
                    <TableCell>Data</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Cliente</TableCell>
                    <TableCell align="right">Valor Total</TableCell>
                    <TableCell>Entrega</TableCell>
                    <TableCell align="center">Ações</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {orcamentosFiltrados.map((orcamento) => (
                    <TableRow
                      key={orcamento.id}
                      hover
                      tabIndex={0}
                      aria-label={`Abrir orçamento ${orcamento.id}`}
                      onClick={() => abrirOrcamento(orcamento.id)}
                      onKeyDown={(event) => {
                        if (event.target !== event.currentTarget) return;
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          abrirOrcamento(orcamento.id);
                        }
                      }}
                      sx={{ cursor: 'pointer' }}
                    >
                      <TableCell>#{orcamento.id}</TableCell>
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>{formatDate(orcamento.dataCriacao)}</TableCell>
                      <TableCell><OrcamentoStatusChip status={orcamento.status} /></TableCell>
                      <TableCell>
                        {nomeClienteAdministrativo(orcamento.cliente.nome, orcamento.cliente.apelido)}
                      </TableCell>
                      <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>{formatCurrency(orcamento.total)}</TableCell>
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>{formatDate(orcamento.dataEntrega)}</TableCell>
                      <TableCell align="center">
                        <Stack direction="row" spacing={0.5} justifyContent="center" alignItems="center">
                          <Tooltip title="Visualizar">
                            <IconButton
                              component={Link}
                              to={`/orcamentos/${orcamento.id}`}
                              aria-label={`Visualizar orçamento ${orcamento.id}`}
                              size="medium"
                              sx={{ color: '#2179fd' }}
                              onClick={(event) => event.stopPropagation()}
                            >
                              <VisibilityOutlinedIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Editar">
                            <IconButton
                              component={Link}
                              to={`/orcamentos/${orcamento.id}/editar`}
                              aria-label={`Editar orçamento ${orcamento.id}`}
                              size="medium"
                              sx={{ color: '#e69500' }}
                              onClick={(event) => event.stopPropagation()}
                            >
                              <EditOutlinedIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
          </Paper>
        )}
      </Stack>
    </Paper>
  </>;
}

export function OrcamentoFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [clientes, setClientes] = useState<ClienteOrcamento[]>([]);
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [insumos, setInsumos] = useState<Insumo[]>([]);
  const [clienteSelecionado, setClienteSelecionado] = useState<ClienteOrcamento | null>(null);
  const [dadosFormularioLoading, setDadosFormularioLoading] = useState(true);
  const [dadosFormularioError, setDadosFormularioError] = useState<string>();
  const [orcamentoLoading, setOrcamentoLoading] = useState(Boolean(id));
  const [dialogClienteOpen, setDialogClienteOpen] = useState(false);
  const [confirmarEdicaoOpen, setConfirmarEdicaoOpen] = useState(false);
  const [confirmarTrocaClienteOpen, setConfirmarTrocaClienteOpen] = useState(false);
  const [confirmarSaidaOpen, setConfirmarSaidaOpen] = useState(false);
  const [clientePendente, setClientePendente] = useState<ClienteOrcamento | null>(null);
  const [clienteEmEdicaoId, setClienteEmEdicaoId] = useState<string | null>(null);
  const [nomeCliente, setNomeCliente] = useState('');
  const [apelidoCliente, setApelidoCliente] = useState('');
  const [emailCliente, setEmailCliente] = useState('');
  const [telefoneCliente, setTelefoneCliente] = useState('');
  const [enderecoCliente, setEnderecoCliente] = useState('');
  const [erroDialogCliente, setErroDialogCliente] = useState<string>();
  const [mensagemCliente, setMensagemCliente] = useState<string>();
  const [salvandoCliente, setSalvandoCliente] = useState(false);
  const [observacoes, setObservacoes] = useState('');
  const [tipoEntrega, setTipoEntrega] = useState('Retirada');
  const [valorEntrega, setValorEntrega] = useState<number | ''>(0);
  const [dataEntrega, setDataEntrega] = useState('');
  const [horaEntrega, setHoraEntrega] = useState('');
  const [validade, setValidade] = useState('10');
  const [tipoDesconto, setTipoDesconto] = useState<'Valor' | 'Percentual'>('Valor');
  const [valorDesconto, setValorDesconto] = useState<number | ''>('');
  const [tipoPagamentoCartao, setTipoPagamentoCartao] = useState('SemCartao');
  const [valorCartao, setValorCartao] = useState<number | ''>('');
  const [numeroParcelas, setNumeroParcelas] = useState('1');
  const [itens, setItens] = useState<ItemOrcamentoDraft[]>([]);
  const [error, setError] = useState<string>();
  const [successMessage, setSuccessMessage] = useState<string>();
  const [saving, setSaving] = useState(false);
  const formSnapshot = criarSnapshotOrcamento({
    clienteId:clienteSelecionado?.id ?? null,
    enderecoCliente:clienteSelecionado?.endereco ?? '',
    observacoes,
    tipoEntrega,
    valorEntrega,
    dataEntrega,
    horaEntrega,
    validade,
    tipoDesconto,
    valorDesconto,
    tipoPagamentoCartao,
    valorCartao,
    numeroParcelas,
    itens,
  });
  const initialFormSnapshot = useRef<string | null>(id ? null : formSnapshot);
  const hasUnsavedChanges = initialFormSnapshot.current !== null &&
    initialFormSnapshot.current !== formSnapshot;

  useEffect(() => {
    let active = true;
    Promise.all([
      orcamentosService.listarClientes(),
      fase4Service.listarProdutos({ status: 'ativos' }),
      insumosService.listar('ativos'),
    ])
      .then(([clientesResult, produtosResult, insumosResult]) => {
        if (!Array.isArray(clientesResult) || clientesResult.some((cliente) => !clienteEstaCompleto(cliente))) {
          throw new Error('A lista de clientes retornou dados incompletos.');
        }
        if (!Array.isArray(produtosResult) || produtosResult.some((produto) =>
          !produto || !Number.isInteger(produto.id) || !produto.nomePublico?.trim(),
        )) {
          throw new Error('A lista de produtos retornou dados incompletos.');
        }
        if (!Array.isArray(insumosResult) || insumosResult.some((insumo) =>
          !insumo || !Number.isInteger(insumo.id) || !insumo.nome?.trim(),
        )) {
          throw new Error('A lista de insumos retornou dados incompletos.');
        }
        if (!active) return;
        setClientes(clientesResult);
        setProdutos(produtosResult);
        setInsumos(insumosResult);
      })
      .catch((cause: unknown) => {
        if (!active) return;
        const message = cause instanceof Error ? cause.message : getApiErrorMessage(cause);
        setDadosFormularioError(message);
        setError(message);
      })
      .finally(() => {
        if (active) setDadosFormularioLoading(false);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setOrcamentoLoading(true);
    orcamentosService.obter(Number(id)).then((orcamento) => {
      if (!clienteEstaCompleto(orcamento.cliente)) {
        throw new Error('O orçamento retornou dados incompletos do cliente.');
      }
      if (!active) return;
      setClienteSelecionado(orcamento.cliente);
      setObservacoes(orcamento.observacoes ?? '');
      setTipoEntrega(orcamento.tipoEntrega);
      setValorEntrega(arredondarCentavos(orcamento.valorEntrega ?? 0));
      setDataEntrega(orcamento.dataEntrega?.substring(0, 10) ?? '');
      setHoraEntrega(orcamento.horaEntrega?.substring(0, 5) ?? '');
      setValidade(orcamento.validadeDias?.toString() ?? '');
      setTipoDesconto(orcamento.tipoDesconto === 'Percentual' ? 'Percentual' : 'Valor');
      setValorDesconto(orcamento.valorDesconto ? arredondarCentavos(orcamento.valorDesconto) : '');
      setTipoPagamentoCartao(orcamento.tipoPagamentoCartao ??
        (orcamento.valorCartao != null ? 'CreditoAVista' : 'SemCartao'));
      setValorCartao(orcamento.valorCartao == null ? '' : arredondarCentavos(orcamento.valorCartao));
      setNumeroParcelas(String(orcamento.numeroParcelas ?? 1));
      const itensCarregados = orcamento.itens.map((item) => ({
        tipoReferencia: item.tipoReferencia,
        produtoId: item.produtoId ?? undefined,
        receitaId: item.receitaId ?? undefined,
        componenteId: item.componenteId ?? undefined,
        insumoId: item.insumoId ?? undefined,
        descricao: item.descricao,
        quantidade: item.quantidade,
        valorUnitario: arredondarCentavos(item.valorUnitario),
      }));
      setItens(itensCarregados);
      initialFormSnapshot.current = criarSnapshotOrcamento({
        clienteId:orcamento.cliente.id,
        enderecoCliente:orcamento.cliente.endereco ?? '',
        observacoes:orcamento.observacoes ?? '',
        tipoEntrega:orcamento.tipoEntrega,
        valorEntrega:arredondarCentavos(orcamento.valorEntrega ?? 0),
        dataEntrega:orcamento.dataEntrega?.substring(0, 10) ?? '',
        horaEntrega:orcamento.horaEntrega?.substring(0, 5) ?? '',
        validade:orcamento.validadeDias?.toString() ?? '',
        tipoDesconto:orcamento.tipoDesconto === 'Percentual' ? 'Percentual' : 'Valor',
        valorDesconto:orcamento.valorDesconto ? arredondarCentavos(orcamento.valorDesconto) : '',
        tipoPagamentoCartao:orcamento.tipoPagamentoCartao ??
          (orcamento.valorCartao != null ? 'CreditoAVista' : 'SemCartao'),
        valorCartao:orcamento.valorCartao == null ? '' : arredondarCentavos(orcamento.valorCartao),
        numeroParcelas:String(orcamento.numeroParcelas ?? 1),
        itens:itensCarregados,
      });
    }).catch((cause: unknown) => {
      if (!active) return;
      const message = cause instanceof Error ? cause.message : getApiErrorMessage(cause);
      setDadosFormularioError(message);
      setError(message);
    }).finally(() => {
      if (active) setOrcamentoLoading(false);
    });
    return () => { active = false; };
  }, [id]);

  const addProduto = (produtoId: number) => {
    const p = produtos.find(x => x.id === produtoId);
    if (!p) return;
    const precoVendaFinal = p.precoVendaFinal;
    if (precoVendaFinal == null) {
      setError(`O produto "${p.nomePublico}" não possui preço final cadastrado.`);
      return;
    }
    setError(undefined);
    setItens(c => [...c, {
      tipoReferencia: 'Produto',
      produtoId,
      descricao: p.nomePublico,
      quantidade: 1,
      valorUnitario: arredondarCentavos(precoVendaFinal),
    }]);
  };
  const addInsumo = (insumoId: number) => {
    const insumo = insumos.find(item => item.id === insumoId);
    if (!insumo) return;
    const valorUnitario = insumo.custoUnitario ?? insumo.valorUnitarioAtual;
    setError(undefined);
    setItens(current => [...current, {
      tipoReferencia: 'Insumo',
      insumoId,
      descricao: insumo.nome,
      quantidade: 1,
      valorUnitario: valorUnitario == null ? '' : arredondarCentavos(Number(valorUnitario)),
    }]);
  };
  const atualizarItem = (index: number, patch: Partial<ItemOrcamentoDraft>) =>
    setItens(current => current.map((item, currentIndex) =>
      currentIndex === index ? { ...item, ...patch } : item,
    ));
  const abrirCadastroCliente = () => {
    setClienteEmEdicaoId(null);
    setNomeCliente('');
    setApelidoCliente('');
    setEmailCliente('');
    setTelefoneCliente('');
    setEnderecoCliente('');
    setErroDialogCliente(undefined);
    setMensagemCliente(undefined);
    setDialogClienteOpen(true);
  };
  const abrirEdicaoCliente = () => {
    if (!clienteSelecionado) return;
    setClienteEmEdicaoId(clienteSelecionado.id);
    setNomeCliente(clienteSelecionado.nome);
    setApelidoCliente(clienteSelecionado.apelido ?? '');
    setEmailCliente(clienteSelecionado.email ?? '');
    setTelefoneCliente(clienteSelecionado.telefone ? formatarTelefone(clienteSelecionado.telefone) : '');
    setEnderecoCliente(clienteSelecionado.endereco ?? '');
    setErroDialogCliente(undefined);
    setMensagemCliente(undefined);
    setDialogClienteOpen(true);
  };
  const salvarCliente = async () => {
    const nome = nomeCliente.trim();
    const telefone = formatarTelefone(telefoneCliente);
    if (!nome || !telefoneCliente.trim()) {
      setErroDialogCliente('Preencha o nome e o telefone do cliente.');
      return;
    }
    if (!telefoneValido(telefone)) {
      setErroDialogCliente('Informe um telefone válido com DDD.');
      return;
    }

    setSalvandoCliente(true);
    setErroDialogCliente(undefined);
    setError(undefined);
    try {
      const payload: ClienteOrcamentoRequest = {
        nome,
        apelido: apelidoCliente.trim() || null,
        email: emailCliente.trim() || null,
        telefone,
        endereco: enderecoCliente.trim() || undefined,
      };
      let cliente: ClienteOrcamento;
      let mensagem: string;
      if (clienteEmEdicaoId === null) {
        const resultado = await orcamentosService.criarCliente(payload);
        if (!clienteEstaCompleto(resultado?.cliente) || typeof resultado.mensagem !== 'string') {
          throw new Error('A API retornou dados incompletos do cliente salvo.');
        }
        cliente = resultado.cliente;
        mensagem = resultado.mensagem;
      } else {
        cliente = await orcamentosService.atualizarCliente(clienteEmEdicaoId, payload);
        mensagem = 'Dados do cliente atualizados.';
      }
      if (!clienteEstaCompleto(cliente)) {
        throw new Error('A API retornou dados incompletos do cliente salvo.');
      }
      setMensagemCliente(mensagem);
      setClientes((current) =>
        [...current.filter((item) => item.id !== cliente.id), cliente]
          .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')),
      );
      setClienteSelecionado(cliente);
      if (clienteEmEdicaoId === null) {
        setTipoEntrega(cliente.endereco?.trim() ? 'Entrega' : 'Retirada');
        setValorEntrega(0);
      }
      setDialogClienteOpen(false);
      setConfirmarEdicaoOpen(false);
    } catch (cause) {
      setErroDialogCliente(cause instanceof Error ? cause.message : getApiErrorMessage(cause));
      setConfirmarEdicaoOpen(false);
    } finally {
      setSalvandoCliente(false);
    }
  };
  const enviarFormularioCliente = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (clienteEmEdicaoId !== null) {
      const telefone = formatarTelefone(telefoneCliente);
      if (!nomeCliente.trim() || !telefoneCliente.trim()) {
        setErroDialogCliente('Preencha o nome e o telefone do cliente.');
        return;
      }
      if (!telefoneValido(telefone)) {
        setErroDialogCliente('Informe um telefone válido com DDD.');
        return;
      }
      setConfirmarEdicaoOpen(true);
      return;
    }
    void salvarCliente();
  };

  const aplicarClienteSelecionado = (cliente: ClienteOrcamento) => {
    setClienteSelecionado(cliente);
    setTipoEntrega(cliente.endereco?.trim() ? 'Entrega' : 'Retirada');
    setValorEntrega(0);
    setError(undefined);
    setMensagemCliente(undefined);
    setClientePendente(null);
    setConfirmarTrocaClienteOpen(false);
  };

  const confirmarTrocaCliente = () => {
    if (clientePendente) aplicarClienteSelecionado(clientePendente);
  };

  const salvar = async (sairAposSalvar: boolean) => {
    setSaving(true); setError(undefined);
    setSuccessMessage(undefined);
    try {
      if (!clienteSelecionado || dadosFormularioError) {
        throw new Error('Selecione um cliente válido antes de salvar o orçamento.');
      }
      if (tipoEntrega === 'Entrega' && valorEntrega === '') throw new Error('Informe o valor da entrega.');
      if (entregaEstaNoPassado(dataEntrega, horaEntrega)) {
        throw new Error('A data e a hora da entrega não podem estar no passado.');
      }
      if (itens.some(item => item.valorUnitario === '')) throw new Error('Informe o valor unitário de todos os itens.');
      if (itens.some(item => !Number.isSafeInteger(item.quantidade) || item.quantidade < 1)) {
        throw new Error('As quantidades devem ser números inteiros a partir de 1.');
      }
      if (itens.some(item => item.tipoReferencia === 'Insumo' && !item.insumoId)) {
        throw new Error('Selecione um insumo cadastrado para cada item deste tipo.');
      }
      if (tipoDesconto === 'Percentual' && Number(valorDesconto) > 100) {
        throw new Error('O desconto percentual não pode exceder 100%.');
      }
      if (tipoPagamentoCartao !== 'SemCartao' && valorCartao === '') {
        throw new Error('Informe o valor no cartão.');
      }
      if (tipoPagamentoCartao === 'CreditoParcelado' &&
        (!Number.isSafeInteger(Number(numeroParcelas)) || Number(numeroParcelas) < 1)) {
        throw new Error('O número de parcelas deve ser um inteiro a partir de 1.');
      }
      const payload: OrcamentoRequest = {
        clienteId:clienteSelecionado.clienteOrcamentoId ?? undefined,
        customerId:clienteSelecionado.id,
        observacoes,
        tipoEntrega,
        enderecoEntrega:tipoEntrega === 'Entrega' ? enderecoEntregaCliente || undefined : undefined,
        valorEntrega:tipoEntrega === 'Entrega' ? arredondarCentavos(Number(valorEntrega) || 0) : 0,
        dataEntrega:dataEntrega || undefined,
        horaEntrega:horaEntrega ? `${horaEntrega}:00` : undefined,
        validadeDias:validade.trim()?Number(validade):undefined,
        tipoDesconto,
        valorDesconto:Number(valorDesconto) || 0,
        valorVista:valorPixLiquido,
        tipoPagamentoCartao,
        valorCartao:tipoPagamentoCartao === 'SemCartao' || valorCartao === '' ? undefined : Number(valorCartao),
        numeroParcelas:tipoPagamentoCartao === 'CreditoParcelado' ? Number(numeroParcelas) : undefined,
        itens: itens.map(item => ({
          ...item,
          valorUnitario: arredondarCentavos(Number(item.valorUnitario)),
        })) };
      const result = await orcamentosService.salvar(payload, id ? Number(id) : undefined);
      initialFormSnapshot.current = formSnapshot;
      setSuccessMessage('Alterações salvas com sucesso.');
      if (sairAposSalvar) {
        navigate('/orcamentos');
      } else if (!id) {
        navigate(`/orcamentos/${result.id}/editar`, { replace:true });
      }
    } catch(c) { setError(c instanceof Error ? c.message : getApiErrorMessage(c)); }
    finally { setSaving(false); }
  };
  const voltar = () => {
    if (hasUnsavedChanges) {
      setConfirmarSaidaOpen(true);
      return;
    }
    navigate('/orcamentos');
  };
  const agora = new Date();
  const hoje = dateKey(agora);
  const horaAtual = `${String(agora.getHours()).padStart(2, '0')}:${String(agora.getMinutes()).padStart(2, '0')}`;
  const dataEntregaPassada = Boolean(dataEntrega && dataEntrega < hoje);
  const horaEntregaPassada = Boolean(dataEntrega === hoje && horaEntrega && horaEntrega < horaAtual);
  const foraHorarioComercial = Boolean(horaEntrega && (horaEntrega < '09:00' || horaEntrega > '21:00'));
  const enderecoEntregaCliente = clienteSelecionado?.endereco?.trim() ?? '';
  const totalPedido = arredondarCentavos(itens.reduce((sum, item) => sum + calcularSubtotalItem(item), 0));
  const subtotalOrcamento = arredondarCentavos(totalPedido +
    (tipoEntrega === 'Entrega' ? Number(valorEntrega) || 0 : 0));
  const descontoAplicado = arredondarCentavos(Math.min(
    subtotalOrcamento,
    tipoDesconto === 'Percentual'
      ? subtotalOrcamento * ((Number(valorDesconto) || 0) / 100)
      : Number(valorDesconto) || 0,
  ));
  const totalOrcamento = arredondarCentavos(Math.max(0, subtotalOrcamento - descontoAplicado));
  const valorPixLiquido = totalOrcamento;
  const valorParcela = tipoPagamentoCartao === 'CreditoParcelado' && Number(numeroParcelas) > 0
    ? arredondarCentavos((Number(valorCartao) || 0) / Number(numeroParcelas))
    : 0;
  const clienteBloqueado = !clienteSelecionado || Boolean(dadosFormularioError) || dadosFormularioLoading || orcamentoLoading;
  const clientesDisponiveis = clienteSelecionado && !clientes.some((cliente) => cliente.id === clienteSelecionado.id)
    ? [clienteSelecionado, ...clientes]
    : clientes;
  const opcoesCliente = [OPCAO_NOVO_CLIENTE, ...clientesDisponiveis];

  return <>
    <Button onClick={voltar} startIcon={<ArrowBackRoundedIcon />} sx={{ mb:2 }} disabled={saving}>
      Voltar
    </Button>
    <PageHeader
      title={id ? `Editar Orçamento #${id}` : 'Novo orçamento'}
      description="Salve ou selecione o cliente antes dos itens."
      action={(
        <Stack direction="row" spacing={1}>
          <Button variant="outlined" onClick={() => void salvar(false)} disabled={saving}>
            Salvar
          </Button>
          <Button variant="contained" onClick={() => void salvar(true)} disabled={saving}>
            Salvar e Sair
          </Button>
        </Stack>
      )}
    />
    {error && <Alert severity="error" sx={{ mb:2 }}>{error}</Alert>}
    {successMessage && !hasUnsavedChanges && (
      <Alert severity="success" sx={{ mb:2 }}>{successMessage}</Alert>
    )}
    <Stack spacing={3}>
      <Paper sx={{ p:3 }}>
        <Typography variant="h6" sx={{ mb:2 }}>1. Cliente</Typography>
        <Stack spacing={2}>
          <Box>
            <FormLabel sx={{ display:'block', mb:0.75 }}>Cliente cadastrado</FormLabel>
            <Autocomplete
              fullWidth
              options={opcoesCliente}
              value={clienteSelecionado}
              loading={dadosFormularioLoading}
              disabled={Boolean(dadosFormularioError) || orcamentoLoading || saving}
              getOptionLabel={(option) =>
                option.id === OPCAO_NOVO_CLIENTE.id
                  ? option.nome
                  : `${nomeClienteAdministrativo(option.nome, option.apelido)} — ${telefoneExibido(option.telefone)}`
              }
              isOptionEqualToValue={(option, value) => option.id === value.id}
              filterOptions={(options, state) => {
                const query = state.inputValue.trim().toLocaleLowerCase('pt-BR');
                if (!query) return options;
                const digits = query.replace(/\D/g, '');
                return options.filter((option) =>
                  option.id === OPCAO_NOVO_CLIENTE.id ||
                  option.nome.toLocaleLowerCase('pt-BR').includes(query) ||
                  (option.apelido ?? '').toLocaleLowerCase('pt-BR').includes(query) ||
                  (digits.length > 0 && (option.telefone ?? '').replace(/\D/g, '').includes(digits)),
                );
              }}
              onChange={(_, option) => {
                if (!option) {
                  if (clienteSelecionado && itens.length > 0) return;
                  setClienteSelecionado(null);
                  setMensagemCliente(undefined);
                  return;
                }
                if (option.id === OPCAO_NOVO_CLIENTE.id) {
                  abrirCadastroCliente();
                  return;
                }
                if (clienteSelecionado && clienteSelecionado.id !== option.id && itens.length > 0) {
                  setClientePendente(option);
                  setConfirmarTrocaClienteOpen(true);
                  return;
                }
                aplicarClienteSelecionado(option);
              }}
              renderOption={(props, option) => (
                <Box component="li" {...props} key={option.id} sx={{ display:'flex', alignItems:'center', gap:1.25, py:1 }}>
                  {option.id === OPCAO_NOVO_CLIENTE.id ? (
                    <>
                      <AddRoundedIcon color="primary" fontSize="small" />
                      <Typography color="primary.main" fontWeight={600}>{option.nome}</Typography>
                    </>
                  ) : (
                    <>
                      <PersonOutlineRoundedIcon color="action" fontSize="small" />
                      <Box>
                        <Typography>{nomeClienteAdministrativo(option.nome, option.apelido)}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {telefoneExibido(option.telefone)}
                        </Typography>
                      </Box>
                    </>
                  )}
                </Box>
              )}
              renderInput={(params) => (
                <TextField
                  {...params}
                  fullWidth
                  placeholder="Buscar por nome, apelido ou telefone"
                  inputProps={{ ...params.inputProps, 'aria-label':'Buscar cliente por nome, apelido ou telefone' }}
                />
              )}
              noOptionsText="Nenhum cliente encontrado"
            />
          </Box>
          {dadosFormularioLoading && <LoadingState label="Carregando clientes, produtos e insumos..." />}
          {orcamentoLoading && <LoadingState label="Carregando orçamento..." />}
          {!clienteSelecionado && !dadosFormularioLoading && !dadosFormularioError && (
            <Alert severity="info">Selecione ou cadastre um cliente para liberar as demais etapas.</Alert>
          )}
          {mensagemCliente && <Alert severity="success">{mensagemCliente}</Alert>}
          {clienteSelecionado && (
            <Card variant="outlined" sx={{ borderColor:'primary.light', bgcolor:'action.hover' }}>
              <CardContent sx={{ '&:last-child':{ pb:2 }, py:2 }}>
                <Stack direction={{ xs:'column', sm:'row' }} spacing={1.5} alignItems={{ sm:'center' }}>
                  <PersonOutlineRoundedIcon color="primary" />
                  <Box sx={{ flex:1, minWidth:0 }}>
                    <Typography fontWeight={700}>
                      {nomeClienteAdministrativo(clienteSelecionado.nome, clienteSelecionado.apelido)}
                    </Typography>
                    <Stack spacing={0.25}>
                      {clienteSelecionado.email && (
                        <Typography variant="body2" color="text.secondary" sx={{ overflowWrap:'anywhere' }}>
                          Email: {clienteSelecionado.email}
                        </Typography>
                      )}
                      <Typography variant="body2" color="text.secondary" sx={{ overflowWrap:'anywhere' }}>
                        Telefone: {telefoneExibido(clienteSelecionado.telefone)}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ overflowWrap:'anywhere' }}>
                        Endereço para Entrega: {clienteSelecionado.endereco || 'Não informado'}
                      </Typography>
                    </Stack>
                  </Box>
                  <Button variant="outlined" onClick={abrirEdicaoCliente} disabled={saving}>Editar cliente</Button>
                </Stack>
              </CardContent>
            </Card>
          )}
        </Stack>
      </Paper>
      <Paper sx={{ p:paddingSecaoOrcamento }}>
        <Typography variant="h6" sx={{ mb:2 }}>2. Pedido</Typography>
        {!clienteSelecionado && <Alert severity="info" sx={{ mb:2 }}>Selecione um cliente para prosseguir.</Alert>}
        <fieldset disabled={clienteBloqueado || saving} style={{ border:0, margin:0, minWidth:0, padding:0, opacity:clienteBloqueado ? 0.55 : 1 }}>
          <Box sx={{ overflowX:{ xs:'auto', sm:'visible' }, mb:2 }}>
            <Stack
              direction="row"
              spacing={espacamentoCamposOrcamento}
              alignItems="center"
              sx={{ minWidth:{ xs:700, sm:0 }, width:'100%' }}
            >
              <TextField
                select
                fullWidth
                size="small"
                label="Adicionar Produto"
                value=""
                onChange={event => addProduto(Number(event.target.value))}
                sx={{ flex:'1 1 0', minWidth:0 }}
              >
                {produtos.map(produto => (
                  <MenuItem key={produto.id} value={produto.id}>
                    {produto.nomePublico}
                    {produto.precoVendaFinal == null ? ' — preço não cadastrado' : ''}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                select
                fullWidth
                size="small"
                label="Adicionar Insumo"
                value=""
                onChange={event => addInsumo(Number(event.target.value))}
                sx={{ flex:'1 1 0', minWidth:0 }}
              >
                {insumos.map(insumo => (
                  <MenuItem key={insumo.id} value={insumo.id}>
                    {insumo.nome} ({insumo.unidadeMedida})
                  </MenuItem>
                ))}
              </TextField>
              <Button
                variant="outlined"
                startIcon={<AddRoundedIcon />}
                sx={{ flex:'1 1 0', minWidth:0, whiteSpace:'nowrap', height:40 }}
                onClick={() => setItens(current => [...current, {
                  tipoReferencia: 'Extra',
                  descricao: '',
                  quantidade: 1,
                  valorUnitario: '',
                }])}
              >
                Adicionar Item Extra
              </Button>
            </Stack>
          </Box>
          <Box sx={{ overflowX:'auto', pb:0.5 }}>
            <Box sx={{ minWidth:790 }}>
              <Box
                sx={{
                  gridTemplateColumns:pedidoGridColumns,
                  display:'grid',
                  gap:espacamentoCamposOrcamento,
                  px:1,
                  py:1,
                  bgcolor:'action.hover',
                  borderRadius:1,
                }}
              >
                <Typography variant="subtitle2">Descrição</Typography>
                <Typography variant="subtitle2" align="center">Quantidade</Typography>
                <Typography variant="subtitle2" align="right">Valor Unitário</Typography>
                <Typography variant="subtitle2" align="right">Subtotal</Typography>
                <Box />
              </Box>
              <Stack spacing={0}>
                {itens.map((item, index) => {
                  const produto = item.tipoReferencia === 'Produto';
                  const subtotal = calcularSubtotalItem(item);
                  return (
                    <Box
                      key={`${item.tipoReferencia}-${item.produtoId ?? item.insumoId ?? index}-${index}`}
                      role="group"
                      aria-label={`Item do pedido ${index + 1}`}
                      sx={{
                        display:'grid',
                        gridTemplateColumns:pedidoGridColumns,
                        gap:espacamentoCamposOrcamento,
                        alignItems:'center',
                        px:1,
                        py:1,
                        borderBottom:'1px solid',
                        borderColor:'divider',
                        minWidth:0,
                      }}
                    >
                      <TextField
                        fullWidth
                        size="small"
                        value={item.descricao}
                        onChange={event => atualizarItem(index, { descricao:event.target.value })}
                        InputProps={{ readOnly:produto }}
                        inputProps={{ 'aria-label':`Descrição do item ${index + 1}` }}
                      />
                      <QuantidadeInteiraPedido
                        value={item.quantidade}
                        onChange={quantidade => atualizarItem(index, { quantidade })}
                        ariaLabel={`Quantidade do item ${index + 1}`}
                      />
                      {produto ? (
                        <TextField
                          fullWidth
                          size="small"
                          value={formatarValorMonetario(Number(item.valorUnitario) || 0)}
                          InputProps={{
                            readOnly:true,
                            startAdornment:<InputAdornment position="start">R$</InputAdornment>,
                          }}
                          inputProps={{ 'aria-label':`Valor unitário do item ${index + 1}` }}
                          sx={{ '& .MuiOutlinedInput-input': { textAlign:'right' } }}
                        />
                      ) : (
                        <ValorUnitarioPedido
                          value={item.valorUnitario}
                          onChange={valorUnitario => atualizarItem(index, { valorUnitario })}
                          ariaLabel={`Valor unitário do item ${index + 1}`}
                        />
                      )}
                      <TextField
                        fullWidth
                        size="small"
                        value={formatCurrency(subtotal)}
                        InputProps={{ readOnly:true }}
                        inputProps={{ 'aria-label':`Subtotal do item ${index + 1}` }}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            bgcolor:'action.hover',
                            '& fieldset': { borderColor:'divider' },
                          },
                          '& .MuiOutlinedInput-input': { textAlign:'right', fontWeight:600 },
                        }}
                      />
                      <IconButton
                        aria-label={`Remover item ${index + 1}`}
                        color="error"
                        onClick={() => setItens(current => current.filter((_, currentIndex) => currentIndex !== index))}
                        sx={{ justifySelf:'end', alignSelf:'center' }}
                      >
                        <DeleteOutlineRoundedIcon />
                      </IconButton>
                    </Box>
                  );
                })}
              </Stack>
            </Box>
          </Box>
          <Stack direction="row" justifyContent="flex-end" sx={{ pt:2, textAlign:'right' }}>
            <Typography variant="h6" fontWeight={800} sx={{ fontSize:{ xs:'1.1rem', sm:'1.25rem' } }}>
              Total: {formatCurrency(totalPedido)}
            </Typography>
          </Stack>
        </fieldset>
      </Paper>
      <Paper sx={{ p:paddingSecaoOrcamento }}>
        <Typography variant="h6" sx={{ mb:2 }}>3. Entrega</Typography>
        {(!clienteSelecionado || (tipoEntrega === 'Entrega' && !enderecoEntregaCliente) ||
          foraHorarioComercial || dataEntregaPassada || horaEntregaPassada) && (
          <Stack spacing={1} sx={{ mb:2 }}>
            {!clienteSelecionado && <Alert severity="info">Selecione um cliente para prosseguir.</Alert>}
            {tipoEntrega === 'Entrega' && !enderecoEntregaCliente && (
              <Alert severity="warning">
                Cliente sem endereço de entrega cadastrado. Por favor, atualize o cadastro do cliente ou informe os detalhes em Observações.
              </Alert>
            )}
            {foraHorarioComercial && (
              <Alert severity="info">
                O horário selecionado está fora do horário comercial (09:00–21:00). Confirme a disponibilidade.
              </Alert>
            )}
            {(dataEntregaPassada || horaEntregaPassada) && (
              <Alert severity="error">A data e a hora da entrega não podem estar no passado.</Alert>
            )}
          </Stack>
        )}
        <fieldset disabled={clienteBloqueado || saving} style={{ border:0, margin:0, minWidth:0, padding:0, opacity:clienteBloqueado ? 0.55 : 1 }}>
          <Box
            sx={{
              display:'grid',
              gridTemplateColumns:{ xs:'minmax(0, 1fr)', sm:'repeat(12, minmax(0, 1fr))' },
              gap:espacamentoCamposOrcamento,
            }}
          >
            <Box sx={{ gridColumn:{ xs:'1 / -1', sm:'span 4' } }}>
              <TextField
                fullWidth
                type="date"
                label="Data"
                value={dataEntrega}
                onChange={e=>setDataEntrega(e.target.value)}
                InputLabelProps={{shrink:true}}
                inputProps={{ min:hoje }}
                error={dataEntregaPassada}
              />
            </Box>
            <Box sx={{ gridColumn:{ xs:'1 / -1', sm:'span 4' } }}>
              <TextField
                fullWidth
                type="time"
                label="Hora"
                value={horaEntrega}
                onChange={e=>setHoraEntrega(e.target.value)}
                InputLabelProps={{shrink:true}}
                error={horaEntregaPassada}
              />
            </Box>
            <Box sx={{ gridColumn:{ xs:'1 / -1', sm:'span 4' } }}>
              <TextField select fullWidth label="Tipo" value={tipoEntrega} onChange={e=>setTipoEntrega(e.target.value)}>
                <MenuItem value="Retirada">Retirada</MenuItem>
                <MenuItem value="Entrega">Entrega</MenuItem>
              </TextField>
            </Box>
            {tipoEntrega === 'Entrega' && (
              <>
                <Box sx={{ gridColumn:{ xs:'1 / -1', md:'span 8' } }}>
                  <TextField
                    fullWidth
                    label="Endereço"
                    value={enderecoEntregaCliente || 'Não registrado'}
                    InputProps={{ readOnly:true }}
                    sx={!enderecoEntregaCliente ? {
                      '& .MuiOutlinedInput-input': { color:'warning.dark', fontWeight:700 },
                    } : undefined}
                  />
                </Box>
                <Box sx={{ gridColumn:{ xs:'1 / -1', md:'span 4' } }}>
                  <ValorUnitarioPedido
                    value={valorEntrega}
                    onChange={setValorEntrega}
                    ariaLabel="Valor da entrega"
                    label="Valor da entrega"
                    size="medium"
                  />
                </Box>
              </>
            )}
            <Box sx={{ gridColumn:'1 / -1' }}>
              <TextField fullWidth multiline minRows={2} label="Observações" value={observacoes} onChange={e=>setObservacoes(e.target.value)} />
            </Box>
          </Box>
        </fieldset>
      </Paper>
      <Paper sx={{ p:paddingSecaoOrcamento }}>
        <Typography variant="h6" sx={{ mb:2 }}>4. Pagamento e validade</Typography>
        {!clienteSelecionado && <Alert severity="info" sx={{ mb:2 }}>Selecione um cliente para prosseguir.</Alert>}
        <fieldset disabled={clienteBloqueado || saving} style={{ border:0, margin:0, minWidth:0, padding:0, opacity:clienteBloqueado ? 0.55 : 1 }}>
          <Paper variant="outlined" sx={{ p:2, mb:2, bgcolor:'action.hover' }}>
            <Stack spacing={0.5} alignItems="flex-end">
              <Typography variant="body2" color="text.secondary">
                Itens do pedido: {formatCurrency(totalPedido)}
              </Typography>
              {tipoEntrega === 'Entrega' && (
                <Typography variant="body2" color="text.secondary">
                  (+) Valor da entrega: {formatCurrency(Number(valorEntrega) || 0)}
                </Typography>
              )}
              <Typography variant="body2" color="text.secondary">
                (=) Subtotal: {formatCurrency(subtotalOrcamento)}
              </Typography>
              {descontoAplicado > 0 && (
                <Typography variant="body2" color="text.secondary">
                  (−) Desconto: {formatCurrency(descontoAplicado)}
                </Typography>
              )}
              <Typography variant="h6" fontWeight={800} sx={{ fontSize:{ xs:'1.1rem', sm:'1.25rem' } }}>
                → Total do orçamento: {formatCurrency(totalOrcamento)}
              </Typography>
            </Stack>
          </Paper>
          <Box
            sx={{
              display:'grid',
              gridTemplateColumns:{ xs:'minmax(0, 1fr)', sm:'repeat(12, minmax(0, 1fr))' },
              gap:espacamentoCamposOrcamento,
            }}
          >
            <Box sx={{ gridColumn:{ xs:'1 / -1', sm:'span 6' } }}>
              <TextField
                fullWidth
                label="Pix / Dinheiro"
                value={formatarValorMonetario(valorPixLiquido)}
                InputProps={{
                  readOnly:true,
                  startAdornment:<InputAdornment position="start">R$</InputAdornment>,
                }}
              />
            </Box>
            <Box sx={{ gridColumn:{ xs:'1 / -1', sm:'span 6' } }}>
              <TextField
                select
                fullWidth
                label="Validade"
                value={validade}
                onChange={e=>setValidade(e.target.value)}
              >
                <MenuItem value="">Sem validade</MenuItem>
                {['7','10','15','30'].map(v=><MenuItem key={v} value={v}>{v} dias</MenuItem>)}
              </TextField>
            </Box>
            <Box
              sx={{
                gridColumn:'1 / -1',
                display:'grid',
                gridTemplateColumns:{ xs:'minmax(0, 1fr)', md:'repeat(12, minmax(0, 1fr))' },
                gap:espacamentoCamposOrcamento,
                alignItems:'center',
              }}
            >
              <FormControl sx={{ gridColumn:{ xs:'1 / -1', md:'span 8' } }}>
                <FormLabel>Desconto</FormLabel>
                <RadioGroup
                  row
                  sx={{ flexWrap:'wrap' }}
                  value={tipoDesconto}
                  onChange={event => {
                    const selected = event.target.value;
                    if (selected !== 'Valor' && selected !== 'Percentual') return;
                    setTipoDesconto(selected);
                    setValorDesconto('');
                  }}
                >
                  <FormControlLabel value="Valor" control={<Radio />} label="Valor (R$)" />
                  <FormControlLabel value="Percentual" control={<Radio />} label="Percentual (%)" />
                </RadioGroup>
              </FormControl>
              <Box sx={{ gridColumn:{ xs:'1 / -1', md:'span 4' } }}>
                <ValorUnitarioPedido
                  value={valorDesconto}
                  onChange={setValorDesconto}
                  ariaLabel="Valor do desconto"
                  label={tipoDesconto === 'Valor' ? 'Desconto' : 'Desconto percentual'}
                  prefix={tipoDesconto === 'Valor' ? 'R$' : null}
                  suffix={tipoDesconto === 'Percentual' ? ' %' : undefined}
                  size="medium"
                />
              </Box>
            </Box>
            <FormControl sx={{ gridColumn:'1 / -1' }}>
              <FormLabel>Pagamento com cartão</FormLabel>
              <RadioGroup
                row
                sx={{ flexWrap:'wrap' }}
                value={tipoPagamentoCartao}
                onChange={event => {
                  const tipo = event.target.value;
                  setTipoPagamentoCartao(tipo);
                  setValorCartao(tipo === 'SemCartao' ? '' : valorPixLiquido);
                }}
              >
                <FormControlLabel value="SemCartao" control={<Radio />} label="Sem cartão" />
                <FormControlLabel value="Debito" control={<Radio />} label="Débito" />
                <FormControlLabel value="CreditoAVista" control={<Radio />} label="Crédito à Vista" />
                <FormControlLabel value="CreditoParcelado" control={<Radio />} label="Crédito Parcelado" />
              </RadioGroup>
            </FormControl>
            {tipoPagamentoCartao !== 'SemCartao' && (
              <>
                <Box sx={{ gridColumn:{ xs:'1 / -1', sm:tipoPagamentoCartao === 'CreditoParcelado' ? 'span 6' : '1 / -1' } }}>
                  <ValorUnitarioPedido
                    value={valorCartao}
                    onChange={setValorCartao}
                    ariaLabel="Valor no cartão"
                    label="Valor no cartão"
                    size="medium"
                  />
                </Box>
                {tipoPagamentoCartao === 'CreditoParcelado' && (
                  <>
                    <Box sx={{ gridColumn:{ xs:'1 / -1', sm:'span 3' } }}>
                      <TextField
                        fullWidth
                        type="number"
                        label="Número de parcelas"
                        value={numeroParcelas}
                        onChange={event => setNumeroParcelas(event.target.value)}
                        inputProps={{ min:1, step:1, inputMode:'numeric' }}
                      />
                    </Box>
                    <Box sx={{ gridColumn:{ xs:'1 / -1', sm:'span 3' } }}>
                      <TextField
                        fullWidth
                        label="Valor da parcela"
                        value={formatCurrency(valorParcela)}
                        InputProps={{ readOnly:true }}
                      />
                    </Box>
                  </>
                )}
              </>
            )}
          </Box>
        </fieldset>
      </Paper>
      <Stack
        direction={{ xs:'column', sm:'row' }}
        spacing={1}
        alignItems={{ sm:'center' }}
        sx={{ width:'100%' }}
      >
        <Button
          disabled={saving}
          variant="outlined"
          startIcon={<ArrowBackRoundedIcon />}
          onClick={voltar}
        >
          Voltar
        </Button>
        <Box sx={{ flex:1, display:{ xs:'none', sm:'block' } }} />
        <Button disabled={saving} variant="outlined" onClick={() => void salvar(false)}>
          Salvar
        </Button>
        <Button disabled={saving} variant="contained" onClick={() => void salvar(true)}>
          Salvar e Sair
        </Button>
      </Stack>
    </Stack>
    <Dialog
      open={dialogClienteOpen}
      onClose={salvandoCliente ? undefined : () => setDialogClienteOpen(false)}
      maxWidth="sm"
      fullWidth
    >
      <form onSubmit={enviarFormularioCliente}>
        <DialogTitle>{clienteEmEdicaoId === null ? 'Cadastrar novo cliente' : 'Editar cliente'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt:1 }}>
            {erroDialogCliente && <Alert severity="error">{erroDialogCliente}</Alert>}
            <Box>
              <FormLabel htmlFor="cliente-modal-nome" sx={{ display:'block', mb:0.75 }}>Nome</FormLabel>
              <TextField
                id="cliente-modal-nome"
                value={nomeCliente}
                onChange={(event) => setNomeCliente(event.target.value)}
                required
                autoFocus
                fullWidth
              />
            </Box>
            <Box>
              <FormLabel htmlFor="cliente-modal-email" sx={{ display:'block', mb:0.75 }}>Email (opcional)</FormLabel>
              <TextField
                id="cliente-modal-email"
                type="email"
                value={emailCliente}
                onChange={(event) => setEmailCliente(event.target.value)}
                fullWidth
              />
            </Box>
            <Box>
              <FormLabel htmlFor="cliente-modal-apelido" sx={{ display:'block', mb:0.75 }}>
                Apelido interno (opcional)
              </FormLabel>
              <TextField
                id="cliente-modal-apelido"
                value={apelidoCliente}
                onChange={(event) => setApelidoCliente(event.target.value)}
                inputProps={{ maxLength: 100 }}
                fullWidth
              />
            </Box>
            <Box>
              <FormLabel htmlFor="cliente-modal-telefone" sx={{ display:'block', mb:0.75 }}>Telefone</FormLabel>
              <TextField
                id="cliente-modal-telefone"
                type="tel"
                value={telefoneCliente}
                onChange={(event) => setTelefoneCliente(formatarTelefone(event.target.value))}
                placeholder={TELEFONE_PADRAO}
                inputProps={{ inputMode:'tel', maxLength:16 }}
                required
                fullWidth
              />
            </Box>
            <Box>
              <FormLabel htmlFor="cliente-modal-endereco" sx={{ display:'block', mb:0.75 }}>Endereço para Entrega</FormLabel>
              <TextField
                id="cliente-modal-endereco"
                value={enderecoCliente}
                onChange={(event) => setEnderecoCliente(event.target.value)}
                fullWidth
              />
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px:3, pb:2.5 }}>
          <Button onClick={() => setDialogClienteOpen(false)} disabled={salvandoCliente} color="inherit">
            Cancelar
          </Button>
          <Button type="submit" variant="contained" disabled={salvandoCliente || !nomeCliente.trim() || !telefoneCliente.trim()}>
            {salvandoCliente ? 'Salvando...' : 'Salvar'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
    <Dialog
      open={confirmarEdicaoOpen}
      onClose={salvandoCliente ? undefined : () => setConfirmarEdicaoOpen(false)}
      maxWidth="xs"
      fullWidth
    >
      <DialogTitle>Confirmar atualização</DialogTitle>
      <DialogContent>
        <Typography color="text.secondary">Deseja atualizar os dados do cadastro do cliente?</Typography>
      </DialogContent>
      <DialogActions sx={{ px:3, pb:2.5 }}>
        <Button onClick={() => setConfirmarEdicaoOpen(false)} disabled={salvandoCliente} color="inherit">
          Cancelar
        </Button>
        <Button onClick={() => void salvarCliente()} disabled={salvandoCliente} variant="contained">
          {salvandoCliente ? 'Salvando...' : 'Confirmar'}
        </Button>
      </DialogActions>
    </Dialog>
    <Dialog
      open={confirmarTrocaClienteOpen}
      onClose={() => {
        setConfirmarTrocaClienteOpen(false);
        setClientePendente(null);
      }}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle>Confirmar troca de cliente</DialogTitle>
      <DialogContent>
        <Alert severity="warning">
          Trocar o cliente atualizará os dados de entrega. Os itens do pedido serão mantidos. Deseja continuar?
        </Alert>
      </DialogContent>
      <DialogActions sx={{ px:3, pb:2.5 }}>
        <Button
          onClick={() => {
            setConfirmarTrocaClienteOpen(false);
            setClientePendente(null);
          }}
          color="inherit"
        >
          Cancelar
        </Button>
        <Button onClick={confirmarTrocaCliente} variant="contained">
          Confirmar troca
        </Button>
      </DialogActions>
    </Dialog>
    <Dialog
      open={confirmarSaidaOpen}
      onClose={() => setConfirmarSaidaOpen(false)}
      maxWidth="xs"
      fullWidth
    >
      <DialogTitle>Alterações não salvas</DialogTitle>
      <DialogContent>
        <Alert severity="warning">Há alterações não salvas. Deseja sair sem salvar?</Alert>
      </DialogContent>
      <DialogActions sx={{ px:3, pb:2.5 }}>
        <Button onClick={() => navigate('/orcamentos')} color="inherit">
          Sair sem salvar
        </Button>
        <Button onClick={() => setConfirmarSaidaOpen(false)} variant="contained">
          Permanecer editando
        </Button>
      </DialogActions>
    </Dialog>
  </>;
}

export function OrcamentoDetalhePage() {
  const { id } = useParams();
  const [data,setData] = useState<Orcamento>();
  const [error,setError] = useState<string>();
  const load=()=>orcamentosService.obter(Number(id)).then(setData).catch(c=>setError(getApiErrorMessage(c)));
  useEffect(()=>{void load()},[id]);
  const mudar=async(status:string)=>{try{await orcamentosService.alterarStatus(Number(id),status);await load()}catch(c){setError(getApiErrorMessage(c))}};
  const subtotalOrcamento = data
    ? data.itens.reduce((sum, item) => sum + item.total, 0) +
      (data.tipoEntrega === 'Entrega' ? data.valorEntrega : 0)
    : 0;
  const descontoOrcamento = data
    ? Math.min(subtotalOrcamento, data.tipoDesconto === 'Percentual'
      ? subtotalOrcamento * data.valorDesconto / 100
      : data.valorDesconto)
    : 0;
  const imprimir=()=>{
    if(!data)return;
    if(!data.validadeDias){setError('Informe a validade antes de gerar o PDF.');return}
    const card=data.valorCartao!=null
      ? `${money(data.valorCartao)}${data.tipoPagamentoCartao === 'CreditoParcelado' && data.numeroParcelas
        ? ` em ${data.numeroParcelas}x de ${money(data.valorCartao / data.numeroParcelas)}`
        : ''}`
      : 'Sem cartão';
    const win=window.open('','_blank','width=900,height=700'); if(!win)return;
    const linhaEntrega = data.tipoEntrega === 'Entrega'
      ? `<tr><td colspan="3">Valor da entrega</td><td>${money(data.valorEntrega)}</td></tr>`
      : '';
    const subtotalImpressao = data.itens.reduce((sum, item) => sum + item.total, 0) +
      (data.tipoEntrega === 'Entrega' ? data.valorEntrega : 0);
    const descontoImpressao = Math.min(
      subtotalImpressao,
      data.tipoDesconto === 'Percentual'
        ? subtotalImpressao * data.valorDesconto / 100
        : data.valorDesconto,
    );
    const linhaDesconto = data.valorDesconto > 0
      ? `<tr><td colspan="3">Desconto</td><td>-${money(descontoImpressao)}</td></tr>`
      : '';
    win.document.write(`<html><head><title>Orçamento ${data.id}</title></head><body style="font-family:Arial;padding:32px"><h1>Mi Cakes</h1><h2>Orçamento #${data.id}</h2><p><b>Cliente:</b> ${data.cliente.nome}<br>${data.cliente.telefone}</p><table width="100%" border="1" cellspacing="0" cellpadding="8"><tr><th>Item</th><th>Qtd.</th><th>Valor</th><th>Total</th></tr>${data.itens.map(i=>`<tr><td>${i.descricao}</td><td>${i.quantidade}</td><td>${money(i.valorUnitario)}</td><td>${money(i.total)}</td></tr>`).join('')}${linhaEntrega}${linhaDesconto}</table><h3>Total: ${money(data.total)}</h3><p><b>Pix / Dinheiro:</b> ${money(data.valorVista)}<br><b>Cartão:</b> ${card}</p><p><b>Validade:</b> ${data.validadeDias} dias</p><p><b>Entrega:</b> ${data.tipoEntrega} ${data.enderecoEntrega??''}</p><p>${data.observacoes??''}</p></body></html>`);win.document.close();win.print();
  };
  if(error)return <Alert severity="error">{error}</Alert>; if(!data)return <LoadingState />;
  const criadoEm = new Date(data.dataCriacao);
  const criadoEmTexto = Number.isNaN(criadoEm.getTime())
    ? formatDate(data.dataCriacao)
    : new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(criadoEm);
  const validadeAte = data.validadeDias && !Number.isNaN(criadoEm.getTime())
    ? new Date(criadoEm.getTime())
    : undefined;
  if (validadeAte && data.validadeDias) validadeAte.setDate(validadeAte.getDate() + data.validadeDias);
  const validadeTexto = validadeAte && !Number.isNaN(validadeAte.getTime())
    ? new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short' }).format(validadeAte)
    : 'Sem validade';
  const tipoCartaoSelecionado = data.tipoPagamentoCartao ?? 'SemCartao';
  const opcoesCartao = [
    { valor: 'SemCartao', rotulo: 'Sem cartão' },
    { valor: 'Debito', rotulo: 'Débito' },
    { valor: 'CreditoAVista', rotulo: 'Crédito à Vista' },
    { valor: 'CreditoParcelado', rotulo: 'Crédito Parcelado' },
  ];
  return <>
    <Button component={Link} to="/orcamentos" startIcon={<ArrowBackRoundedIcon />} sx={{mb:2}}>Voltar</Button>
    <PageHeader
      title={`Orçamento #${data.id} — ${nomeClienteAdministrativo(data.cliente.nome, data.cliente.apelido)}`}
      action={<Stack direction="row" spacing={1}><Button variant="outlined" startIcon={<PrintRoundedIcon/>} onClick={imprimir}>PDF</Button><Button component={Link} to={`/orcamentos/${data.id}/editar`} variant="contained">Editar</Button></Stack>}
    />
    <Stack spacing={2}>
      <Paper sx={{p:{xs:2,sm:2.5}}}>
        <Stack direction={{xs:'column',sm:'row'}} spacing={{xs:1,sm:2}} alignItems={{sm:'center'}} useFlexGap flexWrap="wrap">
          <Chip label={data.status} color={statusColor(data.status)} />
          <Typography variant="body2"><b>Criado em:</b> {criadoEmTexto}</Typography>
          <Typography variant="body2"><b>Válido até:</b> {validadeTexto}</Typography>
          <Typography variant="body2"><b>Telefone:</b> {data.cliente.telefone}</Typography>
        </Stack>
      </Paper>

      <Paper sx={{p:{xs:2,sm:3},bgcolor:'action.hover'}}>
        <Stack direction="row" spacing={1} alignItems="center" sx={{mb:2}}>
          <PaymentsOutlinedIcon color="primary" />
          <Typography variant="h6" fontWeight={700}>Resumo do Orçamento</Typography>
        </Stack>
        <Stack spacing={1}>
          <Stack direction="row" justifyContent="space-between" spacing={2}><Typography>Itens do pedido</Typography><Typography textAlign="right">{money(data.itens.reduce((sum, item) => sum + item.total, 0))}</Typography></Stack>
          <Stack direction="row" justifyContent="space-between" spacing={2}><Typography>(+) Valor da entrega</Typography><Typography textAlign="right">{money(data.tipoEntrega === 'Entrega' ? data.valorEntrega : 0)}</Typography></Stack>
          <Stack direction="row" justifyContent="space-between" spacing={2}><Typography>(=) Subtotal</Typography><Typography textAlign="right">{money(subtotalOrcamento)}</Typography></Stack>
          {descontoOrcamento > 0 && <Stack direction="row" justifyContent="space-between" spacing={2}><Typography>(−) Desconto</Typography><Typography textAlign="right">−{money(descontoOrcamento)}</Typography></Stack>}
          <Divider />
          <Stack direction="row" justifyContent="space-between" spacing={2}>
            <Typography fontWeight={700}>Total do orçamento</Typography>
            <Typography fontWeight={700} variant="h6" color="primary.main" textAlign="right">{money(data.total)}</Typography>
          </Stack>
        </Stack>
      </Paper>

      <Paper sx={{p:{xs:1,sm:2},overflowX:'auto'}}>
        <Stack direction="row" spacing={1} alignItems="center" sx={{px:{xs:1,sm:0},py:1}}>
          <ShoppingCartOutlinedIcon color="primary" />
          <Typography variant="h6" fontWeight={700}>Itens do Pedido</Typography>
        </Stack>
        <Table sx={{minWidth:560}}>
          <TableHead><TableRow><TableCell>Descrição</TableCell><TableCell align="right">Qtd.</TableCell><TableCell align="right">Unitário</TableCell><TableCell align="right">Total</TableCell></TableRow></TableHead>
          <TableBody>{data.itens.map(i=><TableRow key={i.id}><TableCell sx={{whiteSpace:'normal',overflowWrap:'anywhere'}}>{i.descricao}</TableCell><TableCell align="right">{i.quantidade}</TableCell><TableCell align="right">{money(i.valorUnitario)}</TableCell><TableCell align="right">{money(i.total)}</TableCell></TableRow>)}</TableBody>
        </Table>
      </Paper>

      <Paper sx={{p:{xs:2,sm:3}}}>
        <Stack direction="row" spacing={1} alignItems="center" sx={{mb:2}}>
          <LocationOnOutlinedIcon color="primary" />
          <Typography variant="h6" fontWeight={700}>Entrega</Typography>
        </Stack>
        <Stack spacing={1}>
          <Typography><b>Tipo:</b> {data.tipoEntrega} <Box component="span" sx={{mx:1,color:'text.secondary'}}>·</Box><b>Data:</b> {data.dataEntrega ? formatDate(data.dataEntrega) : 'Não informada'} <Box component="span" sx={{mx:1,color:'text.secondary'}}>·</Box><b>Hora:</b> {data.horaEntrega?.slice(0,5) ?? 'Não informada'}</Typography>
          {data.tipoEntrega === 'Entrega' && <Typography sx={{overflowWrap:'anywhere'}}><b>Endereço:</b> {data.enderecoEntrega?.trim() || 'Não registrado'}</Typography>}
          {data.observacoes && <Typography sx={{overflowWrap:'anywhere'}}><b>Observações:</b> {data.observacoes}</Typography>}
        </Stack>
      </Paper>

      <Paper sx={{p:{xs:2,sm:3}}}>
        <Stack direction="row" spacing={1} alignItems="center" sx={{mb:2}}>
          <CreditCardOutlinedIcon color="primary" />
          <Typography variant="h6" fontWeight={700}>Forma de Pagamento</Typography>
        </Stack>
        <Stack spacing={1.5}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
            <Stack direction="row" spacing={1} alignItems="center">
              <CheckCircleRoundedIcon color="success" fontSize="small" />
              <Typography fontWeight={700}>Pix / Dinheiro</Typography>
            </Stack>
            <Typography fontWeight={700} textAlign="right">{money(data.valorVista)}</Typography>
          </Stack>
          <Divider />
          {tipoCartaoSelecionado === 'SemCartao'
            ? <Typography fontWeight={700}>Sem cartão</Typography>
            : <Stack spacing={1}>
              {opcoesCartao.map(opcao => {
                const selecionada = opcao.valor === tipoCartaoSelecionado;
                let valor = '—';
                if (selecionada && data.valorCartao != null) {
                  valor = money(data.valorCartao);
                  if (opcao.valor === 'CreditoParcelado' && data.numeroParcelas) {
                    valor += ` em ${data.numeroParcelas}x de ${money(data.valorCartao / data.numeroParcelas)}`;
                  }
                }
                return <Stack key={opcao.valor} direction="row" justifyContent="space-between" spacing={2}>
                  <Typography fontWeight={selecionada ? 700 : 400} color={selecionada ? 'text.primary' : 'text.secondary'}>{opcao.rotulo}</Typography>
                  <Typography fontWeight={selecionada ? 700 : 400} color={selecionada ? 'text.primary' : 'text.secondary'} textAlign="right">{valor}</Typography>
                </Stack>;
              })}
            </Stack>}
        </Stack>
      </Paper>

      {data.pedido&&<Alert severity="success">Pedido #{data.pedido.id} criado automaticamente. <Button component={Link} to={`/pedidos/${data.pedido.id}`}>Abrir ficha</Button></Alert>}
      <Stack direction={{xs:'column',sm:'row'}} spacing={1}>{['Enviado','Aprovado','Recusado','Vencido'].map(s=><Button key={s} variant={s==='Aprovado'?'contained':'outlined'} color={s==='Recusado'?'error':'primary'} onClick={()=>void mudar(s)}>{s}</Button>)}</Stack>
    </Stack>
  </>;
}

export function OrcamentosDashboardPage() {
  const [tab,setTab]=useState(0);
  const [dashboard,setDashboard]=useState<Awaited<ReturnType<typeof orcamentosService.dashboard>>>();
  const [weekStart,setWeekStart]=useState(()=>startOfWeek(new Date()));
  const [selectedDay,setSelectedDay]=useState(()=>new Date());
  const [error,setError]=useState<string>();
  useEffect(()=>{void orcamentosService.dashboard().then(setDashboard).catch(c=>setError(getApiErrorMessage(c)))},[]);
  if(error)return <Alert severity="error">{error}</Alert>;
  if(!dashboard)return <LoadingState />;

  const todayKey=dateKey(new Date());
  const weekDays=Array.from({length:7},(_,index)=>addDays(weekStart,index));
  const selectedKey=dateKey(selectedDay);
  const pedidosDaSemana=(()=>{
    const porId=new Map<number,PedidoDashboard>();
    dashboard.semana.forEach(dia=>dia.pedidos.forEach(pedido=>porId.set(pedido.id,pedido)));
    dashboard.pendencias.forEach(pedido=>porId.set(pedido.id,pedido));
    return [...porId.values()].filter(pedido=>pedido.dataEntrega);
  })();
  const pedidosPorDia=weekDays.map(date=>{
    const key=dateKey(date);
    const pedidos=pedidosDaSemana.filter(pedido=>pedido.dataEntrega?.slice(0,10)===key)
      .sort((a,b)=>(a.horaEntrega??'').localeCompare(b.horaEntrega??''));
    return {date,key,pedidos};
  });
  const pedidosVisiveis=pedidosPorDia.reduce((total,dia)=>total+dia.pedidos.length,0);
  const diaSelecionado=pedidosPorDia.find(dia=>dia.key===selectedKey) ?? pedidosPorDia[0];
  const outrosDias=pedidosPorDia.filter(dia=>dia.key!==diaSelecionado.key);

  const navegarSemana=(direcao:-1|1)=>{
    setWeekStart(current=>addDays(current,direcao*7));
    setSelectedDay(current=>addDays(current,direcao*7));
  };
  const irParaHoje=()=>{
    const hoje=new Date();
    setWeekStart(startOfWeek(hoje));
    setSelectedDay(hoje);
  };
  const formatarDataCurta=(date:Date)=>new Intl.DateTimeFormat('pt-BR',{day:'numeric',month:'long'}).format(date);
  const formatarDia=(date:Date)=>new Intl.DateTimeFormat('pt-BR',{weekday:'long'}).format(date);

  return <>
    <PageHeader title="Planner de produção" description="Acompanhe entregas e pedidos pendentes." />
    <Tabs value={tab} onChange={(_,v)=>setTab(v)} sx={{mb:1.5}}>
      <Tab label="Planner semanal"/>
      <Tab label="Próximos Pedidos"/>
    </Tabs>
    {tab===0 ? <>
      <Paper
        sx={{
          mb: 2,
          p: { xs: 1.5, sm: 2 },
          border: '1px solid #f0e7e0',
          borderRadius: 3,
        }}
      >
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr auto', lg: '1fr auto 1fr' },
            gridTemplateRows: { xs: 'auto auto', lg: 'auto' },
            alignItems: 'center',
            columnGap: { xs: 0.5, lg: 2 },
            rowGap: { xs: 1, lg: 0 },
          }}
        >
          <Button
            startIcon={<ChevronLeftRoundedIcon/>}
            onClick={()=>navegarSemana(-1)}
            aria-label="Semana anterior"
            sx={{gridColumn:{xs:'1',lg:'1'},gridRow:{xs:'2',lg:'1'},justifySelf:'start',minWidth:0,whiteSpace:'nowrap'}}
          >
            <Box component="span" sx={{display:{xs:'none',lg:'inline'}}}>Semana Anterior</Box>
            <Box component="span" sx={{display:{xs:'inline',lg:'none'}}}>Anterior</Box>
          </Button>
          <Typography
            variant="h6"
            textAlign="center"
            sx={{
              gridColumn: { xs: '1 / -1', lg: '2' },
              gridRow: { xs: '1', lg: '1' },
              fontSize: { xs: '0.85rem', lg: '1.15rem' },
              fontWeight: 700,
              whiteSpace: 'nowrap',
            }}
          >
            <Box component="span" sx={{display:{xs:'none',lg:'inline'}}}>
              {formatWeekRange(weekStart,addDays(weekStart,6))}
            </Box>
            <Box component="span" sx={{display:{xs:'inline',lg:'none'}}}>
              {formatWeekRangeCompact(weekStart,addDays(weekStart,6))}
            </Box>
            {' — '}{quantidadePedidos(pedidosVisiveis)}
          </Typography>
          <Stack
            direction="row"
            spacing={{xs:0.5,lg:1}}
            alignItems="center"
            sx={{gridColumn:{xs:'2',lg:'3'},gridRow:{xs:'2',lg:'1'},justifySelf:'end'}}
          >
            <Button
              variant="contained"
              onClick={irParaHoje}
              size="small"
              sx={{fontWeight:700,whiteSpace:'nowrap',minWidth:{xs:52,lg:64}}}
            >
              Hoje
            </Button>
            <Button
              endIcon={<ChevronRightRoundedIcon/>}
              onClick={()=>navegarSemana(1)}
              aria-label="Próxima semana"
              sx={{minWidth:0,whiteSpace:'nowrap',px:{xs:0.75,lg:2}}}
            >
              <Box component="span" sx={{display:{xs:'none',lg:'inline'}}}>Próxima Semana</Box>
              <Box component="span" sx={{display:{xs:'inline',lg:'none'}}}>Próxima</Box>
            </Button>
          </Stack>
        </Box>
      </Paper>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 7fr) minmax(0, 5fr)' },
          gap: { xs: 2, md: 2.5 },
          alignItems: 'stretch',
        }}
      >
        <Box sx={{display:'flex',minWidth:0}}>
          <Fade in key={diaSelecionado.key} timeout={220} style={{width:'100%',height:'100%'}}>
            <Card
              variant="outlined"
              elevation={0}
              sx={{
                minHeight: 220,
                width: '100%',
                height: '100%',
                borderColor: diaSelecionado.key===todayKey?'#e7b6c6':'#f0e7e0',
                borderRadius: 3,
                boxShadow: diaSelecionado.key===todayKey?'0 4px 18px rgba(183, 91, 125, 0.10)':'none',
                transition:'box-shadow 220ms ease, border-color 220ms ease',
              }}
            >
              <CardContent sx={{p:{xs:2,sm:3},'&:last-child':{pb:{xs:2,sm:3}}}}>
                <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1} sx={{mb:2}}>
                  <Box>
                    <Typography variant="h5" fontWeight={800} sx={{textTransform:'capitalize'}}>
                      {formatarDia(diaSelecionado.date)}
                    </Typography>
                    <Typography color="text.secondary">{formatarDataCurta(diaSelecionado.date)}</Typography>
                  </Box>
                  <Stack direction="row" spacing={1} alignItems="center">
                    {diaSelecionado.key===todayKey&&<Chip size="small" label="Hoje" color="primary" variant="outlined"/>}
                    <Chip size="small" label={quantidadePedidos(diaSelecionado.pedidos.length)}/>
                  </Stack>
                </Stack>
                {diaSelecionado.pedidos.length===0
                  ? <Typography color="text.secondary" sx={{py:3,textAlign:'center'}}>Nenhum pedido programado para este dia.</Typography>
                  : <Stack spacing={1.5}>
                    {diaSelecionado.pedidos.map(pedido=>
                      <CardActionArea
                        key={pedido.id}
                        component={Link}
                        to={`/pedidos/${pedido.id}`}
                        sx={{
                          bgcolor:pedido.atrasado?'#fff8f8':'#fff',
                          borderRadius:2,
                          transition:'background-color 180ms ease',
                          '&:hover':{bgcolor:pedido.atrasado?'#fff0f0':'#fff9fb'},
                        }}
                      >
                        <Box sx={{p:{xs:1.75,sm:2.25}}}>
                          <Stack direction={{xs:'column',sm:'row'}} justifyContent="space-between" alignItems={{xs:'flex-start',sm:'center'}} spacing={1}>
                            <Box>
                              <Typography fontWeight={750}>{pedido.clienteNome||`Pedido #${pedido.id}`}</Typography>
                              <Typography variant="body2" color="text.secondary">
                                {pedido.horaEntrega?`Entrega às ${pedido.horaEntrega.slice(0,5)}`:'Horário não informado'}
                                {pedido.tipoEntrega?` · ${pedido.tipoEntrega}`:''}
                              </Typography>
                            </Box>
                            <Chip size="small" label={pedido.statusProducao} color={statusPedidoColor(pedido)}/>
                          </Stack>
                        </Box>
                      </CardActionArea>
                    )}
                  </Stack>}
              </CardContent>
            </Card>
          </Fade>
        </Box>
        <Box sx={{display:'flex',minWidth:0}}>
          <Stack spacing={1.5} sx={{width:'100%',height:'100%',justifyContent:'space-between'}}>
            {outrosDias.map(dia=>{
              const hoje=dia.key===todayKey;
              return <Card
                key={dia.key}
                variant="outlined"
                sx={{
                  borderColor:hoje?'#e7b6c6':'#f0e7e0',
                  borderRadius:2.5,
                  bgcolor:hoje?'#fff9fb':'background.paper',
                  transition:'transform 180ms ease, box-shadow 180ms ease, border-color 180ms ease',
                  '&:hover':{transform:'translateX(3px)',boxShadow:1,borderColor:'primary.light'},
                }}
              >
                <CardActionArea onClick={()=>setSelectedDay(dia.date)} sx={{p:{xs:1.75,sm:2}}}>
                  <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
                    <Box>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Typography fontWeight={750} sx={{textTransform:'capitalize'}}>{formatarDia(dia.date)}</Typography>
                        {hoje&&<Chip size="small" label="Hoje" color="primary" variant="outlined"/>}
                      </Stack>
                      <Typography variant="body2" color="text.secondary">{formatarDataCurta(dia.date)}</Typography>
                    </Box>
                    <Typography variant="body2" fontWeight={700} color="text.secondary" sx={{whiteSpace:'nowrap'}}>
                      {quantidadePedidos(dia.pedidos.length)}
                    </Typography>
                  </Stack>
                </CardActionArea>
              </Card>;
            })}
          </Stack>
        </Box>
      </Box>
    </> :
      <>
        <Paper sx={{p:2,mb:2,border:'1px solid #f0e7e0',borderRadius:3}}>
          <Typography fontWeight={700}>Pedidos nos próximos dias: {dashboard.pendencias.length}</Typography>
        </Paper>
        <Paper sx={{border:'1px solid #f0e7e0',borderRadius:3}}>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{display:{xs:'block',sm:'none'},px:2,pt:1.5}}
          >
            Deslize a tabela para ver todas as colunas.
          </Typography>
          <Box role="region" aria-label="Tabela de próximos pedidos" tabIndex={0} sx={{overflowX:'auto',WebkitOverflowScrolling:'touch'}}>
          <Table sx={{minWidth:520}}><TableHead><TableRow><TableCell>Cliente</TableCell><TableCell>Entrega</TableCell><TableCell>Status</TableCell></TableRow></TableHead>
            <TableBody>{dashboard.pendencias.map(p=><TableRow key={p.id} sx={p.atrasado?{bgcolor:'#fff5f5'}:{}}>
              <TableCell><Button component={Link} to={`/pedidos/${p.id}`}>{p.clienteNome}</Button></TableCell>
              <TableCell>{p.dataEntrega?new Date(`${p.dataEntrega.slice(0,10)}T12:00:00`).toLocaleDateString('pt-BR'):'-'}</TableCell>
              <TableCell><Chip size="small" label={p.statusProducao} color={statusPedidoColor(p)} /></TableCell>
            </TableRow>)}
            {dashboard.pendencias.length===0&&<TableRow><TableCell colSpan={3}><Typography color="text.secondary" textAlign="center" sx={{py:2}}>Nenhum pedido agendado para os próximos dias 🎉</Typography></TableCell></TableRow>}
            </TableBody>
          </Table>
          </Box>
        </Paper>
      </>}
  </>;
}

export function PedidoFichaPage() {
  const { id }=useParams();
  const [pedido,setPedido]=useState<Awaited<ReturnType<typeof orcamentosService.obterPedido>>>();
  const [orcamento,setOrcamento]=useState<Orcamento>();
  const [observacoes,setObservacoes]=useState('');
  const [status,setStatus]=useState('Aguardando produção');
  const [error,setError]=useState<string>();
  const load=async()=>{try{const p=await orcamentosService.obterPedido(Number(id));setPedido(p);setStatus(p.statusProducao);setObservacoes(p.observacoesProducao??'');setOrcamento(await orcamentosService.obter(p.orcamentoId));}catch(c){setError(getApiErrorMessage(c))}};
  useEffect(()=>{void load()},[id]);
  const salvar=async()=>{if(!pedido)return;try{await orcamentosService.alterarStatusPedido(pedido.id,status,observacoes);await load()}catch(c){setError(getApiErrorMessage(c))}};
  if(error)return <Alert severity="error">{error}</Alert>;
  if(!pedido||!orcamento)return <LoadingState />;
  return <>
    <Button component={Link} to="/planner" startIcon={<ArrowBackRoundedIcon />} sx={{mb:2}}>Voltar ao planner</Button>
    <PageHeader title={`Ficha de produção — Pedido #${pedido.id}`} description={`Orçamento #${orcamento.id} • ${orcamento.cliente.nome}`} />
    <Stack spacing={2}>
      <Paper sx={{p:3}}><Typography><b>Entrega:</b> {orcamento.tipoEntrega} {orcamento.dataEntrega?`— ${new Date(orcamento.dataEntrega).toLocaleDateString('pt-BR')}`:''}</Typography>{orcamento.enderecoEntrega&&<Typography><b>Endereço:</b> {orcamento.enderecoEntrega}</Typography>}</Paper>
      <Paper sx={{p:2,overflowX:'auto'}}><Typography variant="h6" sx={{mb:1}}>Itens e produção</Typography>
        <Table><TableHead><TableRow><TableCell>Item</TableCell><TableCell>Quantidade</TableCell></TableRow></TableHead><TableBody>{orcamento.itens.map(i=><TableRow key={i.id}><TableCell>{i.descricao}</TableCell><TableCell>{i.quantidade}</TableCell></TableRow>)}</TableBody></Table>
      </Paper>
      <Paper sx={{p:3}}><Grid container spacing={2}>
        <Grid xs={12}><TextField select fullWidth label="Status da produção" value={status} onChange={e=>setStatus(e.target.value)}>{['Aguardando produção','Em produção','Produzido','Entregue / Retirado'].map(s=><MenuItem key={s} value={s}>{s}</MenuItem>)}</TextField></Grid>
        <Grid xs={12}><TextField fullWidth multiline rows={3} label="Observações de produção" value={observacoes} onChange={e=>setObservacoes(e.target.value)} /></Grid>
        <Grid xs={12}><Stack direction="row" justifyContent="flex-end"><Button variant="contained" onClick={()=>void salvar()}>Salvar produção</Button></Stack></Grid>
      </Grid></Paper>
    </Stack>
  </>;
}
