'use client';

import { Stage, Project } from '@/types';

interface StagePanelProps {
  project: Project;
  activeStage: Stage;
  onStageSelect: (stageId: string) => void;
  onStageUpdate: (stageId: string, updates: Partial<Stage>) => void;
  onProjectUpdate: (updates: Partial<Project>) => void;
}

export default function StagePanel({ project, activeStage, onStageSelect, onStageUpdate, onProjectUpdate }: StagePanelProps) {
  return (
    <div className="flex-1 flex flex-col h-screen overflow-hidden">
      {/* Top Bar */}
      <header className="px-6 py-4 border-b border-[#222] bg-[#0d0d0d]">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-lg font-semibold">{project.name}</h2>
            <p className="text-xs text-[#666]">{project.brand} &middot; Created {new Date(project.createdAt).toLocaleDateString()}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs px-2 py-1 rounded bg-[#1a2e1a] text-green-400 border border-green-900">
              {project.stages.filter(s => s.status === 'complete').length}/{project.stages.length} stages
            </span>
          </div>
        </div>

        {/* Stage Tabs */}
        <div className="flex gap-1">
          {project.stages.map((stage, index) => {
            const isActive = stage.id === activeStage.id;
            const statusColors: Record<string, string> = {
              pending: 'bg-[#333]',
              active: 'bg-yellow-500',
              complete: 'bg-green-500',
              error: 'bg-red-500',
            };

            return (
              <button
                key={stage.id}
                onClick={() => onStageSelect(stage.id)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-[#1a1a1a] border border-[#333] text-white'
                    : 'text-[#666] hover:text-[#999] hover:bg-[#111]'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${statusColors[stage.status]} ${stage.status === 'active' ? 'pulse-dot' : ''}`} />
                <span>{stage.icon}</span>
                <span className="hidden lg:inline">{stage.name}</span>
                <span className="lg:hidden">{index + 1}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Stage Content */}
      <div className="flex-1 overflow-y-auto p-6">
        <StageContent
          stage={activeStage}
          project={project}
          onStageUpdate={onStageUpdate}
          onProjectUpdate={onProjectUpdate}
        />
      </div>
    </div>
  );
}

function StageContent({
  stage,
  project,
  onStageUpdate,
  onProjectUpdate,
}: {
  stage: Stage;
  project: Project;
  onStageUpdate: (stageId: string, updates: Partial<Stage>) => void;
  onProjectUpdate: (updates: Partial<Project>) => void;
}) {
  const handleFileUpload = (field: string) => {
    // In production, this would open a file picker and upload
    const fileName = prompt(`Enter file name for ${field}:`);
    if (fileName) {
      onProjectUpdate({ [field]: fileName });
      onStageUpdate(stage.id, { status: 'complete' });
    }
  };

  const markComplete = () => {
    onStageUpdate(stage.id, { status: 'complete' });
  };

  const markActive = () => {
    onStageUpdate(stage.id, { status: 'active' });
  };

  return (
    <div className="max-w-3xl">
      <div className="flex items-center gap-3 mb-6">
        <span className="text-3xl">{stage.icon}</span>
        <div>
          <h3 className="text-xl font-semibold">{stage.name}</h3>
          <p className="text-sm text-[#666]">{stage.description}</p>
        </div>
      </div>

      {/* Stage-specific content */}
      {stage.id === 'reference' && (
        <div className="space-y-4">
          <UploadCard
            title="Reference Video"
            description="Upload the video ad you want to adapt"
            accept="video/*"
            currentFile={project.referenceVideo}
            onUpload={() => handleFileUpload('referenceVideo')}
          />
          <InfoCard
            title="What happens next"
            items={[
              'Claude analyzes the video structure, pacing, and emotional arc',
              'The hook mechanism, shot sequence, and CTA are mapped',
              'A structural skeleton is created for adaptation',
            ]}
          />
        </div>
      )}

      {stage.id === 'script' && (
        <div className="space-y-4">
          <div className="bg-[#141414] border border-[#222] rounded-xl p-5">
            <h4 className="text-sm font-medium mb-3">Script</h4>
            <textarea
              className="w-full h-64 bg-[#0a0a0a] border border-[#222] rounded-lg p-4 text-sm text-[#ccc] resize-none focus:outline-none focus:border-green-800"
              placeholder="The adapted script will appear here after Claude analyzes your reference video...&#10;&#10;You can also paste or write your script directly."
              defaultValue={project.script || ''}
              onChange={(e) => onProjectUpdate({ script: e.target.value })}
            />
            <div className="flex gap-2 mt-3">
              <button
                onClick={markActive}
                className="px-4 py-2 bg-yellow-600 hover:bg-yellow-700 rounded-lg text-xs font-medium transition-colors"
              >
                Mark In Progress
              </button>
              <button
                onClick={markComplete}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg text-xs font-medium transition-colors"
              >
                Approve Script
              </button>
            </div>
          </div>
        </div>
      )}

      {stage.id === 'voiceover' && (
        <div className="space-y-4">
          <UploadCard
            title="Voiceover Recording"
            description="Upload the voiceover audio file"
            accept="audio/*"
            currentFile={project.voiceover}
            onUpload={() => handleFileUpload('voiceover')}
          />
          <InfoCard
            title="Voiceover requirements"
            items={[
              'Clear recording with minimal background noise',
              'Match the script timing and emotional beats',
              'MP3 or WAV format recommended',
            ]}
          />
        </div>
      )}

      {stage.id === 'images' && (
        <div className="space-y-4">
          <div className="bg-[#141414] border border-[#222] rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-sm font-medium">Generated Images</h4>
              <div className="flex gap-2">
                <button
                  onClick={markActive}
                  className="px-3 py-1.5 bg-[#222] hover:bg-[#333] rounded-lg text-xs font-medium transition-colors"
                >
                  Generate with OpenArt
                </button>
              </div>
            </div>
            {project.images.length > 0 ? (
              <div className="grid grid-cols-3 gap-3">
                {project.images.map((img, i) => (
                  <div key={i} className="aspect-[9/16] bg-[#0a0a0a] border border-[#222] rounded-lg flex items-center justify-center text-[#333]">
                    <span className="text-xs">{img}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="aspect-video bg-[#0a0a0a] border border-[#222] rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <span className="text-3xl block mb-2">🖼️</span>
                  <p className="text-xs text-[#444]">No images generated yet</p>
                  <p className="text-[10px] text-[#333] mt-1">Use OpenArt NanoBanana 2 model</p>
                </div>
              </div>
            )}
          </div>
          <button
            onClick={markComplete}
            className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg text-xs font-medium transition-colors"
          >
            Images Approved
          </button>
        </div>
      )}

      {stage.id === 'clips' && (
        <div className="space-y-4">
          <div className="bg-[#141414] border border-[#222] rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-sm font-medium">Animated Clips</h4>
              <button className="px-3 py-1.5 bg-[#222] hover:bg-[#333] rounded-lg text-xs font-medium transition-colors">
                Generate with Wan 3.0
              </button>
            </div>
            {project.clips.length > 0 ? (
              <div className="grid grid-cols-4 gap-3">
                {project.clips.map((clip, i) => (
                  <div key={i} className="aspect-[9/16] bg-[#0a0a0a] border border-[#222] rounded-lg flex items-center justify-center text-[#333]">
                    <span className="text-xs">{clip}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="aspect-video bg-[#0a0a0a] border border-[#222] rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <span className="text-3xl block mb-2">🎞️</span>
                  <p className="text-xs text-[#444]">No clips generated yet</p>
                  <p className="text-[10px] text-[#333] mt-1">Animate approved images with Wan 3.0</p>
                </div>
              </div>
            )}
          </div>
          <button
            onClick={markComplete}
            className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg text-xs font-medium transition-colors"
          >
            Clips Approved
          </button>
        </div>
      )}

      {stage.id === 'assembly' && (
        <div className="space-y-4">
          <div className="bg-[#141414] border border-[#222] rounded-xl p-5">
            <h4 className="text-sm font-medium mb-4">Final Assembly</h4>
            <div className="aspect-video bg-[#0a0a0a] border border-[#222] rounded-lg flex items-center justify-center">
              {project.finalVideo ? (
                <div className="text-center">
                  <span className="text-3xl block mb-2">✅</span>
                  <p className="text-sm text-green-400">{project.finalVideo}</p>
                </div>
              ) : (
                <div className="text-center">
                  <span className="text-3xl block mb-2">🎯</span>
                  <p className="text-xs text-[#444]">Ready to assemble</p>
                  <p className="text-[10px] text-[#333] mt-1">Clips + VO + Overlays + Captions</p>
                </div>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3 mt-4">
              <div className="bg-[#0a0a0a] border border-[#222] rounded-lg p-3">
                <p className="text-[10px] text-[#555] mb-1">Voiceover</p>
                <p className="text-xs">{project.voiceover || 'Not uploaded'}</p>
              </div>
              <div className="bg-[#0a0a0a] border border-[#222] rounded-lg p-3">
                <p className="text-[10px] text-[#555] mb-1">Clips</p>
                <p className="text-xs">{project.clips.length} clips ready</p>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={markActive}
              className="px-4 py-2 bg-yellow-600 hover:bg-yellow-700 rounded-lg text-xs font-medium transition-colors"
            >
              Start Assembly
            </button>
            <button
              onClick={() => {
                onProjectUpdate({ finalVideo: 'TERRA_Ad_final.mp4' });
                markComplete();
              }}
              className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg text-xs font-medium transition-colors"
            >
              Mark Complete
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function UploadCard({
  title,
  description,
  accept,
  currentFile,
  onUpload,
}: {
  title: string;
  description: string;
  accept: string;
  currentFile?: string;
  onUpload: () => void;
}) {
  return (
    <div className="bg-[#141414] border border-[#222] rounded-xl p-5">
      <h4 className="text-sm font-medium mb-1">{title}</h4>
      <p className="text-xs text-[#666] mb-4">{description}</p>
      {currentFile ? (
        <div className="flex items-center gap-3 p-3 bg-[#0a0a0a] border border-green-900 rounded-lg">
          <span className="text-green-400">✓</span>
          <span className="text-sm text-green-300">{currentFile}</span>
          <button onClick={onUpload} className="ml-auto text-xs text-[#666] hover:text-white">Replace</button>
        </div>
      ) : (
        <button
          onClick={onUpload}
          className="upload-zone w-full p-8 rounded-lg flex flex-col items-center justify-center cursor-pointer"
        >
          <span className="text-2xl mb-2">📁</span>
          <p className="text-xs text-[#666]">Click to upload or drag and drop</p>
          <p className="text-[10px] text-[#444] mt-1">Accepts {accept}</p>
        </button>
      )}
    </div>
  );
}

function InfoCard({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="bg-[#111] border border-[#1a1a1a] rounded-xl p-4">
      <h4 className="text-xs font-medium text-[#888] mb-2">{title}</h4>
      <ul className="space-y-1.5">
        {items.map((item, i) => (
          <li key={i} className="text-xs text-[#555] flex items-start gap-2">
            <span className="text-green-600 mt-0.5">→</span>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
