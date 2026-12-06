import { useState, type FormEvent, type MouseEvent } from 'react';
import {
  Alert,
  AppBar,
  Box,
  Button,
  Drawer,
  IconButton,
  InputAdornment,
  List,
  Menu,
  MenuItem,
  Snackbar,
  TextField,
  Toolbar,
  Typography,
} from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded';
import AccountCircleOutlinedIcon from '@mui/icons-material/AccountCircleOutlined';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import KeyOutlinedIcon from '@mui/icons-material/KeyOutlined';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { PublicNavigationItems, publicLinks } from './PublicNavigationItems';

interface HeaderProps {
  mostrarBarraLateral?: boolean;
  onAbrirBarraLateral?: () => void;
  drawerWidth?: number;
}

export function Header({
  mostrarBarraLateral = false,
  onAbrirBarraLateral,
  drawerWidth = 250,
}: HeaderProps) {
  const { sessao, sair } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [termoBusca, setTermoBusca] = useState('');
  const [avisoBusca, setAvisoBusca] = useState(false);
  const [anchorElUser, setAnchorElUser] = useState<null | HTMLElement>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const mobileMenuOpensSidebar = Boolean(mostrarBarraLateral && onAbrirBarraLateral);

  const handleOpenUserMenu = (event: MouseEvent<HTMLElement>) => {
    setAnchorElUser(event.currentTarget);
  };

  const handleCloseUserMenu = () => {
    setAnchorElUser(null);
  };

  const handleLogout = async () => {
    handleCloseUserMenu();
    setMobileNavOpen(false);
    await sair();
    navigate('/');
  };

  const handleSearchSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (termoBusca.trim()) {
      setAvisoBusca(true);
    }
  };

  return (
    <>
      <AppBar
        position="fixed"
        color="inherit"
        elevation={0}
        sx={{
          width: mostrarBarraLateral ? { md: `calc(100% - ${drawerWidth}px)` } : '100%',
          ml: mostrarBarraLateral ? { md: `${drawerWidth}px` } : 0,
          borderBottom: '1px solid',
          borderColor: 'divider',
          bgcolor: 'rgba(255, 250, 245, 0.95)',
          backdropFilter: 'blur(12px)',
          zIndex: (theme) => theme.zIndex.appBar,
        }}
      >
        <Toolbar sx={{ minHeight: '68px !important', px: { xs: 1.5, sm: 3 }, gap: 1.5, position: 'relative' }}>
          <IconButton
            onClick={() => {
              if (mobileMenuOpensSidebar) onAbrirBarraLateral?.();
              else setMobileNavOpen(true);
            }}
            aria-label={mobileMenuOpensSidebar ? 'Abrir menu lateral' : 'Abrir menu de navegação'}
            sx={{ display: { xs: 'flex', md: 'none' }, flexShrink: 0 }}
          >
            <MenuRoundedIcon />
          </IconButton>

          {/* Logo e Nome da Aplicação */}
          <Box
            component={Link}
            to="/"
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              textDecoration: 'none',
              color: 'inherit',
              flexShrink: 0,
            }}
          >
            {/* Mobile: ícone quadrado + nome */}
            <Box sx={{ display: { xs: 'flex', sm: 'none' }, alignItems: 'center', gap: 0.75 }}>
              <Box
                component="img"
                src="/images/logo/mi-cakes-icon.png"
                alt="Mi Cakes"
                sx={{ height: 32, width: 32, objectFit: 'contain' }}
              />
              <Typography fontFamily='"Dancing Script", cursive' fontWeight={800} fontSize= {{ xs: 32, sm: 28 }} color="text.primary" sx={{ letterSpacing: '0.01em' }}>
                Mi Cakes
              </Typography>
            </Box>
            {/* Desktop: logo completa + nome */}
            <Box sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', gap: 1 }}>
              <Box
                component="img"
                src="/images/logo/mi-cakes-logo.png"
                alt="Mi Cakes"
                sx={{ height: 40, maxWidth: 190, objectFit: 'contain' }}
              />
              <Typography fontFamily='"Dancing Script", cursive' fontWeight={800} fontSize= {{ xs: 32, sm: 28 }} color="text.primary" sx={{ letterSpacing: '0.01em' }}>
                Mi Cakes
              </Typography>
            </Box>
          </Box>

          {/* Navegação Central: Início · Produtos · Quem Somos · Contato */}
          <Box
            component="nav"
            sx={{
              display: { xs: 'none', md: 'flex' },
              alignItems: 'center',
              gap: 0.5,
              mx: 'auto',
            }}
          >
            {publicLinks.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Button
                  key={item.path}
                  component={NavLink}
                  to={item.path}
                  size="small"
                  sx={{
                    px: 1.8,
                    py: 0.8,
                    fontWeight: isActive ? 700 : 600,
                    fontSize: 14,
                    color: isActive ? 'primary.dark' : 'text.secondary',
                    bgcolor: isActive ? '#fbe9ef' : 'transparent',
                    borderRadius: 2,
                    '&:hover': {
                      bgcolor: isActive ? '#fbe5ed' : 'rgba(217, 116, 147, 0.08)',
                      color: 'primary.dark',
                    },
                  }}
                >
                  {item.label}
                </Button>
              );
            })}
          </Box>

          <Box sx={{ flex: { xs: 1, md: '0 0 auto' } }} />

          {/* Campo de Busca à Direita */}
          <Box
            component="form"
            onSubmit={handleSearchSubmit}
            sx={{
              display: 'flex',
              alignItems: 'center',
              '@media (max-width: 767px)': { display: 'none' },
            }}
          >
            <TextField
              size="small"
              placeholder="Buscar..."
              value={termoBusca}
              onChange={(e) => setTermoBusca(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchRoundedIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                  </InputAdornment>
                ),
              }}
              sx={{
                width: { xs: 120, sm: 170, md: 200 },
                '& .MuiOutlinedInput-root': {
                  height: 38,
                  bgcolor: '#ffffff',
                  fontSize: 13,
                  borderRadius: 2.5,
                },
              }}
            />
          </Box>

          {/* Lado Direito: Entrar / Perfil do Usuário */}
          {sessao ? (
            <>
              <Button
                onClick={handleOpenUserMenu}
                color="inherit"
                size="small"
                endIcon={<KeyboardArrowDownRoundedIcon />}
                startIcon={<AccountCircleOutlinedIcon color="primary" />}
                sx={{
                  fontWeight: 600,
                  fontSize: 13,
                  textTransform: 'none',
                  px: 1.5,
                  borderRadius: 2,
                  '@media (max-width: 767px)': { display: 'none' },
                }}
              >
                <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
                  {sessao.usuario.nomeApelido}
                </Box>
              </Button>
              <Menu
                anchorEl={anchorElUser}
                open={Boolean(anchorElUser)}
                onClose={handleCloseUserMenu}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                slotProps={{
                  paper: {
                    elevation: 3,
                    sx: { minWidth: 170, mt: 1, borderRadius: 2.5 },
                  },
                }}
              >
                <MenuItem
                  component={Link}
                  to="/perfil"
                  onClick={handleCloseUserMenu}
                  sx={{ fontSize: 14, gap: 1.2 }}
                >
                  <AccountCircleOutlinedIcon fontSize="small" />
                  Meu perfil
                </MenuItem>
                <MenuItem
                  onClick={handleLogout}
                  sx={{ fontSize: 14, gap: 1.2, color: 'error.main' }}
                >
                  <LogoutOutlinedIcon fontSize="small" />
                  Sair
                </MenuItem>
              </Menu>
              <Button
                onClick={() => void handleLogout()}
                color="error"
                size="small"
                startIcon={<LogoutOutlinedIcon />}
                sx={{
                  display: 'none',
                  borderRadius: 2,
                  flexShrink: 0,
                  '@media (max-width: 767px)': { display: 'flex' },
                }}
              >
                Sair
              </Button>
            </>
          ) : (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Button
                component={Link}
                to="/login"
                state={{ from: location }}
                variant="outlined"
                color="primary"
                size="small"
                sx={{ borderRadius: 2 }}
              >
                Entrar
              </Button>
            </Box>
          )}

          {/* Menu Hambúrguer para Telas Pequenas (< md) */}
        </Toolbar>
      </AppBar>

      {!mobileMenuOpensSidebar && (
        <Drawer
          anchor="left"
          open={mobileNavOpen}
          onClose={() => setMobileNavOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': {
              width: 260,
              p: 2,
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              overflowY: 'hidden',
            },
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.3, px: 1.3, py: 1.5, mb: 1.5, borderBottom: '1px solid #f0e7e0', flexShrink: 0 }}>
            <Box
              component="img"
              src="/images/logo/mi-cakes-icon.png"
              alt="Mi Cakes"
              sx={{ width: 42, height: 42, objectFit: 'contain' }}
            />
            <Box>
              <Typography fontWeight={800} letterSpacing="-0.03em">Mi Cakes</Typography>
              <Typography variant="caption" color="text.secondary">Gestão de confeitaria</Typography>
            </Box>
          </Box>
          <Typography
            variant="overline"
            color="text.secondary"
            sx={{ px: 1.5, fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'none' }}
          >
            Páginas Públicas
          </Typography>
          <List sx={{ pt: 0, flex: 1, minHeight: 0, overflowY: 'auto' }}>
            <PublicNavigationItems onNavigate={() => setMobileNavOpen(false)} />
          </List>
          {sessao ? (
            <Box sx={{ pt: 1.5, borderTop: '1px solid #f0e7e0', flexShrink: 0 }}>
              <Button
                component={Link}
                to="/perfil"
                onClick={() => setMobileNavOpen(false)}
                startIcon={<AccountCircleOutlinedIcon />}
                fullWidth
                sx={{ mb: 1 }}
              >
                Meu Perfil
              </Button>
              <Button
                onClick={() => void handleLogout()}
                startIcon={<LogoutOutlinedIcon />}
                fullWidth
                color="error"
                variant="outlined"
              >
                Sair
              </Button>
            </Box>
          ) : (
            <Box sx={{ pt: 1.5, borderTop: '1px solid #f0e7e0', flexShrink: 0 }}>
              <Button
                component={Link}
                to="/login"
                state={{ from: location }}
                onClick={() => setMobileNavOpen(false)}
                startIcon={<KeyOutlinedIcon />}
                fullWidth
                variant="contained"
              >
                Entrar
              </Button>
            </Box>
          )}
        </Drawer>
      )}

      {/* Notificação amigável para busca */}
      <Snackbar
        open={avisoBusca}
        autoHideDuration={3000}
        onClose={() => setAvisoBusca(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert severity="info" onClose={() => setAvisoBusca(false)} sx={{ width: '100%', borderRadius: 2 }}>
          Busca em desenvolvimento
        </Alert>
      </Snackbar>
    </>
  );
}
