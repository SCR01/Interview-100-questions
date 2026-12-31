import type { TrackSlug } from '../types';

export interface VolumeTheme {
  number: string;
  volumeLabel: string;
  shortTag: string;
  surface: string;
  accent: string;
  accentSoft: string;
  line: string;
  ink: string;
  borderTint: string;
}

export const VOLUME_THEMES: Record<TrackSlug, VolumeTheme> = {
  'software-engineer': {
    number: '01',
    volumeLabel: 'VOL. 01',
    shortTag: 'ALGORITHMS · DESIGN',
    surface: '#F2F4F8',
    accent: '#1B3B6F',
    accentSoft: 'rgba(27, 59, 111, 0.10)',
    line: 'rgba(27, 59, 111, 0.24)',
    ink: '#141A29',
    borderTint: 'rgba(27, 59, 111, 0.14)',
  },
  'backend-engineer': {
    number: '02',
    volumeLabel: 'VOL. 02',
    shortTag: 'APIS · DISTRIBUTED',
    surface: '#F1F5F7',
    accent: '#1F3E57',
    accentSoft: 'rgba(31, 62, 87, 0.10)',
    line: 'rgba(31, 62, 87, 0.24)',
    ink: '#141D26',
    borderTint: 'rgba(31, 62, 87, 0.14)',
  },
  'ai-engineer': {
    number: '03',
    volumeLabel: 'VOL. 03',
    shortTag: 'LLMS · RAG · AGENTS',
    surface: '#F5F2F8',
    accent: '#3E2F6B',
    accentSoft: 'rgba(62, 47, 107, 0.10)',
    line: 'rgba(62, 47, 107, 0.26)',
    ink: '#1B1629',
    borderTint: 'rgba(62, 47, 107, 0.15)',
  },
  'fullstack-developer': {
    number: '04',
    volumeLabel: 'VOL. 04',
    shortTag: 'END-TO-END · WEB',
    surface: '#F1F5F4',
    accent: '#1D4240',
    accentSoft: 'rgba(29, 66, 64, 0.10)',
    line: 'rgba(29, 66, 64, 0.24)',
    ink: '#13201F',
    borderTint: 'rgba(29, 66, 64, 0.14)',
  },
  'data-engineer': {
    number: '05',
    volumeLabel: 'VOL. 05',
    shortTag: 'PIPELINES · SQL',
    surface: '#F2F4F7',
    accent: '#2B3F5E',
    accentSoft: 'rgba(43, 63, 94, 0.10)',
    line: 'rgba(43, 63, 94, 0.24)',
    ink: '#151B27',
    borderTint: 'rgba(43, 63, 94, 0.14)',
  },
  'devops-cloud-engineer': {
    number: '06',
    volumeLabel: 'VOL. 06',
    shortTag: 'CLOUD · SRE · K8S',
    surface: '#F3F3F7',
    accent: '#313352',
    accentSoft: 'rgba(49, 51, 82, 0.10)',
    line: 'rgba(49, 51, 82, 0.25)',
    ink: '#171826',
    borderTint: 'rgba(49, 51, 82, 0.14)',
  },
};
