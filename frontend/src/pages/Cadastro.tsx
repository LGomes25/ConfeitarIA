import { useEffect, useState, type FormEvent } from 'react';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Container,
  FormControlLabel,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import { Header } from '../components/layout/Header';
import { useAuth } from '../context/AuthContext';
import { getApiErrorMessage } from '../services/api';
import {
  cadastrar,
  definirSenhaSemSenha,
  solicitarCodigoDefinicaoSenha,
  type CadastroResultado,
} from '../services/auth.service';

export function Cadastro() {
  const navigate = useNavigate();
  const { entrar } = useAuth();
  const [nomeApelido, setNomeApelido] = useState('');
  const [email, setEmail] = useState('');
  const [telefone, setTelefone] = useState('');
  const [senha, setSenha] = useState('');
  const [notificarPorEmail, setNotificarPorEmail] = useState(true);
  const [notificarPorWhatsApp, setNotificarPorWhatsApp] = useState(true);
  const [erro, setErro] = useState('');
  const [mensagemCadastro, setMensagemCadastro] = useState('');
  const [mensagemSenhaDefinida, setMensagemSenhaDefinida] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [solicitandoCodigo, setSolicitandoCodigo] = useState(false);
  const [salvandoSenha, setSalvandoSenha] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [resultadoConta, setResultadoConta] = useState<CadastroResultado | null>(null);
  const [codigoEnviado, setCodigoEnviado] = useState(false);
  const [codigoDemo, setCodigoDemo] = useState<string | null>(null);
  const [codigo, setCodigo] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmacaoNovaSenha, setConfirmacaoNovaSenha] = useState('');
  const [senhaDefinida, setSenhaDefinida] = useState(false);
  const [destinoRedirecionamento, setDestinoRedirecionamento] = useState<string | null>(null);

  useEffect(() => {
    if (!destinoRedirecionamento) return undefined;
    const timer = window.setTimeout(
      () => navigate(destinoRedirecionamento, { replace: true }),
      1600,
    );
    return () => window.clearTimeout(timer);
  }, [destinoRedirecionamento, navigate]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErro('');
    setResultadoConta(null);
    setCodigoEnviado(false);
    setSenhaDefinida(false);

    if (!email.trim() && !telefone.trim()) {
      setErro('Informe pelo menos um contato: e-mail ou telefone.');
      return;
    }

    if (senha.length < 6 || !/\d/.test(senha)) {
      setErro('A senha deve ter pelo menos 6 caracteres e incluir um número.');
      return;
    }
    setEnviando(true);
    try {
      const resultado = await cadastrar({
        nomeApelido,
        email: email.trim() || null,
        telefone,
        senha,
        notificarPorEmail,
        notificarPorWhatsApp,
      });
      if (resultado.contaExistente) {
        setResultadoConta(resultado);
        return;
      }
      setMensagemCadastro(resultado.mensagem);
      setEnviado(true);
    } catch (error) {
      setErro(getApiErrorMessage(error));
    } finally {
      setEnviando(false);
    }
  }

  async function solicitarCodigoParaDefinirSenha() {
    const identificador = resultadoConta?.valorIdentificado;
    if (!identificador) {
      setErro('Não foi possível identificar o contato cadastrado. Tente novamente.');
      return;
    }

    setErro('');
    setCodigoDemo(null);
    setSolicitandoCodigo(true);
    try {
      const resposta = await solicitarCodigoDefinicaoSenha(identificador);
      setCodigoDemo(resposta.codigoDemo ?? null);
      setCodigoEnviado(true);
    } catch (error) {
      setErro(getApiErrorMessage(error));
    } finally {
      setSolicitandoCodigo(false);
    }
  }

  async function definirSenha(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErro('');

    if (novaSenha.length < 6 || !/\d/.test(novaSenha) || !/[a-z]/.test(novaSenha)) {
      setErro('A senha deve ter pelo menos 6 caracteres, uma letra minúscula e um número.');
      return;
    }
    if (novaSenha !== confirmacaoNovaSenha) {
      setErro('As senhas não conferem.');
      return;
    }

    const identificador = resultadoConta?.valorIdentificado;
    const campoIdentificado = resultadoConta?.campoIdentificado;
    if (!identificador || !campoIdentificado) {
      setErro('Não foi possível identificar sua conta. Inicie o cadastro novamente.');
      return;
    }

    setSalvandoSenha(true);
    try {
      await definirSenhaSemSenha(identificador, codigo.trim(), novaSenha);
      setSenhaDefinida(true);
      setMensagemSenhaDefinida('Senha definida com sucesso.');

      try {
        const sessao = await entrar(
          campoIdentificado === 'Email' ? 'Email' : 'Telefone',
          identificador,
          novaSenha,
        );
        const perfis = sessao.usuario.perfis.map((perfil) => perfil.toLowerCase());
        const destino = perfis.some((perfil) => perfil === 'admin' || perfil === 'manager')
          ? '/planner'
          : perfis.includes('customer')
            ? '/'
            : '/perfil';

        setMensagemSenhaDefinida(
          `Senha definida com sucesso! Bem-vindo(a), ${sessao.usuario.nomeApelido}!`,
        );
        setDestinoRedirecionamento(destino);
      } catch (error) {
        setErro(
          `Sua senha foi definida, mas não foi possível iniciar a sessão automaticamente. Faça login para continuar. ${getApiErrorMessage(error)}`,
        );
      }
    } catch (error) {
      setErro(getApiErrorMessage(error));
    } finally {
      setSalvandoSenha(false);
    }
  }

  const contaSemSenha = resultadoConta?.tipoConta === 'SemSenha';

  return (
    <>
      <Header />
      <Container maxWidth="sm" sx={{ py: { xs: 4, sm: 8 } }}>
        <Paper sx={{ p: { xs: 3, sm: 5 } }}>
          <Typography variant="h2" sx={{ mb: 1 }}>Crie sua conta</Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            Preencha seu nome e pelo menos um contato.
          </Typography>
          {erro && <Alert severity="error" sx={{ mb: 2 }}>{erro}</Alert>}
          {enviado ? (
            <>
              <Alert severity="success" sx={{ mb: 2 }}>
                {mensagemCadastro || 'Conta criada com sucesso! Já pode entrar.'}
              </Alert>
              <Button
                fullWidth
                type="button"
                variant="contained"
                onClick={() => navigate('/login')}
              >
                Ir para login
              </Button>
            </>
          ) : senhaDefinida ? (
            <>
              <Alert severity="success" sx={{ mb: 2 }}>{mensagemSenhaDefinida}</Alert>
              {destinoRedirecionamento ? (
                <Typography color="text.secondary" textAlign="center">
                  Você será redirecionado em instantes.
                </Typography>
              ) : (
                <Button component={Link} to="/login" variant="contained" fullWidth>
                  Ir para o login
                </Button>
              )}
            </>
          ) : contaSemSenha && codigoEnviado ? (
            <>
              <Typography variant="h3" sx={{ mb: 2 }}>Defina sua senha</Typography>
              {codigoDemo ? (
                <Alert severity="info" sx={{ mb: 2 }}>
                  <strong>Código de demonstração: {codigoDemo}</strong>
                  <br />
                  Em produção, este código será enviado para seu WhatsApp ou e-mail.
                </Alert>
              ) : (
                <Alert severity="success" sx={{ mb: 2 }}>
                  Código enviado! Verifique seu WhatsApp ou e-mail e digite abaixo.
                </Alert>
              )}
              <Box component="form" onSubmit={definirSenha}>
                <TextField
                  fullWidth
                  required
                  label="Código de verificação"
                  value={codigo}
                  onChange={(event) => setCodigo(event.target.value)}
                  inputProps={{ maxLength: 6, inputMode: 'numeric', pattern: '[0-9]{6}' }}
                  autoComplete="one-time-code"
                  sx={{ mb: 2 }}
                />
                <TextField
                  fullWidth
                  required
                  type="password"
                  label="Nova senha"
                  value={novaSenha}
                  onChange={(event) => setNovaSenha(event.target.value)}
                  helperText="Mínimo de 6 caracteres, uma letra minúscula e um número."
                  autoComplete="new-password"
                  sx={{ mb: 2 }}
                />
                <TextField
                  fullWidth
                  required
                  type="password"
                  label="Confirmar nova senha"
                  value={confirmacaoNovaSenha}
                  onChange={(event) => setConfirmacaoNovaSenha(event.target.value)}
                  autoComplete="new-password"
                  sx={{ mb: 2 }}
                />
                <Button
                  fullWidth
                  type="submit"
                  variant="contained"
                  disabled={salvandoSenha}
                  sx={{ mb: 1 }}
                >
                  {salvandoSenha ? 'Salvando...' : 'Salvar senha e acessar'}
                </Button>
                <Button
                  type="button"
                  variant="text"
                  onClick={() => {
                    setCodigoEnviado(false);
                    setCodigoDemo(null);
                    setCodigo('');
                    setErro('');
                  }}
                >
                  Voltar
                </Button>
              </Box>
            </>
          ) : resultadoConta ? (
            <>
              <Alert severity={contaSemSenha ? 'success' : 'warning'} sx={{ mb: 2 }}>
                {resultadoConta.mensagem}
              </Alert>
              {contaSemSenha ? (
                <Button
                  variant="contained"
                  onClick={solicitarCodigoParaDefinirSenha}
                  disabled={solicitandoCodigo}
                  fullWidth
                >
                  {solicitandoCodigo ? 'Enviando código...' : 'Definir minha senha'}
                </Button>
              ) : (
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
                  <Button component={Link} to="/login" variant="contained" fullWidth>
                    Entrar
                  </Button>
                  <Button
                    component={Link}
                    to="/recuperar-senha"
                    state={{ identificador: resultadoConta.valorIdentificado }}
                    variant="outlined"
                    fullWidth
                  >
                    Esqueci minha senha
                  </Button>
                </Stack>
              )}
            </>
          ) : (
            <Box component="form" onSubmit={submit}>
              <TextField
                fullWidth
                required
                label="Como quer ser chamado(a)?"
                value={nomeApelido}
                onChange={(event) => setNomeApelido(event.target.value)}
                inputProps={{ minLength: 3, maxLength: 100 }}
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                type="email"
                label="Email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                label="Telefone"
                value={telefone}
                onChange={(event) => setTelefone(event.target.value)}
                placeholder="(11) 99999-9999"
                autoComplete="tel"
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                required
                type="password"
                label="Senha (mínimo 6 caracteres, incluindo número)"
                value={senha}
                onChange={(event) => setSenha(event.target.value)}
                inputProps={{ minLength: 6 }}
                autoComplete="new-password"
                sx={{ mb: 1 }}
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={notificarPorEmail}
                    onChange={(event) => setNotificarPorEmail(event.target.checked)}
                  />
                }
                label="Receber notificações por email"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={notificarPorWhatsApp}
                    onChange={(event) => setNotificarPorWhatsApp(event.target.checked)}
                  />
                }
                label="Receber notificações por WhatsApp"
                sx={{ display: 'flex', mb: 2 }}
              />
              <Button fullWidth type="submit" variant="contained" disabled={enviando}>
                {enviando ? 'Criando conta...' : 'Criar conta'}
              </Button>
            </Box>
          )}
          <Typography textAlign="center" color="text.secondary" sx={{ mt: 3 }}>
            Já tem conta? <Button component={Link} to="/login" type="button">Entrar</Button>
          </Typography>
        </Paper>
      </Container>
    </>
  );
}
