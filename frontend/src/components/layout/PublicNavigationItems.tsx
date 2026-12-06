import { ListItemButton, ListItemIcon, ListItemText } from '@mui/material';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import ContactMailOutlinedIcon from '@mui/icons-material/ContactMailOutlined';
import { NavLink } from 'react-router-dom';

export const publicLinks = [
  { label: 'Início', path: '/', icon: <HomeOutlinedIcon /> },
  { label: 'Produtos', path: '/produtos', icon: <Inventory2OutlinedIcon /> },
  { label: 'Quem Somos', path: '/quem-somos', icon: <InfoOutlinedIcon /> },
  { label: 'Contato', path: '/contato', icon: <ContactMailOutlinedIcon /> },
];

export function PublicNavigationItems({ onNavigate }: { onNavigate?: () => void }) {
  return publicLinks.map((item) => (
    <ListItemButton
      key={item.path}
      component={NavLink}
      to={item.path}
      onClick={onNavigate}
      sx={{
        mb: 0.5,
        minHeight: 46,
        color: 'text.secondary',
        '&.active': { bgcolor: '#fbe9ef', color: 'primary.dark' },
        '&.active .MuiListItemIcon-root': { color: 'primary.dark' },
        borderRadius: 2.5,
      }}
    >
      <ListItemIcon sx={{ minWidth: 40, color: 'inherit' }}>{item.icon}</ListItemIcon>
      <ListItemText primary={item.label} primaryTypographyProps={{ fontWeight: 600, fontSize: 14 }} />
    </ListItemButton>
  ));
}
