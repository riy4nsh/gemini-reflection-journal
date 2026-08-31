import React, { useState, useMemo } from 'react';
import {
  Search,
  BookOpen,
  Trash2,
  Calendar,
  MessageSquare,
  Sparkles,
  Tag,
  Filter,
  X,
} from 'lucide-react';
import { JournalEntry } from '../types';
import { DeleteConfirmationModal } from './DeleteConfirmationModal';

interface SidebarProps {
  entries: JournalEntry[];
  activeEntryId: string | null;
  onSelectEntry: (entry: JournalEntry) => void;
  onDeleteEntry: (entryId: string) => Promise<void> | void;
  onNewEntry: () => void;
}

const TOPICS = [
  'All',
  'Personal Growth',
  'Strategy & Work',
  'Creative Ideas',
  'Gratitude',
  'Problem Solving',
  'Freeform',
];

export const Sidebar: React.FC<SidebarProps> = ({
  entries,
  activeEntryId,
  onSelectEntry,
  onDeleteEntry,
  onNewEntry,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('All');
  const [entryToDelete, setEntryToDelete] = useState<JournalEntry | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Search input handler with max-length safeguard
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawVal = e.target.value;
    // Bound search query length to 100 chars to avoid performance issues
    setSearchQuery(rawVal.slice(0, 100));
  };

  // Filter entries based on search & category simultaneously
  const filteredEntries = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return entries.filter((entry) => {
      // Category match
      let matchesTopic = true;
      if (selectedTopic !== 'All') {
        if (selectedTopic === 'Gratitude') {
          matchesTopic =
            entry.topic === 'Gratitude' ||
            Boolean(entry.topic?.toLowerCase().includes('gratitude'));
        } else {
          matchesTopic = entry.topic === selectedTopic;
        }
      }

      if (!matchesTopic) return false;

      // Search query match
      if (!query) return true;

      const titleMatch = (entry.title || '').toLowerCase().includes(query);
      const summaryMatch = (entry.summary || '').toLowerCase().includes(query);
      const execSummaryMatch = (
        entry.structuredSummary?.executiveSummary || ''
      )
        .toLowerCase()
        .includes(query);
      const categoryMatch = (entry.topic || '').toLowerCase().includes(query);
      const moodMatch = (entry.mood || '').toLowerCase().includes(query);

      const messageMatch = (entry.messages || []).some(
        (m) =>
          (m.content || '').toLowerCase().includes(query) ||
          (m.mode || '').toLowerCase().includes(query)
      );

      const takeawaysMatch = (
        entry.structuredSummary?.keyTakeaways ||
        entry.keyTakeaways ||
        []
      ).some((t) => (t || '').toLowerCase().includes(query));

      return (
        titleMatch ||
        summaryMatch ||
        execSummaryMatch ||
        categoryMatch ||
        moodMatch ||
        messageMatch ||
        takeawaysMatch
      );
    });
  }, [entries, searchQuery, selectedTopic]);

  // Group filtered entries by date (Today, Yesterday, Previous 7 Days, Older)
  const groupedEntries = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const groups: { [key: string]: JournalEntry[] } = {
      Today: [],
      Yesterday: [],
      'Previous 7 Days': [],
      Older: [],
    };

    filteredEntries.forEach((entry) => {
      const date = new Date(entry.updatedAt || entry.createdAt);
      if (date >= today) {
        groups.Today.push(entry);
      } else if (date >= yesterday) {
        groups.Yesterday.push(entry);
      } else if (date >= sevenDaysAgo) {
        groups['Previous 7 Days'].push(entry);
      } else {
        groups.Older.push(entry);
      }
    });

    return groups;
  }, [filteredEntries]);

  const formatDate = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return '';
    }
  };

  const handleConfirmDelete = async () => {
    if (!entryToDelete) return;
    setIsDeleting(true);
    try {
      await onDeleteEntry(entryToDelete.id);
      setEntryToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <aside className="w-full md:w-80 lg:w-96 flex-shrink-0 border-r border-neutral-800 bg-neutral-950 flex flex-col h-[calc(100vh-57px)]">
      {/* Top Search & Filter Bar */}
      <div className="p-4 border-b border-neutral-800 space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            id="search-entries-input"
            type="text"
            placeholder="Search past reflections & insights..."
            value={searchQuery}
            onChange={handleSearchChange}
            maxLength={100}
            className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-9 pr-8 py-2 text-xs text-neutral-200 placeholder-neutral-400 focus:outline-none focus:border-amber-500/50 transition-colors"
          />
          {searchQuery && (
            <button
              id="clear-search-btn"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-200 p-0.5"
              title="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Topic filter chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
          {TOPICS.map((topic) => {
            const isActive = selectedTopic === topic;
            return (
              <button
                key={topic}
                id={`filter-topic-${topic.toLowerCase().replace(/\s+/g, '-')}`}
                onClick={() => setSelectedTopic(topic)}
                className={`px-2.5 py-1 rounded-lg whitespace-nowrap text-[11px] font-medium transition-all cursor-pointer ${
                  isActive
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 font-semibold'
                    : 'bg-neutral-900 text-neutral-400 hover:text-neutral-200 border border-neutral-800/80'
                }`}
              >
                {topic}
              </button>
            );
          })}
        </div>
      </div>

      {/* Entries List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {filteredEntries.length === 0 ? (
          <div className="text-center py-12 px-4 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-neutral-900 border border-neutral-800 flex items-center justify-center text-neutral-400 mx-auto">
              <BookOpen className="w-5 h-5" />
            </div>
            <p className="text-sm font-medium text-neutral-300">
              {searchQuery || selectedTopic !== 'All'
                ? 'No matching reflections found'
                : 'Your journal is clear'}
            </p>
            <p className="text-xs text-neutral-400 max-w-[220px] mx-auto leading-relaxed">
              {searchQuery || selectedTopic !== 'All'
                ? 'Try clearing your search query or selecting another category filter.'
                : 'Start a new multi-turn conversation with Gemini to mirror your thoughts.'}
            </p>
            {searchQuery || selectedTopic !== 'All' ? (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedTopic('All');
                }}
                className="mt-2 text-xs font-medium text-amber-400 hover:text-amber-300 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-900 border border-neutral-800 hover:border-amber-500/30 transition-all cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                Reset Filters
              </button>
            ) : (
              <button
                onClick={onNewEntry}
                className="mt-2 text-xs font-medium text-amber-400 hover:text-amber-300 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20 hover:bg-amber-500/20 transition-all cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Write First Entry
              </button>
            )}
          </div>
        ) : (
          Object.entries(groupedEntries).map(([groupName, groupItems]) => {
            if (groupItems.length === 0) return null;
            return (
              <div key={groupName} className="space-y-1.5">
                <div className="px-2 text-[11px] font-semibold tracking-wider uppercase text-neutral-400">
                  {groupName}
                </div>
                {groupItems.map((entry) => {
                  const isSelected = entry.id === activeEntryId;
                  const latestMessage =
                    entry.messages && entry.messages.length > 0
                      ? entry.messages[entry.messages.length - 1]?.content
                      : 'Empty draft';

                  return (
                    <div
                      key={entry.id}
                      id={`sidebar-entry-${entry.id}`}
                      onClick={() => onSelectEntry(entry)}
                      className={`group relative p-3 rounded-xl cursor-pointer border transition-all duration-150 ${
                        isSelected
                          ? 'bg-amber-500/10 border-amber-500/40 text-neutral-100 shadow-sm'
                          : 'bg-neutral-900/50 hover:bg-neutral-900 border-neutral-800/80 hover:border-neutral-700 text-neutral-300'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-xs font-semibold text-neutral-100 truncate flex-1">
                          {entry.title || 'Untitled Reflection'}
                        </h4>
                        <span className="text-[10px] text-neutral-400 shrink-0 font-mono">
                          {formatDate(entry.updatedAt || entry.createdAt)}
                        </span>
                      </div>

                      <p className="text-[11px] text-neutral-400 line-clamp-2 mt-1 leading-relaxed">
                        {entry.structuredSummary?.executiveSummary ||
                          entry.summary ||
                          latestMessage}
                      </p>

                      <div className="flex items-center justify-between mt-2 pt-2 border-t border-neutral-800/40 text-[10px] text-neutral-400">
                        <div className="flex items-center gap-2">
                          <span className="px-1.5 py-0.5 rounded bg-neutral-800 text-neutral-300 font-medium">
                            {entry.topic || 'General'}
                          </span>
                          {entry.mood && (
                            <span className="text-amber-400/80 font-medium">
                              • {entry.mood}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="flex items-center gap-1 text-neutral-400">
                            <MessageSquare className="w-3 h-3" />
                            {entry.messages?.length || 0}
                          </span>

                          {/* Delete Entry Button */}
                          <button
                            id={`delete-entry-btn-${entry.id}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setEntryToDelete(entry);
                            }}
                            className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-rose-500/20 text-neutral-400 hover:text-rose-400 cursor-pointer"
                            title={`Delete "${entry.title || 'Untitled Reflection'}"`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })
        )}
      </div>

      {/* Footer stats */}
      <div className="p-3 border-t border-neutral-800 bg-neutral-950 text-xs text-neutral-400 flex items-center justify-between">
        <span>{entries.length} Total Saved</span>
        <span className="text-amber-400/80 font-medium">Cloud Firestore DB</span>
      </div>

      {/* Deletion Confirmation Modal */}
      {entryToDelete && (
        <DeleteConfirmationModal
          isOpen={Boolean(entryToDelete)}
          entryTitle={entryToDelete.title}
          onConfirm={handleConfirmDelete}
          onCancel={() => setEntryToDelete(null)}
          isDeleting={isDeleting}
        />
      )}
    </aside>
  );
};

