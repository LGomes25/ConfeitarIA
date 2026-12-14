import { useEffect, useState } from 'react';
import { Alert, Button, Chip, Grid, MenuItem, Paper, Stack, Tab, Tabs, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography, Card, CardContent } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import PrintRoundedIcon from '@mui/icons-material/PrintRounded';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { PageHeader } from '../../components/common/PageHeader';
import { LoadingState, EmptyState } from '../../components/feedback/AsyncStates';
import { getApiErrorMessage } from '../../services/api';
import { orcamentosService } from '../../services/orcamentosService';
import { fase4Service } from '../../services/fase4Service';
import type { ClienteOrcamento, Orcamento, OrcamentoRequest, ItemOrcamentoRequest } from '../../types/orcamento.types';
import type { Produto } from '../../types/produto.types';

const money = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
const statusColor = (status: string): 'default' | 'info' | 'success' | 'warning' | 'error' =>
  status === 'Aprovado' ? 'success' : status === 'Enviado' ? 'info' : status === 'Recusado' ? 'error' : status === 'Vencido' ? 'warning' : 'default';

export function OrcamentosListaPage() {
  const [data, setData] = useState<Orcamento[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [error, setError] = useState<string>();
  useEffect(() => {
    setLoading(true);
    orcamentosService.listar(status || undefined).then(setData).catch(c => setError(getApiErrorMessage(c))).finally(() => setLoading(false));
  }, [status]);
  return <>
    <PageHeader title="Orcamentos" description="Crie, envie e acompanhe propostas comerciais."
      action={<Button component={Link} to="/orcamentos/novo" variant="contained" startIcon={<AddRoundedIcon />}>Novo orcamento</Button>} />
    {error && <Alert severity="error">{error}</Alert>}
    <TextField select size="small" label="Status" value={status} onChange={e => setStatus(e.target.value)} sx={{ mb: 2, minWidth: 180 }}>
      <MenuItem value="">Todos</MenuItem>{['Rascunho','Enviado','Aprovado','Recusado','Vencido'].map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
    </TextField>
    {loading ? <LoadingState /> : data.length === 0 ? <EmptyState>Nenhum orçamento</EmptyState> :
      <Paper sx={{ overflowX: 'auto' }}><Table><TableHead><TableRow><TableCell>Cliente</TableCell><TableCell>Status</TableCell><TableCell>Total</TableCell><TableCell align="right">Ações</TableCell></TableRow></TableHead>
        <TableBody>{data.map(o => <TableRow key={o.id}><TableCell>{o.cliente.nome}</TableCell><TableCell><Chip size="small" label={o.status} color={statusColor(o.status)} /></TableCell><TableCell>{money(o.total)}</TableCell><TableCell align="right"><Button component={Link} to={`/orcamentos/${o.id}`} size="small">Visualizar</Button></TableCell></TableRow>)}</TableBody></Table></Paper>}
  </>;
}

export function OrcamentoFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [clientes, setClientes] = useState<ClienteOrcamento[]>([]);
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [clienteId, setClienteId] = useState<number | ''>('');
  const [novoNome, setNovoNome] = useState('');
  const [novoTelefone, setNovoTelefone] = useState('');
  const [novoEndereco, setNovoEndereco] = useState('');
  const [observacoes, setObservacoes] = useState('');
  const [tipoEntrega, setTipoEntrega] = useState('Retirada');
  const [enderecoEntrega, setEnderecoEntrega] = useState('');
  const [dataEntrega, setDataEntrega] = useState('');
  const [horaEntrega, setHoraEntrega] = useState('');
  const [validade, setValidade] = useState('10');
  const [valorVista, setValorVista] = useState('0');
  const [valorCartao, setValorCartao] = useState('');
  const [itens, setItens] = useState<ItemOrcamentoRequest[]>([]);
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    orcamentosService.listarClientes().then(setClientes).catch(c => setError(getApiErrorMessage(c)));
    fase4Service.listarProdutos({ status: 'ativos' }).then(setProdutos).catch(() => setProdutos([]));
  }, []);
  useEffect(() => {
    if (!id) return;
    orcamentosService.obter(Number(id)).then(o => {
      setClienteId(o.cliente.id); setObservacoes(o.observacoes ?? ''); setTipoEntrega(o.tipoEntrega);
      setEnderecoEntrega(o.enderecoEntrega ?? ''); setDataEntrega(o.dataEntrega?.substring(0,10) ?? '');
      setHoraEntrega(o.horaEntrega?.substring(0,5) ?? ''); setValidade(o.validadeDias?.toString() ?? '');
      setValorVista(String(o.valorVista)); setValorCartao(o.valorCartao?.toString() ?? '');
      setItens(o.itens.map(i => ({ tipoReferencia:i.tipoReferencia, produtoId:i.produtoId ?? undefined,
        receitaId:i.receitaId ?? undefined, componenteId:i.componenteId ?? undefined, descricao:i.descricao, quantidade:i.quantidade, valorUnitario:i.valorUnitario })));
    }).catch(c => setError(getApiErrorMessage(c)));
  }, [id]);

  const addProduto = (produtoId: number) => {
    const p = produtos.find(x => x.id === produtoId);
    if (p) setItens(c => [...c, { tipoReferencia:'Produto', produtoId, descricao:p.nomePublico, quantidade:1, valorUnitario:0 }]);
  };
  const salvar = async (status: 'Rascunho'|'Enviado') => {
    setSaving(true); setError(undefined);
    try {
      let finalClienteId = typeof clienteId === 'number' ? clienteId : undefined;
      if (!finalClienteId) {
        if (!novoNome.trim() || !novoTelefone.trim()) throw new Error('Selecione ou cadastre um cliente antes de montar os itens.');
        const cliente = await orcamentosService.criarCliente({ nome:novoNome, telefone:novoTelefone, endereco:novoEndereco || undefined });
        finalClienteId = cliente.id;
      }
      if (status === 'Enviado' && !validade.trim()) throw new Error('Informe a validade antes de enviar o orçamento.');
      if (tipoEntrega === 'Entrega' && !enderecoEntrega.trim()) throw new Error('Informe o endereço de entrega.');
      const payload: OrcamentoRequest = { clienteId:finalClienteId, observacoes, tipoEntrega, enderecoEntrega:enderecoEntrega || undefined,
        dataEntrega:dataEntrega || undefined, horaEntrega:horaEntrega || undefined, validadeDias:validade.trim()?Number(validade):undefined,
        valorVista:Number(valorVista), valorCartao:valorCartao===''?undefined:Number(valorCartao), itens };
      const result = await orcamentosService.salvar(payload, id ? Number(id) : undefined);
      if (status === 'Enviado') await orcamentosService.alterarStatus(result.id, 'Enviado');
      navigate(`/orcamentos/${result.id}`);
    } catch(c) { setError(c instanceof Error ? c.message : getApiErrorMessage(c)); }
    finally { setSaving(false); }
  };
  const total = itens.reduce((sum, i) => sum + i.quantidade*i.valorUnitario, 0);
  return <>
    <Button component={Link} to="/orcamentos" startIcon={<ArrowBackRoundedIcon />} sx={{ mb:2 }}>Voltar</Button>
    <PageHeader title={id?'Editar orçamento':'Novo orçamento'} description="Salve ou selecione o cliente antes dos itens." />
    {error && <Alert severity="error" sx={{ mb:2 }}>{error}</Alert>}
    <Stack spacing={3}>
      <Paper sx={{ p:3 }}><Typography variant="h6" sx={{ mb:2 }}>1. Cliente</Typography>
        <Grid container spacing={2}>
          <Grid xs={12}><TextField select fullWidth label="Cliente existente" value={clienteId} onChange={e=>setClienteId(e.target.value===''?'':Number(e.target.value))}>
            <MenuItem value="">Cadastrar novo cliente</MenuItem>{clientes.map(c=><MenuItem key={c.id} value={c.id}>{c.nome} - {c.telefone}</MenuItem>)}</TextField></Grid>
          {clienteId=== '' && <>
            <Grid xs={12}><TextField fullWidth label="Nome" value={novoNome} onChange={e=>setNovoNome(e.target.value)} /></Grid>
            <Grid xs={12}><TextField fullWidth label="Telefone" value={novoTelefone} onChange={e=>setNovoTelefone(e.target.value)} /></Grid>
            <Grid xs={12}><TextField fullWidth label="Endereço" value={novoEndereco} onChange={e=>setNovoEndereco(e.target.value)} /></Grid>
          </>}
        </Grid>
      </Paper>
      <Paper sx={{ p:3 }}><Typography variant="h6" sx={{ mb:2 }}>2. Itens</Typography>
        <Stack direction={{xs:'column',sm:'row'}} spacing={1} sx={{ mb:2 }}>
          <TextField select size="small" label="Adicionar produto" value="" onChange={e=>addProduto(Number(e.target.value))} sx={{ minWidth:220 }}>{produtos.map(p=><MenuItem key={p.id} value={p.id}>{p.nomePublico}</MenuItem>)}</TextField>
          <Button variant="outlined" onClick={()=>setItens(c=>[...c,{tipoReferencia:'Extra',descricao:'',quantidade:1,valorUnitario:0}])}>Adicionar item extra</Button>
        </Stack>
        {itens.map((item,index)=><Grid container spacing={1} key={index} sx={{ mb:1 }}>
          <Grid xs={12}><TextField fullWidth size="small" label="Descrição" value={item.descricao} onChange={e=>setItens(c=>c.map((x,i)=>i===index?{...x,descricao:e.target.value}:x))}/></Grid>
          <Grid xs={6}><TextField fullWidth size="small" type="number" label="Qtd." value={item.quantidade} onChange={e=>setItens(c=>c.map((x,i)=>i===index?{...x,quantidade:Number(e.target.value)}:x))}/></Grid>
          <Grid xs={6}><TextField fullWidth size="small" type="number" label="Valor" value={item.valorUnitario} onChange={e=>setItens(c=>c.map((x,i)=>i===index?{...x,valorUnitario:Number(e.target.value)}:x))}/></Grid>
          <Grid xs={12}><Button color="error" onClick={()=>setItens(c=>c.filter((_,i)=>i!==index))}>Remover</Button></Grid>
        </Grid>)}
        <Typography align="right" fontWeight={800}>Total: {money(total)}</Typography>
      </Paper>
      <Paper sx={{ p:3 }}><Typography variant="h6" sx={{ mb:2 }}>3. Entrega</Typography>
        <Grid container spacing={2}>
          <Grid xs={12}><TextField select fullWidth label="Tipo" value={tipoEntrega} onChange={e=>setTipoEntrega(e.target.value)}><MenuItem value="Retirada">Retirada</MenuItem><MenuItem value="Entrega">Entrega</MenuItem></TextField></Grid>
          <Grid xs={6}><TextField fullWidth type="date" label="Data" value={dataEntrega} onChange={e=>setDataEntrega(e.target.value)} InputLabelProps={{shrink:true}} /></Grid>
          <Grid xs={6}><TextField fullWidth type="time" label="Hora" value={horaEntrega} onChange={e=>setHoraEntrega(e.target.value)} InputLabelProps={{shrink:true}} /></Grid>
          <Grid xs={12}><TextField fullWidth label="Endereço" value={enderecoEntrega} onChange={e=>setEnderecoEntrega(e.target.value)} /></Grid>
          <Grid xs={12}><TextField fullWidth multiline rows={3} label="Observações" value={observacoes} onChange={e=>setObservacoes(e.target.value)} /></Grid>
        </Grid>
      </Paper>
      <Paper sx={{ p:3 }}><Typography variant="h6" sx={{ mb:2 }}>4. Pagamento e validade</Typography>
        <Grid container spacing={2}>
          <Grid xs={12}><TextField fullWidth type="number" label="Valor à vista" value={valorVista} onChange={e=>setValorVista(e.target.value)} /></Grid>
          <Grid xs={12}><TextField fullWidth type="number" label="Valor no cartão" value={valorCartao} onChange={e=>setValorCartao(e.target.value)} /></Grid>
          <Grid xs={12}><TextField select fullWidth label="Validade" value={validade} onChange={e=>setValidade(e.target.value)}><MenuItem value="">Sem validade</MenuItem>{['7','10','15','30'].map(v=><MenuItem key={v} value={v}>{v} dias</MenuItem>)}</TextField></Grid>
        </Grid>
        <Stack direction={{xs:'column',sm:'row'}} spacing={1} justifyContent="flex-end" sx={{ mt:3 }}>
          <Button disabled={saving} variant="outlined" onClick={()=>void salvar('Rascunho')}>Salvar rascunho</Button>
          <Button disabled={saving} variant="contained" onClick={()=>void salvar('Enviado')}>Salvar e enviar</Button>
        </Stack>
      </Paper>
    </Stack>
  </>;
}

export function OrcamentoDetalhePage() {
  const { id } = useParams();
  const [data,setData] = useState<Orcamento>();
  const [error,setError] = useState<string>();
  const load=()=>orcamentosService.obter(Number(id)).then(setData).catch(c=>setError(getApiErrorMessage(c)));
  useEffect(()=>{void load()},[id]);
  const mudar=async(status:string)=>{try{await orcamentosService.alterarStatus(Number(id),status);await load()}catch(c){setError(getApiErrorMessage(c))}};
  const imprimir=()=>{
    if(!data)return;
    if(!data.validadeDias){setError('Informe a validade antes de gerar o PDF.');return}
    const card=data.valorCartao!=null?money(data.valorCartao):'Para pagamentos com cartão de crédito, consultar taxas.';
    const win=window.open('','_blank','width=900,height=700'); if(!win)return;
    win.document.write(`<html><head><title>Orçamento ${data.id}</title></head><body style="font-family:Arial;padding:32px"><h1>Mi Cakes</h1><h2>Orçamento #${data.id}</h2><p><b>Cliente:</b> ${data.cliente.nome}<br>${data.cliente.telefone}</p><table width="100%" border="1" cellspacing="0" cellpadding="8"><tr><th>Item</th><th>Qtd.</th><th>Valor</th><th>Total</th></tr>${data.itens.map(i=>`<tr><td>${i.descricao}</td><td>${i.quantidade}</td><td>${money(i.valorUnitario)}</td><td>${money(i.total)}</td></tr>`).join('')}</table><h3>Total: ${money(data.total)}</h3><p><b>À vista:</b> ${money(data.valorVista)}<br><b>Cartão:</b> ${card}</p><p><b>Validade:</b> ${data.validadeDias} dias</p><p><b>Entrega:</b> ${data.tipoEntrega} ${data.enderecoEntrega??''}</p><p>${data.observacoes??''}</p></body></html>`);win.document.close();win.print();
  };
  if(error)return <Alert severity="error">{error}</Alert>; if(!data)return <LoadingState />;
  return <>
    <Button component={Link} to="/orcamentos" startIcon={<ArrowBackRoundedIcon />} sx={{mb:2}}>Voltar</Button>
    <PageHeader title={`Orçamento #${data.id}`} description={data.cliente.nome} action={<Stack direction="row" spacing={1}><Button variant="outlined" startIcon={<PrintRoundedIcon/>} onClick={imprimir}>PDF</Button><Button component={Link} to={`/orcamentos/${data.id}/editar`} variant="contained">Editar</Button></Stack>} />
    <Stack spacing={2}>
      <Paper sx={{p:3}}><Chip label={data.status} color={statusColor(data.status)} /><Typography sx={{mt:2}}><b>Cliente:</b> {data.cliente.nome} - {data.cliente.telefone}</Typography><Typography><b>Entrega:</b> {data.tipoEntrega}</Typography></Paper>
      <Paper sx={{p:2,overflowX:'auto'}}><Table><TableHead><TableRow><TableCell>Item</TableCell><TableCell>Qtd.</TableCell><TableCell>Unitário</TableCell><TableCell>Total</TableCell></TableRow></TableHead><TableBody>{data.itens.map(i=><TableRow key={i.id}><TableCell>{i.descricao}</TableCell><TableCell>{i.quantidade}</TableCell><TableCell>{money(i.valorUnitario)}</TableCell><TableCell>{money(i.total)}</TableCell></TableRow>)}</TableBody></Table></Paper>
      <Grid container spacing={2}><Grid xs={12}><Card><CardContent><Typography>À vista</Typography><Typography variant="h5">{money(data.valorVista)}</Typography></CardContent></Card></Grid><Grid xs={12}><Card><CardContent><Typography>Cartão</Typography><Typography variant="h6">{data.valorCartao!=null?money(data.valorCartao):'Consultar taxas'}</Typography></CardContent></Card></Grid></Grid>
      <Stack direction={{xs:'column',sm:'row'}} spacing={1}>{['Enviado','Aprovado','Recusado','Vencido'].map(s=><Button key={s} variant={s==='Aprovado'?'contained':'outlined'} color={s==='Recusado'?'error':'primary'} onClick={()=>void mudar(s)}>{s}</Button>)}</Stack>
      {data.pedido&&<Alert severity="success">Pedido #{data.pedido.id} criado automaticamente. <Button component={Link} to={`/pedidos/${data.pedido.id}`}>Abrir ficha</Button></Alert>}
    </Stack>
  </>;
}

export function OrcamentosDashboardPage() {
  const [tab,setTab]=useState(0);
  const [dashboard,setDashboard]=useState<Awaited<ReturnType<typeof orcamentosService.dashboard>>>();
  const [error,setError]=useState<string>();
  useEffect(()=>{void orcamentosService.dashboard().then(setDashboard).catch(c=>setError(getApiErrorMessage(c)))},[]);
  if(error)return <Alert severity="error">{error}</Alert>;
  if(!dashboard)return <LoadingState />;
  return <>
    <PageHeader title="Planner de produção" description="Acompanhe entregas e pedidos pendentes." />
    <Tabs value={tab} onChange={(_,v)=>setTab(v)} sx={{mb:2}}><Tab label="Planner semanal"/><Tab label="Pendências"/></Tabs>
    {tab===0 ? <Grid container spacing={2}>{dashboard.semana.map(dia=>(
      <Grid xs={12} sm={6} md={4} lg={3} key={dia.data}><Card sx={{height:'100%'}}>
        <CardContent><Typography fontWeight={800}>{new Date(dia.data+'T12:00:00').toLocaleDateString('pt-BR',{weekday:'short',day:'2-digit',month:'2-digit'})}</Typography>
          {dia.pedidos.length===0?<Typography variant="caption" color="text.secondary">Sem pedidos</Typography>:dia.pedidos.map(p=>
            <Alert key={p.id} severity={p.atrasado?'error':'info'} sx={{mt:1,cursor:'pointer'}} onClick={()=>window.location.assign(`/pedidos/${p.id}`)}>
              <b>{p.clienteNome}</b><br/>{p.statusProducao}
            </Alert>)}</CardContent>
      </Card></Grid>
    ))}</Grid> :
      <Paper sx={{overflowX:'auto'}}><Table><TableHead><TableRow><TableCell>Cliente</TableCell><TableCell>Entrega</TableCell><TableCell>Status</TableCell></TableRow></TableHead>
        <TableBody>{dashboard.pendencias.map(p=><TableRow key={p.id} sx={p.atrasado?{bgcolor:'#ffebee'}:{}}>
          <TableCell><Button component={Link} to={`/pedidos/${p.id}`}>{p.clienteNome}</Button></TableCell>
          <TableCell>{p.dataEntrega?new Date(p.dataEntrega).toLocaleDateString('pt-BR'):'-'}</TableCell>
          <TableCell><Chip size="small" label={p.statusProducao} color={p.atrasado?'error':'default'} /></TableCell>
        </TableRow>)}</TableBody></Table></Paper>}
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
    <Button component={Link} to="/orcamentos/dashboard" startIcon={<ArrowBackRoundedIcon />} sx={{mb:2}}>Voltar ao planner</Button>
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
