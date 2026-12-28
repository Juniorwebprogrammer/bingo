import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

interface Props {
  label: string;
  value: number;
  min: number;
  max?: number;
  busy: boolean;
  onChange: (value: number) => void;
}

export function Stepper({ label, value, min, max = Infinity, busy, onChange }: Props) {
  return (
    <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
      <Typography sx={{ flexGrow: 1 }}>{label}: {value}</Typography>
      <Button variant="outlined" aria-label={`Menos: ${label}`} disabled={busy || value <= min}
        onClick={() => onChange(value - 1)}>
        −
      </Button>
      <Button variant="outlined" aria-label={`Más: ${label}`} disabled={busy || value >= max}
        onClick={() => onChange(value + 1)}>
        +
      </Button>
    </Stack>
  );
}
