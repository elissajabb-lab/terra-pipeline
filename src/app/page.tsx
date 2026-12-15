'use client';

import { useState, useCallback, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import StagePanel from '@/components/StagePanel';
import { Project, Stage, DEFAULT_STAGES } from '@/types';

const STORAGE_KEY = 'terra-pipeline-projects';
const COUNTER_KEY = 'terra-pipeline-counter';
const CLAUDE_PROJECT_URL = 'https://claude.ai/project/01a058c2-28d9-74aa-8477-045978e030ce';

function getNextVideoNumber(): number {
  try {
    const current = parseInt(localStorage.getItem(COUNTER_KEY) || '0', 10);
    const next = current + 1;
    localStorage.setItem(COUNTER_KEY, next.toString());
    return next;
  } catch {
    return 1;
  }
}

function createProject(videoNumber: number, subtitle?: string): Project {
  const name = subtitle
    ? `Video ${videoNumber} — ${subtitle}`
    : `Video ${videoNumber}`;
  return {
    id: Date.now().toString(),
    name,
    brand: 'TERRA+',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    stages: DEFAULT_STAGES.map(s => ({ ...s })),
    images: [],
    clips: [],
    claudeChatUrl: CLAUDE_PROJECT_URL,
  };
}

function loadProjects(): Project[] {
  if (typeof window === 'undefined') return [];
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch {}
  return [];
}

function saveProjects(projects: Project[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
  } catch {}
}

export default function Home() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [activeStageId, setActiveStageId] = useState<string>('reference');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const saved = loadProjects();
    if (saved.length > 0) {
      setProjects(saved);
      setActiveProjectId(saved[0].id);
    } else {
      // First time — set counter to 1
      localStorage.setItem(COUNTER_KEY, '1');
      const initial = createProject(1, 'Microplastics Awareness');
      setProjects([initial]);
      setActiveProjectId(initial.id);
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded && projects.length > 0) {
      saveProjects(projects);
    }
  }, [projects, loaded]);

  const activeProject = projects.find(p => p.id === activeProjectId);

  const handleNewProject = useCallback(() => {
    const subtitle = prompt('Video description (optional — e.g. "Nylon Exposé", "Sensitive Gums"):');
    const videoNumber = getNextVideoNumber();
    const project = createProject(videoNumber, subtitle || undefined);
    setProjects(prev => [...prev, project]);
    setActiveProjectId(project.id);
    setActiveStageId('reference');

    // Auto-open Claude project to start a new chat
    window.open(CLAUDE_PROJECT_URL, '_blank');
  }, []);

  const handleStageUpdate = useCallback((stageId: string, updates: Partial<Stage>) => {
    setProjects(prev =>
      prev.map(p => {
        if (p.id !== activeProjectId) return p;
        return {
          ...p,
          updatedAt: new Date().toISOString(),
          stages: p.stages.map(s =>
            s.id === stageId ? { ...s, ...updates } : s
          ),
        };
      })
    );
  }, [activeProjectId]);

  const handleProjectUpdate = useCallback((updates: Partial<Project>) => {
    setProjects(prev =>
      prev.map(p => {
        if (p.id !== activeProjectId) return p;
        return { ...p, ...updates, updatedAt: new Date().toISOString() };
      })
    );
  }, [activeProjectId]);

  if (!loaded) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0a0a0a]">
        <div className="text-[#444] text-sm">Loading...</div>
      </div>
    );
  }

  if (!activeProject) return null;

  const activeStage = activeProject.stages.find(s => s.id === activeStageId) || activeProject.stages[0];

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar
        projects={projects}
        activeProjectId={activeProjectId}
        onSelectProject={(id) => {
          setActiveProjectId(id);
          setActiveStageId('reference');
        }}
        onNewProject={handleNewProject}
      />
      <StagePanel
        project={activeProject}
        activeStage={activeStage}
        onStageSelect={setActiveStageId}
        onStageUpdate={handleStageUpdate}
        onProjectUpdate={handleProjectUpdate}
      />
    </div>
  );
}
