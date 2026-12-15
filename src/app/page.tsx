'use client';

import { useState, useCallback } from 'react';
import Sidebar from '@/components/Sidebar';
import StagePanel from '@/components/StagePanel';
import { Project, Stage, DEFAULT_STAGES } from '@/types';

function createProject(name: string, brand: string): Project {
  return {
    id: Date.now().toString(),
    name,
    brand,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    stages: DEFAULT_STAGES.map(s => ({ ...s })),
    images: [],
    clips: [],
  };
}

const INITIAL_PROJECT = createProject('Microplastics Awareness', 'TERRA+');

export default function Home() {
  const [projects, setProjects] = useState<Project[]>([INITIAL_PROJECT]);
  const [activeProjectId, setActiveProjectId] = useState<string>(INITIAL_PROJECT.id);
  const [activeStageId, setActiveStageId] = useState<string>('reference');

  const activeProject = projects.find(p => p.id === activeProjectId);

  const handleNewProject = useCallback(() => {
    const name = prompt('Project name:');
    if (!name) return;
    const brand = prompt('Brand name:', 'TERRA+') || 'TERRA+';
    const project = createProject(name, brand);
    setProjects(prev => [...prev, project]);
    setActiveProjectId(project.id);
    setActiveStageId('reference');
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
