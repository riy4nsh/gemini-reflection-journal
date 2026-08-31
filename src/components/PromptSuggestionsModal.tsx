import React, { useState } from 'react';
import {
  X,
  Sparkles,
  RefreshCw,
  Compass,
  Briefcase,
  Lightbulb,
  Heart,
  HelpCircle,
  ArrowRight,
} from 'lucide-react';
import { getAuthToken } from '../lib/firebase';

interface PromptSuggestionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPrompt: (promptText: string, topic?: string) => void;
}

const STATIC_PROMPTS: { [category: string]: { icon: React.ComponentType<{ className?: string }>; prompts: string[] } } = {
  'Personal Growth': {
    icon: Compass,
    prompts: [
      'What is a belief or habit that served me well in the past, but is now holding me back?',
      'What are 3 things I am deeply grateful for this week, and why do they matter?',
      'What is an unspoken boundary I need to establish with myself or others?',
      'If I looked back at this year 10 years from now, what will I wish I had prioritized today?',
    ],
  },
  'Strategy & Work': {
    icon: Briefcase,
    prompts: [
      'What is the single highest-leverage priority on my plate that I am secretly avoiding?',
      'If I had to achieve my 6-month goal in 4 weeks, what non-essential tasks would I cut?',
      'Where is communication breaking down in my current projects, and how can I clarify expectations?',
      'What does ideal progress look like for the upcoming week?',
    ],
  },
  'Creative Ideas': {
    icon: Lightbulb,
    prompts: [
      'What happens if I invert my current project assumption and do the exact opposite?',
      'What is a wild, unconstrained idea I have discarded because it sounded too eccentric?',
      'How would an architect, a musician, or a philosopher approach this current problem?',
      'What exciting concept or curiosity have I not given myself permission to explore?',
    ],
  },
  'Gratitude & Peace': {
    icon: Heart,
    prompts: [
      'What quiet moment today brought an unexpected sense of calm or appreciation?',
      'Who is someone who supported me recently, and how can I express genuine appreciation?',
      'What simple pleasure did I experience today that cost nothing?',
      'How can I offer myself more grace and patience during this transition?',
    ],
  },
  'Problem Solving': {
    icon: HelpCircle,
    prompts: [
      'What is the core root obstacle versus the visible surface symptoms?',
      'What are 3 alternative solutions, ranging from safe to completely unconventional?',
      'What is the worst-case consequence if I take no action, and can I survive it?',
      'Who possesses the knowledge or perspective to help unlock this knot?',
    ],
  },
};

export const PromptSuggestionsModal: React.FC<PromptSuggestionsModalProps> = ({
  isOpen,
  onClose,
  onSelectPrompt,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('Personal Growth');
  const [isFetchingDynamic, setIsFetchingDynamic] = useState(false);
  const [dynamicPrompts, setDynamicPrompts] = useState<{ [cat: string]: string[] }>({});

  if (!isOpen) return null;

  const currentCategoryData = STATIC_PROMPTS[selectedCategory];
  const activePrompts =
    dynamicPrompts[selectedCategory] || currentCategoryData.prompts;

  const handleFetchAiPrompts = async () => {
    try {
      setIsFetchingDynamic(true);
      const authToken = await getAuthToken();
      const res = await fetch('/api/gemini/prompts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({ category: selectedCategory }),
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.prompts) && data.prompts.length > 0) {
          setDynamicPrompts((prev) => ({
            ...prev,
            [selectedCategory]: data.prompts,
          }));
        }
      }
    } catch (e) {
      console.warn('Failed to fetch dynamic prompts:', e);
    } finally {
      setIsFetchingDynamic(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl w-full max-w-2xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-neutral-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-semibold text-neutral-100 text-sm md:text-base">
                Reflection Prompt Bank
              </h3>
              <p className="text-xs text-neutral-400">
                Catalysts for deep thought & introspection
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

        {/* Category Selector */}
        <div className="px-6 py-3 border-b border-neutral-800/80 bg-neutral-950 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {Object.keys(STATIC_PROMPTS).map((category) => {
            const Icon = STATIC_PROMPTS[category].icon;
            const isSelected = selectedCategory === category;
            return (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all whitespace-nowrap ${
                  isSelected
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    : 'bg-neutral-900 text-neutral-400 hover:text-neutral-200 border border-neutral-800/60'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{category}</span>
              </button>
            );
          })}
        </div>

        {/* Prompts List */}
        <div className="p-6 overflow-y-auto space-y-3 flex-1">
          <div className="flex items-center justify-between pb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Selected Prompts
            </span>
            <button
              onClick={handleFetchAiPrompts}
              disabled={isFetchingDynamic}
              className="text-xs text-amber-400 hover:text-amber-300 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-neutral-800/80 hover:bg-neutral-800 border border-neutral-700 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-3 h-3 ${isFetchingDynamic ? 'animate-spin' : ''}`} />
              <span>Generate Fresh AI Prompts</span>
            </button>
          </div>

          {activePrompts.map((prompt, idx) => (
            <div
              key={idx}
              onClick={() => {
                onSelectPrompt(prompt, selectedCategory);
                onClose();
              }}
              className="group p-4 rounded-xl bg-neutral-950/60 hover:bg-neutral-950 border border-neutral-800/80 hover:border-amber-500/40 cursor-pointer transition-all duration-200 flex items-center justify-between gap-4"
            >
              <p className="text-xs md:text-sm text-neutral-300 group-hover:text-neutral-100 leading-relaxed font-sans">
                "{prompt}"
              </p>
              <div className="w-7 h-7 rounded-lg bg-neutral-900 group-hover:bg-amber-500/20 text-neutral-400 group-hover:text-amber-300 flex items-center justify-center shrink-0 transition-colors">
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>
          ))}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 border-t border-neutral-800 bg-neutral-950 flex items-center justify-between text-xs text-neutral-400">
          <span>Click any prompt to begin reflection</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
