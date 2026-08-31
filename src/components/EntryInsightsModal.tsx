import React, { useState } from 'react';
import {
  X,
  Sparkles,
  CheckCircle2,
  ListTodo,
  Smile,
  Tag,
  Copy,
  Check,
  HelpCircle,
  ArrowRight,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import { JournalEntry, ActionItem, StructuredSummary } from '../types';

interface EntryInsightsModalProps {
  isOpen: boolean;
  onClose: () => void;
  entry: JournalEntry;
  onToggleActionItem: (index: number) => Promise<void>;
  onSelectSuggestedQuestion: (question: string) => void;
  saveError?: string | null;
  onRetrySave?: () => void;
}

export const EntryInsightsModal: React.FC<EntryInsightsModalProps> = ({
  isOpen,
  onClose,
  entry,
  onToggleActionItem,
  onSelectSuggestedQuestion,
  saveError,
  onRetrySave,
}) => {
  const [copied, setCopied] = useState(false);
  const [isTogglingIdx, setIsTogglingIdx] = useState<number | null>(null);

  if (!isOpen) return null;

  // Extract structured values safely
  const summaryText =
    entry.structuredSummary?.executiveSummary ||
    entry.summary ||
    'Summary not yet generated for this reflection.';

  const keyTakeaways =
    entry.structuredSummary?.keyTakeaways || entry.keyTakeaways || [];

  // Normalize action items
  const rawActionItems =
    entry.structuredSummary?.actionItems || entry.actionItems || [];
  const actionItems: ActionItem[] = rawActionItems.map((item) => {
    if (typeof item === 'string') {
      return { text: item, completed: false };
    }
    return {
      text: item.text || '',
      completed: Boolean(item.completed),
    };
  });

  const mood = entry.structuredSummary?.mood || entry.mood || 'Thoughtful';
  const category =
    entry.structuredSummary?.category || entry.topic || 'Personal Growth';
  const suggestedQuestions =
    entry.structuredSummary?.suggestedNextQuestions ||
    entry.suggestedNextQuestions ||
    [];

  const handleCopySummary = async () => {
    const markdown = [
      `# Executive Summary: ${entry.title}`,
      `\n${summaryText}`,
      `\n## Key Takeaways`,
      ...keyTakeaways.map((t, idx) => `${idx + 1}. ${t}`),
      `\n## Action Items`,
      ...actionItems.map((a) => `- [${a.completed ? 'x' : ' '}] ${a.text}`),
      `\n## Mood`,
      mood,
      `\n## Category`,
      category,
    ].join('\n');

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(markdown);
      } else {
        // Fallback for older / restricted environments
        const textArea = document.createElement('textarea');
        textArea.value = markdown;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        textArea.remove();
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.warn('Clipboard write failed:', err);
    }
  };

  const handleActionItemClick = async (index: number) => {
    setIsTogglingIdx(index);
    try {
      await onToggleActionItem(index);
    } finally {
      setIsTogglingIdx(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl w-full max-w-2xl max-h-[88vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-neutral-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-semibold text-neutral-100 text-sm md:text-base">
                Reflection Summary & Insights
              </h3>
              <p className="text-xs text-neutral-400">
                Synthesized by Gemini 3.6 Flash
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Retryable Error Banner if Save Failed */}
        {saveError && (
          <div className="bg-rose-950/80 border-b border-rose-800/80 px-6 py-2.5 flex items-center justify-between gap-3 text-xs text-rose-200">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{saveError}</span>
            </div>
            {onRetrySave && (
              <button
                onClick={onRetrySave}
                className="px-2.5 py-1 rounded bg-rose-900 hover:bg-rose-800 text-rose-100 font-medium transition-colors whitespace-nowrap"
              >
                Retry Save
              </button>
            )}
          </div>
        )}

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-sm text-neutral-200">
          {/* Executive Summary */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Executive Summary
            </h4>
            <div className="p-4 rounded-xl bg-neutral-950/80 border border-neutral-800/80 leading-relaxed font-sans text-neutral-200">
              {summaryText}
            </div>
          </div>

          {/* Key Takeaways */}
          {keyTakeaways.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-sky-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" /> Key Takeaways
              </h4>
              <ul className="space-y-2">
                {keyTakeaways.map((takeaway, idx) => (
                  <li
                    key={idx}
                    className="p-3 rounded-xl bg-neutral-950/50 border border-neutral-800/60 flex items-start gap-3"
                  >
                    <span className="w-5 h-5 rounded-full bg-sky-500/10 text-sky-400 flex items-center justify-center text-xs font-mono shrink-0 mt-0.5 font-semibold">
                      {idx + 1}
                    </span>
                    <span className="text-neutral-300 leading-relaxed">{takeaway}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Action Items Checklist */}
          {actionItems.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                  <ListTodo className="w-3.5 h-3.5" /> Action Items
                </h4>
                <span className="text-[11px] text-neutral-400">
                  {actionItems.filter((a) => a.completed).length}/{actionItems.length} completed
                </span>
              </div>
              <div className="space-y-2">
                {actionItems.map((item, idx) => {
                  const isDone = item.completed;
                  return (
                    <div
                      key={idx}
                      onClick={() => handleActionItemClick(idx)}
                      className={`p-3 rounded-xl border flex items-start gap-3 cursor-pointer transition-all duration-200 select-none ${
                        isDone
                          ? 'bg-emerald-950/20 border-emerald-500/30 text-neutral-400'
                          : 'bg-neutral-950/50 border-neutral-800/60 text-neutral-200 hover:border-neutral-700'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isDone}
                        onChange={() => {}} // Handled by parent div onClick
                        disabled={isTogglingIdx === idx}
                        className="mt-1 rounded accent-emerald-500 shrink-0 cursor-pointer w-4 h-4"
                      />
                      <span
                        className={`leading-relaxed flex-1 ${
                          isDone ? 'line-through text-neutral-400' : 'text-neutral-200'
                        }`}
                      >
                        {item.text}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Suggested Next Questions */}
          {suggestedQuestions.length > 0 && (
            <div className="space-y-2.5 pt-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-purple-400 flex items-center gap-1.5">
                <HelpCircle className="w-3.5 h-3.5" /> Suggested Next Questions
              </h4>
              <p className="text-xs text-neutral-400">
                Click any question below to continue exploring in your multi-turn conversation:
              </p>
              <div className="space-y-2">
                {suggestedQuestions.map((question, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      onClose();
                      onSelectSuggestedQuestion(question);
                    }}
                    className="w-full text-left p-3 rounded-xl bg-neutral-950/60 border border-neutral-800 hover:border-purple-500/40 text-neutral-200 hover:text-purple-200 transition-all flex items-center justify-between group"
                  >
                    <span className="text-xs leading-relaxed">{question}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-neutral-400 group-hover:text-purple-400 group-hover:translate-x-0.5 transition-all shrink-0 ml-2" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Mood & Category Tags */}
          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-neutral-800">
            <div>
              <span className="text-xs text-neutral-400 block mb-1">Mood</span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-500/10 text-amber-300 border border-amber-500/20 text-xs font-medium">
                <Smile className="w-3.5 h-3.5" /> {mood}
              </span>
            </div>
            <div>
              <span className="text-xs text-neutral-400 block mb-1">Category</span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-neutral-800 text-neutral-200 border border-neutral-700 text-xs font-medium">
                <Tag className="w-3.5 h-3.5 text-neutral-400" /> {category}
              </span>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-neutral-800 bg-neutral-950 flex items-center justify-between">
          <span className="text-xs text-neutral-400">
            Isolated & Synced with Cloud Firestore
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopySummary}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-medium transition-colors cursor-pointer"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{copied ? 'Copied!' : 'Copy Summary'}</span>
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-semibold transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
