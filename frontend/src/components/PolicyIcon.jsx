import React from 'react';
import {
  Stethoscope, Activity, HeartPulse, Accessibility,
  Users, Briefcase, FileText, Shield
} from 'lucide-react';

const ICONS = {
  Stethoscope,
  Activity,
  HeartPulse,
  Accessibility,
  Users,
  Briefcase,
  FileText,
  Shield
};

export default function PolicyIcon({ name, size = 22 }) {
  const Icon = ICONS[name] || Shield;
  return <Icon size={size} />;
}
