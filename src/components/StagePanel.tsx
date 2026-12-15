'use client';

import { useState } from 'react';
import { Stage, Project } from '@/types';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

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
    const fileName = prompt(`Enter file name for ${field}:`);
    if (fileName) {
      onProjectUpdate({ [field]: fileName });
      onStageUpdate(stage.id, { status: 'complete' });
    }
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

      {/* REFERENCE STAGE */}
      {stage.id === 'reference' && (
        <div className="space-y-4">
          <UploadCard
            title="Reference Video"
            description="Upload the video ad you want to adapt"
            accept="video/*"
            currentFile={project.referenceVideo}
            onUpload={() => handleFileUpload('referenceVideo')}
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
          <button
            onClick={markComplete}
            className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg text-xs font-medium transition-colors"
          >
            Reference Ready
          </button>
        </div>
      )}

      {/* SCRIPT STAGE */}
      {stage.id === 'script' && (
        <div className="space-y-4">
          {/* Script Editor */}
          <div className="bg-[#141414] border border-[#222] rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-medium">Script</h4>
              <button
                onClick={markComplete}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg text-xs font-medium transition-colors"
              >
                ✓ Approve Script
              </button>
            </div>
            <textarea
              className="w-full h-52 bg-[#0a0a0a] border border-[#222] rounded-lg p-4 text-sm text-[#ccc] resize-none focus:outline-none focus:border-green-800"
              placeholder="النص سيظهر هنا بعد تحليل الفيديو المرجعي...&#10;&#10;يمكنك أيضاً كتابة أو لصق النص مباشرة."
              defaultValue={project.script || ''}
              onChange={(e) => onProjectUpdate({ script: e.target.value })}
              dir="rtl"
            />
          </div>

          {/* Chat Interface */}
          <ChatPanel stageId="script" />
        </div>
      )}

      {/* VOICEOVER STAGE */}
      {stage.id === 'voiceover' && (
        <div className="space-y-4">
          <UploadCard
            title="Voiceover Recording"
            description="Upload the voiceover audio file"
            accept="audio/*"
            currentFile={project.voiceover}
            onUpload={() => handleFileUpload('voiceover')}
          />
          <button
            onClick={markComplete}
            className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg text-xs font-medium transition-colors"
          >
            ✓ Approve Voiceover
          </button>
        </div>
      )}

      {/* IMAGES STAGE */}
      {stage.id === 'images' && (
        <div className="space-y-4">
          <div className="bg-[#141414] border border-[#222] rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-sm font-medium">Generated Images</h4>
              <button className="px-3 py-1.5 bg-[#222] hover:bg-[#333] rounded-lg text-xs font-medium transition-colors">
                Generate with OpenArt
              </button>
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
            ✓ Images Approved
          </button>
          <ChatPanel stageId="images" />
        </div>
      )}

      {/* CLIPS STAGE */}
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
            ✓ Clips Approved
          </button>
          <ChatPanel stageId="clips" />
        </div>
      )}

      {/* ASSEMBLY STAGE */}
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
          <button
            onClick={() => {
              onProjectUpdate({ finalVideo: 'TERRA_Ad_final.mp4' });
              markComplete();
            }}
            className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg text-xs font-medium transition-colors"
          >
            ✓ Mark Complete
          </button>
          <ChatPanel stageId="assembly" />
        </div>
      )}
    </div>
  );
}

/* ─── Chat Panel ─── */
function ChatPanel({ stageId }: { stageId: string }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const sendMessage = () => {
    if (!input.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date().toLocaleTimeString(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    // Simulate assistant response (will be replaced with real Claude API)
    setTimeout(() => {
      const assistantMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: getPlaceholderResponse(stageId, input.trim()),
        timestamp: new Date().toLocaleTimeString(),
      };
      setMessages(prev => [...prev, assistantMsg]);
      setIsLoading(false);
    }, 1000);
  };

  return (
    <div className="bg-[#141414] border border-[#222] rounded-xl overflow-hidden">
      <div className="px-4 py-3 border-b border-[#222] flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-green-500" />
        <h4 className="text-sm font-medium">Chat with Claude</h4>
        <span className="text-[10px] text-[#555]">— give feedback, request changes</span>
      </div>

      {/* Messages */}
      <div className="h-64 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 && (
          <div className="text-center py-8">
            <p className="text-xs text-[#444]">Start a conversation to iterate on this stage</p>
            <p className="text-[10px] text-[#333] mt-1">e.g. &quot;Change the hook to focus on nylon bristles&quot;</p>
          </div>
        )}
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] px-3 py-2 rounded-lg text-sm ${
                msg.role === 'user'
                  ? 'bg-green-900/40 border border-green-900/60 text-green-100'
                  : 'bg-[#1a1a1a] border border-[#2a2a2a] text-[#ccc]'
              }`}
              dir="auto"
            >
              <p className="whitespace-pre-wrap">{msg.content}</p>
              <p className="text-[9px] text-[#555] mt-1">{msg.timestamp}</p>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-[#1a1a1a] border border-[#2a2a2a] px-3 py-2 rounded-lg">
              <span className="text-xs text-[#666] pulse-dot">Thinking...</span>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-3 border-t border-[#222] flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
          placeholder="Type your feedback..."
          className="flex-1 bg-[#0a0a0a] border border-[#222] rounded-lg px-3 py-2 text-sm text-white placeholder-[#444] focus:outline-none focus:border-green-800"
          dir="auto"
        />
        <button
          onClick={sendMessage}
          disabled={!input.trim() || isLoading}
          className="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-[#333] disabled:text-[#666] rounded-lg text-xs font-medium transition-colors"
        >
          Send
        </button>
      </div>
    </div>
  );
}

function getPlaceholderResponse(stageId: string, userInput: string): string {
  const responses: Record<string, string> = {
    script: `Got it. I'll update the script based on your feedback: "${userInput.slice(0, 50)}..."\n\nThis is a placeholder — once the Claude API is connected, I'll actually rewrite the script in Arabic and update it in the editor above.`,
    images: `Noted. I'll adjust the image generation prompts based on: "${userInput.slice(0, 50)}..."\n\nOnce connected to OpenArt, I'll regenerate the shots with your feedback applied.`,
    clips: `I'll update the video clips based on: "${userInput.slice(0, 50)}..."\n\nOnce connected to the Wan 3.0 API, I'll re-animate the affected shots.`,
    assembly: `I'll adjust the final assembly: "${userInput.slice(0, 50)}..."\n\nOnce the backend is connected, I'll re-cut and re-export the video with your changes.`,
  };
  return responses[stageId] || `Received your feedback. I'll work on that.`;
}

/* ─── Upload Card ─── */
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
