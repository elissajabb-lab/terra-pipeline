export type StageStatus = 'pending' | 'active' | 'complete' | 'error';

export interface Stage {
  id: string;
  name: string;
  description: string;
  icon: string;
  status: StageStatus;
  data?: Record<string, unknown>;
}

export interface Project {
  id: string;
  name: string;
  brand: string;
  createdAt: string;
  updatedAt: string;
  stages: Stage[];
  referenceVideo?: string;
  transcript?: string;
  voiceover?: string;
  script?: string;
  images: string[];
  clips: string[];
  finalVideo?: string;
}

export const DEFAULT_STAGES: Stage[] = [
  {
    id: 'reference',
    name: 'Reference',
    description: 'Upload reference video ad',
    icon: '🎬',
    status: 'pending',
  },
  {
    id: 'script',
    name: 'Script',
    description: 'Adapt script for the brand',
    icon: '📝',
    status: 'pending',
  },
  {
    id: 'voiceover',
    name: 'Voiceover',
    description: 'Upload or generate voiceover',
    icon: '🎙️',
    status: 'pending',
  },
  {
    id: 'images',
    name: 'Images',
    description: 'Generate reference images',
    icon: '🖼️',
    status: 'pending',
  },
  {
    id: 'clips',
    name: 'Video Clips',
    description: 'Animate images into clips',
    icon: '🎞️',
    status: 'pending',
  },
  {
    id: 'assembly',
    name: 'Assembly',
    description: 'Assemble final video ad',
    icon: '🎯',
    status: 'pending',
  },
];
