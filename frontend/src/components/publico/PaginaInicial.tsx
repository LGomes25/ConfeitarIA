import { useEffect, useState, type TransitionEvent } from 'react';
import { Box, ButtonBase, Grid, IconButton, Paper, Typography } from '@mui/material';
import CakeOutlinedIcon from '@mui/icons-material/CakeOutlined';
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import ArrowBackIosNewRoundedIcon from '@mui/icons-material/ArrowBackIosNewRounded';
import ArrowForwardIosRoundedIcon from '@mui/icons-material/ArrowForwardIosRounded';
import { Link } from 'react-router-dom';
import { AppLayout } from '../layout/AppLayout';
import { PageHeader } from '../common/PageHeader';
import { formatCurrentDate } from '../../utils/format';
import { categoriasProdutos } from '../produtos/categoriasProdutos';

const descricoesCategorias: Record<(typeof categoriasProdutos)[number]['titulo'], string> = {
  'Bolos Decorados': 'Obras de arte comestíveis. Bolos personalizados que contam histórias em cada detalhe.',
  'Docinhos de Festas': 'Delícias artesanais que fazem toda a diferença na sua comemoração. Doces, bonitos e saborosos.',
  Bolos: 'Ingredientes selecionados e muito carinho em cada receita. Perfeitos para momentos especiais.',
  Sobremesas: 'Conforto e sabor em cada colherada. Receitas elaboradas para adoçar seus melhores momentos.',
  'Massas Salgadas': 'Qualidade e sabor em cada mordida. Ideais para receber bem quem você ama.',
  'Edição Limitada': 'Novidades sazonais, combos exclusivos e criações especiais por tempo limitado.',
};

interface DestaqueSlide {
  titulo: string;
  descricao: string;
  caminho: string;
  imagem?: string;
  apresentacao: boolean;
}

const slides: DestaqueSlide[] = [
  {
    titulo: 'Mi Cakes',
    descricao: 'Nossas receitas combinam ingredientes nobres e técnicas artesanais para transformar momentos simples em celebrações doces e memoráveis.',
    caminho: '/produtos',
    apresentacao: true,
  },
  ...categoriasProdutos.map((categoria) => ({
    titulo: categoria.titulo,
    descricao: descricoesCategorias[categoria.titulo],
    caminho: `/produtos/${categoria.slug}`,
    imagem: categoria.imagem,
    apresentacao: false,
  })),
];
const slidesEmLoop = [slides[slides.length - 1], ...slides, slides[0]];

export function PaginaInicial() {
  const [posicao, setPosicao] = useState(1);
  const [transicaoAtiva, setTransicaoAtiva] = useState(true);
  const [pausado, setPausado] = useState(false);
  const slideAtual = (posicao - 1 + slides.length) % slides.length;

  const navegar = (direcao: -1 | 1) => {
    setPosicao((atual) => atual + direcao);
  };

  useEffect(() => {
    if (pausado) return undefined;
    const timer = window.setTimeout(() => setPosicao((atual) => atual + 1), 5500);
    return () => window.clearTimeout(timer);
  }, [pausado, slideAtual]);

  const ajustarLimiteDoLoop = (event: TransitionEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget || event.propertyName !== 'transform') return;
    if (posicao !== 0 && posicao !== slides.length + 1) return;
    setTransicaoAtiva(false);
    setPosicao(posicao === 0 ? slides.length : 1);
    window.requestAnimationFrame(() => setTransicaoAtiva(true));
  };

  return (
    <AppLayout>
      <PageHeader
        title="Seja bem-vindo(a) à Mi Cakes"
        description={formatCurrentDate()}
      />

      <Box
        sx={{
          position: 'relative',
          width: { xs: '100%', md: 562.5 },
          maxWidth: '100%',
          height: { xs: 320, sm: 340, md: 562.5 },
          mx: 'auto',
          mb: 4,
          borderRadius: 4,
        }}
        aria-roledescription="carrossel"
        aria-label="Destaques Mi Cakes"
        onMouseEnter={() => setPausado(true)}
        onMouseLeave={() => setPausado(false)}
      >
        <Box sx={{ width: '100%', height: '100%', overflow: 'hidden', borderRadius: 'inherit' }}>
          <Box
            sx={{
              display: 'flex',
              width: '100%',
              height: '100%',
              transform: `translateX(-${posicao * 100}%)`,
              transition: transicaoAtiva ? 'transform 550ms cubic-bezier(0.22, 1, 0.36, 1)' : 'none',
            }}
            onTransitionEnd={ajustarLimiteDoLoop}
          >
            {slidesEmLoop.map((slide, index) => {
              const isActive = index === posicao;
              return (
                <ButtonBase
                  key={`${slide.titulo}-${index}`}
                  component={Link}
                  to={slide.caminho}
                  aria-label={`${slide.titulo}: ${slide.descricao}`}
                  aria-hidden={!isActive}
                  tabIndex={isActive ? 0 : -1}
                  sx={{
                    position: 'relative',
                    display: 'flex',
                    flex: '0 0 100%',
                    width: '100%',
                    height: '100%',
                    overflow: 'hidden',
                    border: '1px solid #f0e7e0',
                    borderRadius: 4,
                    textAlign: 'center',
                    bgcolor: slide.apresentacao ? '#fff' : 'transparent',
                    background: slide.apresentacao
                      ? 'radial-gradient(circle at 85% 20%, #fbe5ed 0, transparent 40%), #ffffff'
                      : 'transparent',
                    '&:hover .category-image': { transform: 'scale(1.035)' },
                    '&:focus-visible': { outline: '3px solid', outlineColor: 'primary.main', outlineOffset: -3 },
                  }}
                >
                  {slide.apresentacao ? (
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '100%',
                        height: '100%',
                        px: { xs: 3, sm: 5 },
                        py: 2,
                      }}
                    >
                      <Box
                        component="img"
                        src="/images/logo/mi-cakes-logo.png"
                        alt="Logo Mi Cakes"
                        sx={{
                          width: { xs: 170, sm: 220, md: 250 },
                          maxWidth: '100%',
                          height: 'auto',
                          mb: 1.5,
                        }}
                      />
                      <Typography
                        sx={{
                          maxWidth: 640,
                          mx: 'auto',
                          mb: 1.5,
                          fontSize: { xs: 14, sm: 16 },
                          lineHeight: 1.65,
                          color: 'text.secondary',
                        }}
                      >
                        {slide.descricao}
                      </Typography>
                      <Typography
                        sx={{
                          display: 'inline-block',
                          px: 2,
                          py: 0.75,
                          borderRadius: 3,
                          bgcolor: 'rgba(255,255,255,0.78)',
                          color: 'primary.dark',
                          fontWeight: 700,
                          fontSize: { xs: 13, sm: 14 },
                        }}
                      >
                        Clique e conheça nossos produtos →
                      </Typography>
                    </Box>
                  ) : (
                    <>
                      <Box
                        className="category-image"
                        component="img"
                        src={slide.imagem}
                        alt=""
                        sx={{
                          position: 'absolute',
                          inset: 0,
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          objectPosition: 'center',
                          transition: 'transform 450ms ease',
                        }}
                      />
                      <Box
                        sx={{
                          position: 'absolute',
                          inset: 0,
                          background: 'linear-gradient(180deg, rgba(0, 0, 0, 0.04) 20%, rgba(0, 0, 0, 0.52) 100%)',
                        }}
                      />
                      <Box
                        sx={{
                          position: 'absolute',
                          right: { xs: 16, sm: 32 },
                          bottom: { xs: 20, sm: 28 },
                          left: { xs: 16, sm: 32 },
                          color: '#fff',
                          textAlign: 'center',
                          textShadow: '0 2px 6px rgba(0, 0, 0, 0.9)',
                        }}
                      >
                        <Typography
                          component="h2"
                          sx={{ fontSize: { xs: 20, sm: 25 }, fontWeight: 800, mb: 0.75 }}
                        >
                          {slide.titulo}
                        </Typography>
                        <Typography sx={{ fontSize: { xs: 13, sm: 15 }, lineHeight: 1.5 }}>
                          {slide.descricao}
                        </Typography>
                      </Box>
                    </>
                  )}
                </ButtonBase>
              );
            })}
          </Box>
        </Box>
        <IconButton
          aria-label="Card anterior"
          onClick={() => navegar(-1)}
          sx={{
            position: 'absolute',
            zIndex: 1,
            top: '50%',
            left: { xs: 8, sm: 16 },
            transform: 'translateY(-50%)',
            bgcolor: 'rgba(255,255,255,0.9)',
            boxShadow: 1,
            '&:hover': { bgcolor: '#fff' },
          }}
        >
          <ArrowBackIosNewRoundedIcon />
        </IconButton>
        <IconButton
          aria-label="Próximo card"
          onClick={() => navegar(1)}
          sx={{
            position: 'absolute',
            zIndex: 1,
            top: '50%',
            right: { xs: 8, sm: 16 },
            transform: 'translateY(-50%)',
            bgcolor: 'rgba(255,255,255,0.9)',
            boxShadow: 1,
            '&:hover': { bgcolor: '#fff' },
          }}
        >
          <ArrowForwardIosRoundedIcon />
        </IconButton>
      </Box>
      <Box role="group" aria-label="Selecionar destaque" sx={{ display: 'flex', justifyContent: 'center', gap: 0.5, mb: 4 }}>
        {slides.map((item, index) => (
          <IconButton
            key={item.titulo}
            aria-label={`Exibir card ${index + 1}: ${item.titulo}`}
            aria-current={index === slideAtual ? 'true' : undefined}
            onClick={() => setPosicao(index + 1)}
            size="small"
          >
            <Box
              component="span"
              sx={{
                width: index === slideAtual ? 22 : 9,
                height: 9,
                borderRadius: 5,
                bgcolor: index === slideAtual ? 'primary.main' : 'action.disabled',
                transition: 'all 180ms ease',
              }}
            />
          </IconButton>
        ))}
      </Box>


      {/* Destaques Institucionais */}
      <Grid container spacing={3} sx={{ mt: 1 }}>
        <Grid item xs={12} md={4}>
          <Paper elevation={0} sx={{ p: 3, height: '100%', bgcolor: '#ffffff', border: '1px solid #f0e7e0', borderRadius: 3 }}>
            <Box sx={{ color: 'primary.main', mb: 1.5 }}>
              <CakeOutlinedIcon fontSize="large" />
            </Box>
            <Typography variant="h3" sx={{ fontSize: 18, mb: 1 }}>
              Receitas Exclusivas
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
              Bolos decorados, doces finos e sobremesas autorais pensadas para encantar paladares exigentes.
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper elevation={0} sx={{ p: 3, height: '100%', bgcolor: '#ffffff', border: '1px solid #f0e7e0', borderRadius: 3 }}>
            <Box sx={{ color: 'primary.main', mb: 1.5 }}>
              <FavoriteBorderRoundedIcon fontSize="large" />
            </Box>
            <Typography variant="h3" sx={{ fontSize: 18, mb: 1 }}>
              Amor pelo Artesanal
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
              Cada fornada é preparada à mão, respeitando o tempo de cada ingrediente e o carinho em cada acabamento.
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper elevation={0} sx={{ p: 3, height: '100%', bgcolor: '#ffffff', border: '1px solid #f0e7e0', borderRadius: 3 }}>
            <Box sx={{ color: 'primary.main', mb: 1.5 }}>
              <AutoAwesomeOutlinedIcon fontSize="large" />
            </Box>
            <Typography variant="h3" sx={{ fontSize: 18, mb: 1 }}>
              Ocasiões Especiais
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
              Aniversários, casamentos e eventos corporativos personalizados para transformar seu momento em pura festa.
            </Typography>
          </Paper>
        </Grid>
      </Grid>
    </AppLayout>
  );
}
