'use client';

import { useRef, useState } from 'react';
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
            {project.openartFolderUrl && (
              <a
                href={project.openartFolderUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#222] hover:bg-[#333] rounded-lg text-xs font-medium transition-colors text-[#ccc]"
              >
                🎨 OpenArt
              </a>
            )}
            <a
              href={project.claudeChatUrl || 'https://claude.ai/project/01a058c2-28d9-74aa-8477-045978e030ce'}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#d97706] hover:bg-[#b45309] rounded-lg text-xs font-medium transition-colors text-white"
            >
              💬 Chat with Claude
            </a>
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
  const handleFileSelect = (field: string, fileName: string) => {
    onProjectUpdate({ [field]: fileName });
  };

  const markComplete = () => {
    onStageUpdate(stage.id, { status: 'complete' });
  };

  return (
    <div className="max-w-4xl">
      <div className="flex items-center gap-3 mb-6">
        <span className="text-3xl">{stage.icon}</span>
        <div>
          <h3 className="text-xl font-semibold">{stage.name}</h3>
          <p className="text-sm text-[#666]">{stage.description}</p>
        </div>
      </div>

      {/* ─── REFERENCE ─── */}
      {stage.id === 'reference' && (
        <div className="space-y-4">
          {/* Project Links */}
          <div className="bg-[#141414] border border-[#222] rounded-xl p-4">
            <h4 className="text-xs font-medium text-[#888] mb-3">Project Links</h4>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#555] w-24 shrink-0">OpenArt folder:</span>
                <input
                  type="text"
                  className="flex-1 bg-[#0a0a0a] border border-[#222] rounded-lg px-3 py-1.5 text-xs text-[#ccc] placeholder-[#444] focus:outline-none focus:border-green-800"
                  placeholder="Paste OpenArt folder URL here..."
                  defaultValue={project.openartFolderUrl || ''}
                  onChange={(e) => onProjectUpdate({ openartFolderUrl: e.target.value })}
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#555] w-24 shrink-0">Claude chat:</span>
                <input
                  type="text"
                  className="flex-1 bg-[#0a0a0a] border border-[#222] rounded-lg px-3 py-1.5 text-xs text-[#ccc] placeholder-[#444] focus:outline-none focus:border-green-800"
                  placeholder="Paste Claude chat URL here..."
                  defaultValue={project.claudeChatUrl || ''}
                  onChange={(e) => onProjectUpdate({ claudeChatUrl: e.target.value })}
                />
              </div>
            </div>
          </div>

          <UploadCard
            title="Reference Video"
            description="Upload the video ad you want to adapt"
            accept="video/*"
            currentFile={project.referenceVideo}
            onFileSelect={(name) => handleFileSelect('referenceVideo', name)}
          />
          <div className="bg-[#141414] border border-[#222] rounded-xl p-5">
            <h4 className="text-sm font-medium mb-1">Video Transcript</h4>
            <p className="text-xs text-[#666] mb-3">Paste the full transcript of the reference video</p>
            <textarea
              className="w-full h-48 bg-[#0a0a0a] border border-[#222] rounded-lg p-4 text-sm text-[#ccc] resize-none focus:outline-none focus:border-green-800"
              placeholder="Paste the reference video transcript here..."
              defaultValue={project.transcript || ''}
              onChange={(e) => onProjectUpdate({ transcript: e.target.value })}
              dir="auto"
            />
          </div>
          <StatusBar
            status={stage.status}
            onApprove={markComplete}
            approveLabel="Reference Ready"
          />
        </div>
      )}

      {/* ─── SCRIPT ─── */}
      {stage.id === 'script' && (
        <div className="space-y-4">
          <div className="bg-[#141414] border border-[#222] rounded-xl p-5">
            <h4 className="text-sm font-medium mb-3">Script</h4>
            <textarea
              className="w-full h-64 bg-[#0a0a0a] border border-[#222] rounded-lg p-4 text-sm text-[#ccc] resize-none focus:outline-none focus:border-green-800"
              placeholder="النص سيظهر هنا...&#10;&#10;الصق النص العربي هنا أو اكتبه مباشرة."
              defaultValue={project.script || ''}
              onChange={(e) => onProjectUpdate({ script: e.target.value })}
              dir="rtl"
            />
          </div>
          <HowItWorks
            items={[
              'Paste the script Claude wrote for you in the chat',
              'Iterate on it with Claude in this chat session',
              'Once finalized, paste the approved version and click Approve',
            ]}
          />
          <StatusBar
            status={stage.status}
            onApprove={markComplete}
            approveLabel="Approve Script"
          />
        </div>
      )}

      {/* ─── VOICEOVER ─── */}
      {stage.id === 'voiceover' && (
        <div className="space-y-4">
          <UploadCard
            title="Voiceover Recording"
            description="Upload the voiceover audio file (MP3 or WAV)"
            accept="audio/*"
            currentFile={project.voiceover}
            onFileSelect={(name) => handleFileSelect('voiceover', name)}
          />
          <HowItWorks
            items={[
              'Record the voiceover matching the approved script',
              'Upload the audio file here',
              'Claude will analyze the VO timing in the chat',
            ]}
          />
          <StatusBar
            status={stage.status}
            onApprove={markComplete}
            approveLabel="Approve Voiceover"
          />
        </div>
      )}

      {/* ─── IMAGES ─── */}
      {stage.id === 'images' && (
        <div className="space-y-4">
          <div className="bg-[#141414] border border-[#222] rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-sm font-medium">Reference Images</h4>
              <span className="text-[10px] text-[#555]">{project.images.length} images</span>
            </div>
            {project.images.length > 0 ? (
              <div className="grid grid-cols-3 gap-3">
                {project.images.map((img, i) => (
                  <div key={i} className="relative group">
                    <div className="aspect-[9/16] bg-[#0a0a0a] border border-[#222] rounded-lg overflow-hidden">
                      <img
                        src={img.url}
                        alt={img.label || `Shot ${i + 1}`}
                        className="w-full h-full object-cover"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                      />
                    </div>
                    {img.label && (
                      <p className="text-[10px] text-[#555] mt-1 truncate">{img.label}</p>
                    )}
                    <button
                      onClick={() => {
                        const updated = project.images.filter((_, idx) => idx !== i);
                        onProjectUpdate({ images: updated });
                      }}
                      className="absolute top-1 right-1 w-5 h-5 bg-black/70 rounded-full text-[#888] hover:text-red-400 text-xs opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon="🖼️"
                title="No images yet"
                subtitle="Generate images with Claude in the chat, then paste URLs here"
              />
            )}
          </div>
          <AddUrlCard
            placeholder="Paste OpenArt image URL..."
            buttonLabel="Add Image"
            onAdd={(url, label) => {
              onProjectUpdate({ images: [...project.images, { url, label }] });
            }}
          />
          {project.openartFolderUrl && (
            <a
              href={project.openartFolderUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-[#666] hover:text-green-400 transition-colors"
            >
              🎨 View OpenArt folder →
            </a>
          )}
          <HowItWorks
            items={[
              'Tell Claude what shots you need in the chat',
              'Claude generates them on OpenArt (NanoBanana 2 model)',
              'Claude gives you the image URLs — paste them here',
              'Once all shots are approved, mark this stage complete',
            ]}
          />
          <StatusBar
            status={stage.status}
            onApprove={markComplete}
            approveLabel="Images Approved"
          />
        </div>
      )}

      {/* ─── CLIPS ─── */}
      {stage.id === 'clips' && (
        <div className="space-y-4">
          <div className="bg-[#141414] border border-[#222] rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-sm font-medium">Animated Clips</h4>
              <span className="text-[10px] text-[#555]">{project.clips.length} clips</span>
            </div>
            {project.clips.length > 0 ? (
              <div className="grid grid-cols-4 gap-3">
                {project.clips.map((clip, i) => (
                  <div key={i} className="relative group">
                    <div className="aspect-[9/16] bg-[#0a0a0a] border border-[#222] rounded-lg overflow-hidden flex items-center justify-center">
                      <video
                        src={clip.url}
                        className="w-full h-full object-cover"
                        muted
                        playsInline
                        onMouseEnter={(e) => (e.target as HTMLVideoElement).play().catch(() => {})}
                        onMouseLeave={(e) => { const v = e.target as HTMLVideoElement; v.pause(); v.currentTime = 0; }}
                      />
                    </div>
                    {clip.label && (
                      <p className="text-[10px] text-[#555] mt-1 truncate">{clip.label}</p>
                    )}
                    <button
                      onClick={() => {
                        const updated = project.clips.filter((_, idx) => idx !== i);
                        onProjectUpdate({ clips: updated });
                      }}
                      className="absolute top-1 right-1 w-5 h-5 bg-black/70 rounded-full text-[#888] hover:text-red-400 text-xs opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon="🎞️"
                title="No clips yet"
                subtitle="Claude animates images into clips — paste the URLs here"
              />
            )}
          </div>
          <AddUrlCard
            placeholder="Paste video clip URL..."
            buttonLabel="Add Clip"
            onAdd={(url, label) => {
              onProjectUpdate({ clips: [...project.clips, { url, label }] });
            }}
          />
          <HowItWorks
            items={[
              'Claude animates approved images into 5s video clips (Wan 3.0)',
              'Claude gives you the clip URLs — paste them here',
              'Hover over clips to preview them',
              'Once all clips are approved, mark this stage complete',
            ]}
          />
          <StatusBar
            status={stage.status}
            onApprove={markComplete}
            approveLabel="Clips Approved"
          />
        </div>
      )}

      {/* ─── ASSEMBLY ─── */}
      {stage.id === 'assembly' && (
        <div className="space-y-4">
          <div className="bg-[#141414] border border-[#222] rounded-xl p-5">
            <h4 className="text-sm font-medium mb-4">Final Assembly</h4>
            {project.finalVideo ? (
              <div className="aspect-video bg-[#0a0a0a] border border-green-900 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <span className="text-3xl block mb-2">✅</span>
                  <p className="text-sm text-green-400 font-medium">{project.finalVideo}</p>
                  <p className="text-[10px] text-[#555] mt-1">Final video exported</p>
                </div>
              </div>
            ) : (
              <div>
                <EmptyState
                  icon="🎯"
                  title="Ready to assemble"
                  subtitle="Claude will combine clips + VO + overlays into the final video"
                />
                <div className="grid grid-cols-3 gap-3 mt-4">
                  <StatusPill label="Voiceover" value={project.voiceover || 'Not uploaded'} done={!!project.voiceover} />
                  <StatusPill label="Clips" value={`${project.clips.length} clips`} done={project.clips.length > 0} />
                  <StatusPill label="Script" value={project.script ? 'Ready' : 'Not written'} done={!!project.script} />
                </div>
              </div>
            )}
          </div>
          <HowItWorks
            items={[
              'Tell Claude to assemble the final video in the chat',
              'Claude sequences clips, syncs VO, adds overlays and captions',
              'Review the export — request changes until it\'s right',
              'Final MP4 delivered for download',
            ]}
          />
          <StatusBar
            status={stage.status}
            onApprove={() => {
              if (!project.finalVideo) {
                const name = prompt('Final video filename:', 'TERRA_Ad_final.mp4');
                if (name) onProjectUpdate({ finalVideo: name });
              }
              markComplete();
            }}
            approveLabel="Mark Complete"
          />
        </div>
      )}
    </div>
  );
}

/* ─── Add URL Card ─── */
function AddUrlCard({
  placeholder,
  buttonLabel,
  onAdd,
}: {
  placeholder: string;
  buttonLabel: string;
  onAdd: (url: string, label?: string) => void;
}) {
  const [url, setUrl] = useState('');
  const [label, setLabel] = useState('');

  const handleAdd = () => {
    if (!url.trim()) return;
    onAdd(url.trim(), label.trim() || undefined);
    setUrl('');
    setLabel('');
  };

  return (
    <div className="bg-[#141414] border border-[#222] rounded-xl p-4">
      <div className="flex gap-2">
        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
          placeholder={placeholder}
          className="flex-1 bg-[#0a0a0a] border border-[#222] rounded-lg px-3 py-2 text-sm text-white placeholder-[#444] focus:outline-none focus:border-green-800"
        />
        <input
          type="text"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
          placeholder="Label (optional)"
          className="w-36 bg-[#0a0a0a] border border-[#222] rounded-lg px-3 py-2 text-sm text-white placeholder-[#444] focus:outline-none focus:border-green-800"
        />
        <button
          onClick={handleAdd}
          disabled={!url.trim()}
          className="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-[#333] disabled:text-[#666] rounded-lg text-xs font-medium transition-colors shrink-0"
        >
          {buttonLabel}
        </button>
      </div>
    </div>
  );
}

/* ─── Reusable Components ─── */

function StatusBar({ status, onApprove, approveLabel }: { status: string; onApprove: () => void; approveLabel: string }) {
  if (status === 'complete') {
    return (
      <div className="flex items-center gap-2 px-4 py-3 bg-[#0d1f0d] border border-green-900/50 rounded-lg">
        <span className="text-green-400">✓</span>
        <span className="text-sm text-green-300">Stage complete</span>
      </div>
    );
  }
  return (
    <button
      onClick={onApprove}
      className="px-5 py-2.5 bg-green-600 hover:bg-green-700 rounded-lg text-sm font-medium transition-colors"
    >
      ✓ {approveLabel}
    </button>
  );
}

function EmptyState({ icon, title, subtitle }: { icon: string; title: string; subtitle: string }) {
  return (
    <div className="aspect-video bg-[#0a0a0a] border border-[#222] rounded-lg flex items-center justify-center">
      <div className="text-center px-6">
        <span className="text-3xl block mb-2">{icon}</span>
        <p className="text-sm text-[#555]">{title}</p>
        <p className="text-xs text-[#333] mt-1">{subtitle}</p>
      </div>
    </div>
  );
}

function StatusPill({ label, value, done }: { label: string; value: string; done: boolean }) {
  return (
    <div className={`bg-[#0a0a0a] border rounded-lg p-3 ${done ? 'border-green-900/50' : 'border-[#222]'}`}>
      <p className="text-[10px] text-[#555] mb-1">{label}</p>
      <div className="flex items-center gap-1.5">
        {done && <span className="text-green-400 text-xs">✓</span>}
        <p className={`text-xs ${done ? 'text-green-300' : 'text-[#666]'}`}>{value}</p>
      </div>
    </div>
  );
}

function HowItWorks({ items }: { items: string[] }) {
  return (
    <div className="bg-[#111] border border-[#1a1a1a] rounded-xl p-4">
      <h4 className="text-xs font-medium text-[#555] mb-2">How it works</h4>
      <ul className="space-y-1.5">
        {items.map((item, i) => (
          <li key={i} className="text-xs text-[#444] flex items-start gap-2">
            <span className="text-green-700 mt-0.5 font-mono text-[10px]">{i + 1}.</span>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function UploadCard({
  title,
  description,
  accept,
  currentFile,
  onFileSelect,
}: {
  title: string;
  description: string;
  accept: string;
  currentFile?: string;
  onFileSelect: (fileName: string) => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const handleFile = (file: File) => {
    onFileSelect(file.name);
  };

  return (
    <div className="bg-[#141414] border border-[#222] rounded-xl p-5">
      <h4 className="text-sm font-medium mb-1">{title}</h4>
      <p className="text-xs text-[#666] mb-4">{description}</p>
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
        }}
      />
      {currentFile ? (
        <div className="flex items-center gap-3 p-3 bg-[#0a0a0a] border border-green-900 rounded-lg">
          <span className="text-green-400">✓</span>
          <span className="text-sm text-green-300 truncate">{currentFile}</span>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="ml-auto text-xs text-[#666] hover:text-white shrink-0"
          >
            Replace
          </button>
        </div>
      ) : (
        <button
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            const file = e.dataTransfer.files?.[0];
            if (file) handleFile(file);
          }}
          className={`upload-zone w-full p-8 rounded-lg flex flex-col items-center justify-center cursor-pointer ${dragOver ? 'drag-over' : ''}`}
        >
          <span className="text-2xl mb-2">📁</span>
          <p className="text-xs text-[#666]">Click to choose a file or drag and drop</p>
          <p className="text-[10px] text-[#444] mt-1">Accepts {accept}</p>
        </button>
      )}
    </div>
  );
}
