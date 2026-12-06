import { TextField } from '@mui/material';

interface NameSearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  desktopWidth: number;
  size?: 'small' | 'medium';
}

export function NameSearchField({
  value,
  onChange,
  desktopWidth,
  size = 'small',
}: NameSearchFieldProps) {
  return (
    <TextField
      size={size}
      label="Buscar por nome..."
      placeholder="Buscar por nome..."
      value={value}
      onChange={(event) => onChange(event.target.value)}
      sx={{ width: { xs: '100%', sm: desktopWidth }, flexShrink: 0 }}
    />
  );
}
