'use client';

import { Project } from '@/types';

interface SidebarProps {
  projects: Project[];
  activeProjectId: string | null;
  onSelectProject: (id: string) => void;
  onNewProject: () => void;
}

export default function Sidebar({ projects, activeProjectId, onSelectProject, onNewProject }: SidebarProps) {
  return (
    <aside className="w-64 bg-[#111] border-r border-[#222] flex flex-col h-screen">
      {/* Logo */}
      <div className="p-5 border-b border-[#222]">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-green-600 flex items-center justify-center font-bold text-sm">T+</div>
          <div>
            <h1 className="text-sm font-semibold">TERRA+ Pipeline</h1>
            <p className="text-[10px] text-[#666]">Video Ad Production</p>
          </div>
        </div>
      </div>

      {/* New Project Button */}
      <div className="p-3 border-b border-[#222]">
        <button
          onClick={onNewProject}
          className="w-full flex items-center justify-center gap-2 py-2.5 bg-green-600 hover:bg-green-700 rounded-lg text-sm font-medium transition-colors"
        >
          + New Video
        </button>
      </div>

      {/* Projects */}
      <div className="flex-1 overflow-y-auto p-3">
        <span className="text-[10px] font-medium text-[#555] uppercase tracking-wider block mb-2">
          {projects.length} video{projects.length !== 1 ? 's' : ''}
        </span>

        <div className="space-y-1">
          {projects.map((project) => {
            const completedStages = project.stages.filter(s => s.status === 'complete').length;
            const totalStages = project.stages.length;
            const isActive = project.id === activeProjectId;

            return (
              <button
                key={project.id}
                onClick={() => onSelectProject(project.id)}
                className={`w-full text-left p-3 rounded-lg transition-all ${
                  isActive
                    ? 'bg-[#1a2e1a] border border-green-900'
                    : 'hover:bg-[#1a1a1a] border border-transparent'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium truncate">{project.name}</span>
                </div>
                <div className="flex items-center gap-2 mb-1">
                  <div className="flex-1 h-1 bg-[#222] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-green-600 rounded-full transition-all"
                      style={{ width: `${(completedStages / totalStages) * 100}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-[#666] shrink-0">{completedStages}/{totalStages}</span>
                </div>
                <div className="flex items-center gap-2">
                  {project.openartFolderUrl && <span className="text-[9px] text-[#444]">🎨 OpenArt</span>}
                  {project.claudeChatUrl && <span className="text-[9px] text-[#444]">💬 Chat</span>}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-[#222]">
        <p className="text-[10px] text-[#444] text-center">NanoBanana Pipeline v1.0</p>
      </div>
    </aside>
  );
}
