import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import {
  Send,
  Sparkles,
  Brain,
  Lightbulb,
  Target,
  Compass,
  FileText,
  Copy,
  Check,
  Download,
  Smile,
  Tag,
  Share2,
  Trash2,
  CornerDownLeft,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';
import {
  JournalEntry,
  JournalMessage,
  ReflectionMode,
} from '../types';

interface ReflectionStudioProps {
  entry: JournalEntry;
  onUpdateEntry: (updated: Partial<JournalEntry>) => void;
  onSendMessage: (content: string, mode: ReflectionMode) => Promise<void>;
  onGenerateSummary: () => Promise<void>;
  onOpenPromptsModal: () => void;
  isGenerating: boolean;
  isSummarizing: boolean;
}

const MODES: {
  id: ReflectionMode;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
}[] = [
  {
    id: 'reflection',
    label: 'Deep Reflection',
    icon: Compass,
    description: 'Empathetic mirroring, deep self-awareness & inquiry',
  },
  {
    id: 'brainstorm',
    label: 'Idea Brainstorm',
    icon: Lightbulb,
    description: 'Creative angles, branching possibilities & lateral thinking',
  },
  {
    id: 'action_items',
    label: 'Action Strategy',
    icon: Target,
    description: 'Concrete next steps, milestone breakdowns & momentum',
  },
  {
    id: 'perspective',
    label: 'Perspective Shift',
    icon: Brain,
    description: 'Challenging blind spots, Socratic queries & re-framing',
  },
];

const MOODS = [
  'Thoughtful',
  'Inspired',
  'Focused',
  'Challenged',
  'Grateful',
  'Calm',
  'Determined',
];

const TOPICS = [
  'Personal Growth',
  'Strategy & Work',
  'Creative Ideas',
  'Gratitude & Peace',
  'Problem Solving',
  'Freeform',
];

export const ReflectionStudio: React.FC<ReflectionStudioProps> = ({
  entry,
  onUpdateEntry,
  onSendMessage,
  onGenerateSummary,
  onOpenPromptsModal,
  isGenerating,
  isSummarizing,
}) => {
  const [inputContent, setInputContent] = useState('');
  const [activeMode, setActiveMode] = useState<ReflectionMode>('reflection');
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const [suggestedPrompts, setSuggestedPrompts] = useState<string[]>([
    'What feels most significant about this right now?',
    'What assumptions am I making here?',
    'What would a courageous next step look like?',
  ]);

  // Sync suggested prompts from entry if available
  useEffect(() => {
    const nextQuestions =
      entry.structuredSummary?.suggestedNextQuestions ||
      entry.suggestedNextQuestions;
    if (nextQuestions && nextQuestions.length > 0) {
      setSuggestedPrompts(nextQuestions);
    } else {
      // Mode-specific fallback prompts
      if (activeMode === 'brainstorm') {
        setSuggestedPrompts([
          'What are 3 alternative angles to approach this?',
          'If resources were unlimited, what would I try?',
          'What is an unconventional experiment here?',
        ]);
      } else if (activeMode === 'action_items') {
        setSuggestedPrompts([
          'What is the immediate 15-minute micro-action?',
          'What could block execution and how do I prevent it?',
          'How will I define and measure success?',
        ]);
      } else if (activeMode === 'perspective') {
        setSuggestedPrompts([
          'How will I look back on this 5 years from now?',
          'What would a trusted mentor advise in this moment?',
          'What opportunities are hidden within this constraint?',
        ]);
      } else {
        setSuggestedPrompts([
          'What feels most significant about this right now?',
          'What assumptions am I making here?',
          'What would a courageous next step look like?',
        ]);
      }
    }
  }, [entry.suggestedNextQuestions, entry.structuredSummary, activeMode]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll when messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [entry.messages, isGenerating]);

  // Adjust textarea height dynamically
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputContent(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 240)}px`;
    }
  };

  const handleSend = async (customText?: string) => {
    const textToSend = (customText || inputContent).trim();
    if (!textToSend || isGenerating) return;

    if (textToSend.length > 10000) {
      alert('Reflection text is too long (maximum 10,000 characters).');
      return;
    }

    setInputContent('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }

    await onSendMessage(textToSend, activeMode);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleCopyMessage = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedMessageId(id);
    setTimeout(() => setCopiedMessageId(null), 2000);
  };

  const handleExportMarkdown = () => {
    const summaryText =
      entry.structuredSummary?.executiveSummary || entry.summary;
    const keyTakeaways =
      entry.structuredSummary?.keyTakeaways || entry.keyTakeaways || [];
    const actionItems =
      entry.structuredSummary?.actionItems || entry.actionItems || [];

    const transcript = [
      `# ${entry.title || 'Journal Reflection'}`,
      `**Date:** ${new Date(entry.createdAt).toLocaleDateString()} | **Topic:** ${entry.topic} | **Mood:** ${entry.mood}`,
      summaryText ? `\n## Executive Summary\n${summaryText}\n` : '',
      keyTakeaways.length > 0
        ? `## Key Takeaways\n${keyTakeaways.map((t, idx) => `${idx + 1}. ${t}`).join('\n')}\n`
        : '',
      actionItems.length > 0
        ? `## Action Items\n${actionItems
            .map((a) =>
              typeof a === 'string'
                ? `- [ ] ${a}`
                : `- [${a.completed ? 'x' : ' '}] ${a.text}`
            )
            .join('\n')}\n`
        : '',
      '## Reflection Conversation\n',
      ...entry.messages.map(
        (m) =>
          `### ${m.role === 'user' ? 'You' : 'Gemini 3.6 Flash'}\n_${new Date(
            m.timestamp
          ).toLocaleTimeString()}_\n\n${m.content}\n`
      ),
    ]
      .filter(Boolean)
      .join('\n');

    const blob = new Blob([transcript], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(entry.title || 'reflection').toLowerCase().replace(/\s+/g, '-')}-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="flex-1 flex flex-col h-[calc(100vh-57px)] bg-neutral-950 overflow-hidden">
      {/* Header Bar */}
      <div className="border-b border-neutral-800 bg-neutral-900/40 px-6 py-3 flex flex-wrap items-center justify-between gap-4">
        {/* Title & Category Input */}
        <div className="flex-1 min-w-[260px] space-y-1">
          <input
            id="entry-title-input"
            type="text"
            value={entry.title}
            onChange={(e) => onUpdateEntry({ title: e.target.value })}
            placeholder="Untitled Reflection..."
            className="w-full bg-transparent font-editorial font-semibold text-lg md:text-xl text-neutral-100 placeholder-neutral-400 focus:outline-none border-b border-transparent focus:border-amber-500/40 transition-colors"
          />

          <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-400">
            {/* Topic dropdown */}
            <div className="flex items-center gap-1">
              <Tag className="w-3 h-3 text-neutral-400" />
              <select
                id="entry-topic-select"
                value={entry.topic}
                onChange={(e) => onUpdateEntry({ topic: e.target.value })}
                className="bg-neutral-900 border border-neutral-800 rounded-md px-2 py-0.5 text-xs text-neutral-300 focus:outline-none focus:border-amber-500/50"
              >
                {TOPICS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            {/* Mood selector */}
            <div className="flex items-center gap-1">
              <Smile className="w-3 h-3 text-neutral-400" />
              <select
                id="entry-mood-select"
                value={entry.mood}
                onChange={(e) => onUpdateEntry({ mood: e.target.value })}
                className="bg-neutral-900 border border-neutral-800 rounded-md px-2 py-0.5 text-xs text-amber-300 focus:outline-none focus:border-amber-500/50"
              >
                {MOODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            id="summarize-entry-btn"
            onClick={onGenerateSummary}
            disabled={isSummarizing || entry.messages.length === 0}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-medium transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            title="Generate structured AI executive summary & takeaways"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isSummarizing ? 'Summarizing...' : 'Summarize Insights'}</span>
          </button>

          <button
            id="export-entry-markdown-btn"
            onClick={handleExportMarkdown}
            className="p-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-300 border border-neutral-800 transition-colors"
            title="Export as Markdown"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Mode Selector Pill Bar */}
      <div className="px-6 py-2 border-b border-neutral-800/80 bg-neutral-950 flex items-center gap-2 overflow-x-auto no-scrollbar">
        <span className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider mr-1 shrink-0">
          Gemini Mode:
        </span>
        {MODES.map((mode) => {
          const Icon = mode.icon;
          const isActive = activeMode === mode.id;
          return (
            <button
              key={mode.id}
              onClick={() => setActiveMode(mode.id)}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
                isActive
                  ? 'bg-amber-500 text-neutral-950 shadow-sm font-semibold'
                  : 'bg-neutral-900 text-neutral-400 hover:text-neutral-200 border border-neutral-800/80'
              }`}
              title={mode.description}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{mode.label}</span>
            </button>
          );
        })}
      </div>

      {/* Messages Stream */}
      <div className="flex-1 overflow-y-auto px-4 md:px-8 py-6 space-y-6">
        {entry.messages.length === 0 ? (
          <div className="max-w-2xl mx-auto text-center py-12 space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mx-auto shadow-inner">
              <Compass className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-editorial font-semibold text-neutral-100">
              What is on your mind today?
            </h3>
            <p className="text-sm text-neutral-400 max-w-md mx-auto leading-relaxed">
              Pour your unedited thoughts, questions, or project strategies below.
              Gemini 3.6 Flash is ready to mirror, question, or brainstorm alongside you.
            </p>

            {/* Quick Inspiration Button */}
            <div className="pt-2">
              <button
                id="open-prompts-modal-btn"
                onClick={onOpenPromptsModal}
                className="inline-flex items-center gap-1.5 text-xs text-amber-400 hover:text-amber-300 px-3.5 py-1.5 rounded-full bg-neutral-900 border border-neutral-800 hover:border-amber-500/30 transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Browse Guided Reflection Prompts
              </button>
            </div>
          </div>
        ) : (
          entry.messages.map((message) => {
            const isUser = message.role === 'user';
            return (
              <div
                key={message.id}
                className={`max-w-3xl mx-auto flex flex-col ${
                  isUser ? 'items-end' : 'items-start'
                }`}
              >
                {/* Author badge */}
                <div className="flex items-center gap-2 mb-1.5 px-1 text-[11px] text-neutral-400 font-mono">
                  <span>{isUser ? 'You' : 'Gemini 3.6 Flash'}</span>
                  <span>•</span>
                  <span>
                    {new Date(message.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                  {!isUser && message.mode && (
                    <span className="px-1.5 py-0.2 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20 text-[10px]">
                      {message.mode}
                    </span>
                  )}
                </div>

                {/* Bubble */}
                <div
                  className={`relative group rounded-2xl px-5 py-4 max-w-full text-sm leading-relaxed transition-all shadow-sm ${
                    isUser
                      ? 'bg-neutral-900 text-neutral-100 border border-neutral-800 font-sans'
                      : 'bg-neutral-900/70 text-neutral-200 border border-neutral-800/90'
                  }`}
                >
                  {isUser ? (
                    <p className="whitespace-pre-wrap font-sans">{message.content}</p>
                  ) : (
                    <div className="markdown-content">
                      <ReactMarkdown>{message.content}</ReactMarkdown>
                    </div>
                  )}

                  {/* Copy message button */}
                  <button
                    onClick={() => handleCopyMessage(message.id, message.content)}
                    className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-md bg-neutral-800/80 text-neutral-400 hover:text-neutral-200"
                    title="Copy text"
                  >
                    {copiedMessageId === message.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>
            );
          })
        )}

        {/* Live Loading Indicator */}
        {isGenerating && (
          <div className="max-w-3xl mx-auto flex flex-col items-start space-y-2">
            <div className="flex items-center gap-2 text-[11px] text-amber-400/90 font-mono">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
              <span>Synthesizing with Gemini 3.6 Flash...</span>
            </div>
            <div className="p-4 rounded-2xl bg-neutral-900/60 border border-neutral-800 flex items-center gap-3 text-neutral-400 text-xs">
              <RefreshCw className="w-4 h-4 animate-spin text-amber-400" />
              <span>Analyzing thoughts, mirroring sentiment, and preparing thoughtful inquiry...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Follow-up Prompts */}
      {entry.messages.length > 0 && !isGenerating && (
        <div className="px-6 py-2 bg-neutral-950/80 border-t border-neutral-800/60 max-w-4xl mx-auto w-full">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            <span className="text-[11px] text-neutral-400 flex items-center gap-1 shrink-0">
              <Sparkles className="w-3 h-3 text-amber-400" /> Explore next:
            </span>
            {suggestedPrompts.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(prompt)}
                className="text-xs px-3 py-1 rounded-full bg-neutral-900 border border-neutral-800 hover:border-amber-500/40 text-neutral-300 hover:text-amber-200 transition-all whitespace-nowrap shrink-0"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Studio Bar */}
      <div className="p-4 md:p-6 border-t border-neutral-800 bg-neutral-950/95 backdrop-blur-md">
        <div className="max-w-4xl mx-auto relative rounded-2xl bg-neutral-900 border border-neutral-800 focus-within:border-amber-500/50 transition-colors p-3 shadow-lg">
          <textarea
            ref={textareaRef}
            id="reflection-input-textarea"
            rows={2}
            value={inputContent}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder={`Write your reflection in "${activeMode}" mode... (Press Cmd+Enter to reflect)`}
            className="w-full bg-transparent text-sm text-neutral-100 placeholder-neutral-400 resize-none focus:outline-none leading-relaxed"
          />

          <div className="flex items-center justify-between pt-2 border-t border-neutral-800/80 text-xs text-neutral-400">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onOpenPromptsModal}
                className="flex items-center gap-1 text-neutral-400 hover:text-amber-300 transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Prompt Bank</span>
              </button>

              <span className="hidden sm:inline text-neutral-400">•</span>
              <span className="hidden sm:inline text-[11px] text-neutral-400">
                {inputContent.length} chars
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="hidden md:inline text-[11px] text-neutral-400 font-mono">
                ⌘ + Enter
              </span>
              <button
                id="send-reflection-btn"
                type="button"
                onClick={() => handleSend()}
                disabled={!inputContent.trim() || isGenerating}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-semibold text-xs transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <span>Reflect</span>
                <Send className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};
