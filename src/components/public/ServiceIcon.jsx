import { Eye, FileText, Glasses, Sparkles, Wrench } from 'lucide-react';

const ICONS = { file: FileText, eye: Eye, wrench: Wrench, glasses: Glasses, sparkles: Sparkles };

export const SERVICE_ICON_OPTIONS = [
  { value: 'file', label: 'Receta' },
  { value: 'eye', label: 'Ojo' },
  { value: 'wrench', label: 'Herramienta' },
  { value: 'glasses', label: 'Anteojos' },
  { value: 'sparkles', label: 'Brillo' },
];

export default function ServiceIcon({ name, size = 16, className }) {
  const Icon = ICONS[name] || FileText;
  return <Icon size={size} className={className} />;
}
