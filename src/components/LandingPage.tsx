import React from 'react';
import {
  Sparkles,
  ShieldCheck,
  Database,
  Brain,
  MessageSquareText,
  Lock,
  ArrowRight,
  ListOrdered,
  Layers,
} from 'lucide-react';

interface LandingPageProps {
  onSignIn: () => void;
  isLoading: boolean;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onSignIn, isLoading }) => {
  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col justify-between selection:bg-amber-500/20 selection:text-amber-300">
      {/* Top Bar */}
      <header className="border-b border-neutral-800/80 bg-neutral-900/60 backdrop-blur-md px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shadow-inner">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-lg text-neutral-100 tracking-tight">Gemini Journal</span>
              <span className="ml-2 text-xs font-mono px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/20">
                Firestore + AI
              </span>
            </div>
          </div>

          <button
            id="landing-signin-header-btn"
            onClick={onSignIn}
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 hover:text-white border border-neutral-700/80 transition-all duration-200 text-sm font-medium disabled:opacity-60"
          >
            {isLoading ? (
              <span className="inline-block w-4 h-4 border-2 border-amber-400 border-t-transparent rounded-full animate-spin"></span>
            ) : (
              <GoogleIcon />
            )}
            Sign In with Google
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-6xl mx-auto px-6 py-16 flex-1 flex flex-col justify-center">
        <div className="text-center max-w-3xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-neutral-900 border border-amber-500/30 text-amber-300 text-xs font-medium tracking-wide shadow-sm">
            <Sparkles className="w-3.5 h-3.5" />
            Empathetic Reflections & Brainstorming with Gemini 3.6 Flash
          </div>

          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-neutral-100 font-editorial leading-tight">
            A private space for your thoughts, reflections, and breakthrough ideas.
          </h1>

          <p className="text-neutral-400 text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
            Write your thoughts in an isolated multi-turn studio. Gemini helps mirror your thoughts,
            spark creative angles, and summarize insights—safely stored in your private Firestore database.
          </p>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              id="landing-hero-signin-btn"
              onClick={onSignIn}
              disabled={isLoading}
              className="w-full sm:w-auto flex items-center justify-center gap-3 px-8 py-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-semibold text-base transition-all duration-200 shadow-lg shadow-amber-500/10 hover:shadow-amber-500/20 disabled:opacity-60 cursor-pointer"
            >
              {isLoading ? (
                <span className="inline-block w-5 h-5 border-2 border-neutral-950 border-t-transparent rounded-full animate-spin"></span>
              ) : (
                <GoogleIcon className="w-5 h-5" />
              )}
              <span>Continue with Google</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </button>
          </div>

          <div className="flex items-center justify-center gap-6 pt-4 text-xs text-neutral-400">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Zero passwords stored</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Lock className="w-4 h-4 text-amber-400" />
              <span>Owner-isolated Firestore</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Brain className="w-4 h-4 text-sky-400" />
              <span>Gemini 3.6 Flash</span>
            </div>
          </div>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-20">
          <div className="p-6 rounded-2xl bg-neutral-900/60 border border-neutral-800/80 hover:border-neutral-700 transition-all duration-200 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <MessageSquareText className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-semibold text-neutral-100">Multi-Turn Reflections</h3>
            <p className="text-sm text-neutral-400 leading-relaxed">
              Explore your thoughts continuously. Switch between Deep Reflection, Idea Brainstorming, Action Items, and Alternative Perspectives.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-neutral-900/60 border border-neutral-800/80 hover:border-neutral-700 transition-all duration-200 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400">
              <ListOrdered className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-semibold text-neutral-100">Automated Summaries</h3>
            <p className="text-sm text-neutral-400 leading-relaxed">
              Gemini distills lengthy reflections into crisp executive summaries, key takeaways, and concrete action steps with one click.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-neutral-900/60 border border-neutral-800/80 hover:border-neutral-700 transition-all duration-200 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <Database className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-semibold text-neutral-100">Private Firestore Security</h3>
            <p className="text-sm text-neutral-400 leading-relaxed">
              Each user’s reflections are strictly bound to their authenticated UID. No user can read, search, or access another user’s entries.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-neutral-800/80 py-6 px-6 text-center text-xs text-neutral-400">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>© {new Date().getFullYear()} Gemini Reflection Journal. Powered by Google AI Studio & Firebase.</p>
          <div className="flex items-center gap-4 text-neutral-400">
            <span>Client-side Token Isolation</span>
            <span>•</span>
            <span>Server-side Gemini Proxy</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

function GoogleIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.36 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.36 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
      />
    </svg>
  );
}
