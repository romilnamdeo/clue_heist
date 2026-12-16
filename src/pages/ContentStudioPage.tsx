import React, { useMemo, useState } from 'react';
import {
  Plus,
  Download,
  Upload,
  Play,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Search,
  CopyPlus,
} from 'lucide-react';
import type {
  AppRoute,
  Difficulty,
  PrimaryCategory,
  PublicationStatus,
  Puzzle,
  VerificationStatus,
} from '../types/game';
import { ALL_PUZZLES } from '../data/puzzles';
import { useGame } from '../features/game/GameContext';
import {
  EDITORIAL_TEMPLATES,
  createDraftFromTemplate,
} from '../features/content-studio/templates';
import {
  VALID_CATEGORIES,
  VALID_DIFFICULTIES,
  parseImportedPuzzlesJson,
  validatePuzzleDataset,
  validateSinglePuzzle,
} from '../features/content-studio/validator';
import { STORAGE_KEYS, safeReadStorage, safeWriteStorage } from '../lib/storage';
import { Badge, Button, Card } from '../components/ui/Primitives';

interface ContentStudioPageProps {
  onNavigate: (route: AppRoute) => void;
}

export const ContentStudioPage: React.FC<ContentStudioPageProps> = ({ onNavigate }) => {
  const { startPreviewPuzzle, showToast } = useGame();

  const [drafts, setDrafts] = useState<Puzzle[]>(() =>
    safeReadStorage<Puzzle[]>(
      STORAGE_KEYS.STUDIO_DRAFTS,
      [],
      (v): v is Puzzle[] => Array.isArray(v),
    ),
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [importJsonText, setImportJsonText] = useState('');
  const [importError, setImportError] = useState<string | null>(null);

  const persistDrafts = (next: Puzzle[]) => {
    setDrafts(next);
    safeWriteStorage(STORAGE_KEYS.STUDIO_DRAFTS, next);
  };

  const combinedCatalog = useMemo(() => {
    const draftIds = new Set(drafts.map((d) => d.id));
    const base = ALL_PUZZLES.filter((p) => !draftIds.has(p.id));
    return [...drafts, ...base];
  }, [drafts]);

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return combinedCatalog.filter((p) => {
      const catOk = filterCategory === 'all' || p.category === filterCategory;
      const qOk =
        !q ||
        p.id.toLowerCase().includes(q) ||
        p.answer.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q));
      return catOk && qOk;
    });
  }, [combinedCatalog, filterCategory, searchQuery]);

  const datasetValidation = useMemo(
    () => validatePuzzleDataset(combinedCatalog),
    [combinedCatalog],
  );

  const activeDraft = drafts.find((d) => d.id === selectedId) ?? null;

  const handleCreateFromTemplate = (templateId: string, batchCount = 1) => {
    const tpl = EDITORIAL_TEMPLATES.find((t) => t.id === templateId) ?? EDITORIAL_TEMPLATES[0];
    const created = Array.from({ length: batchCount }, (_, i) => createDraftFromTemplate(tpl, i + 1));
    const next = [...created, ...drafts];
    persistDrafts(next);
    setSelectedId(created[0].id);
    showToast(
      `Created ${batchCount} Draft${batchCount > 1 ? 's' : ''}`,
      `Template: ${tpl.label}`,
      'info',
    );
  };

  const handleCloneToDraft = (puzzle: Puzzle) => {
    const clone: Puzzle = {
      ...puzzle,
      id: `${puzzle.id}-copy-${Date.now().toString().slice(-4)}`,
      publicationStatus: 'draft',
      verificationStatus: 'pending',
    };
    persistDrafts([clone, ...drafts]);
    setSelectedId(clone.id);
    showToast('Cloned to Local Drafts', clone.id, 'info');
  };

  const updateActiveDraft = (patch: Partial<Puzzle>) => {
    if (!activeDraft) return;
    const next = drafts.map((d) => (d.id === activeDraft.id ? { ...d, ...patch } : d));
    persistDrafts(next);
  };

  const handleDeleteDraft = (id: string) => {
    const next = drafts.filter((d) => d.id !== id);
    persistDrafts(next);
    if (selectedId === id) setSelectedId(null);
  };

  const handleImportJson = () => {
    setImportError(null);
    const res = parseImportedPuzzlesJson(importJsonText);
    if (res.parseError) {
      setImportError(res.parseError);
      return;
    }
    if (!res.validation.valid) {
      setImportError(res.validation.errors.map((e) => `${e.puzzleId}: ${e.message}`).join(' | '));
      return;
    }
    const existingIds = new Set(drafts.map((d) => d.id));
    const merged = [
      ...res.puzzles,
      ...drafts.filter((d) => !res.puzzles.some((imp) => imp.id === d.id)),
    ];
    persistDrafts(merged);
    setSelectedId(res.puzzles[0]?.id ?? null);
    setImportJsonText('');
    showToast(
      'JSON Imported',
      `${res.puzzles.length} puzzle(s) loaded (${existingIds.size} existing drafts).`,
      'success',
    );
  };

  const handleExportJson = () => {
    const data = JSON.stringify(drafts.length > 0 ? drafts : ALL_PUZZLES, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = drafts.length > 0 ? 'clue-heist-drafts.json' : 'clue-heist-catalog.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const activeIssues = activeDraft ? validateSinglePuzzle(activeDraft) : [];

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 pb-24 pt-5 sm:px-6 md:pb-12 md:pt-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Badge variant="violet">Editorial Workflow Demo</Badge>
          <h1 className="font-display mt-2 text-2xl font-extrabold text-[#F8FAFC]">
            Content Studio
          </h1>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#A1A6BB]">
            Changes made here stay local to your browser. Publishing updates to all players
            requires exporting approved JSON, committing it to the repository, and redeploying.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={handleExportJson}>
            <Download className="h-4 w-4" />
            Export JSON
          </Button>
        </div>
      </div>

      {/* Dataset Health Banner */}
      <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex items-center gap-2.5 text-sm">
          {datasetValidation.valid ? (
            <CheckCircle2 className="h-5 w-5 text-[#22C55E]" />
          ) : (
            <AlertTriangle className="h-5 w-5 text-[#F87171]" />
          )}
          <span>
            Catalog: <strong>{combinedCatalog.length}</strong> records •{' '}
            <span className="text-[#FFD54A]">{drafts.length} local drafts</span> •{' '}
            {datasetValidation.errors.length} validation errors
          </span>
        </div>

        {/* Template Quick-Create */}
        <div className="flex flex-wrap gap-1.5">
          {EDITORIAL_TEMPLATES.map((tpl) => (
            <Button
              key={tpl.id}
              variant="outline"
              size="sm"
              onClick={() => handleCreateFromTemplate(tpl.id, 1)}
            >
              <Plus className="h-3.5 w-3.5 text-[#FFD54A]" />
              {tpl.label.replace('Guess the ', '')}
            </Button>
          ))}
          <Button
            variant="secondary"
            size="sm"
            onClick={() => handleCreateFromTemplate('cricketer', 3)}
          >
            +3 Batch Drafts
          </Button>
        </div>
      </Card>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left: Catalog & Search */}
        <div className="space-y-3 lg:col-span-5">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A6BB]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ID, answer, tag..."
                aria-label="Search puzzles"
                className="min-h-10 w-full rounded-xl border border-[#34394F] bg-[#191D30] pl-9 pr-3 text-sm text-[#F8FAFC] focus:border-[#FFD54A] focus:outline-none"
              />
            </div>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              aria-label="Filter by category"
              className="min-h-10 rounded-xl border border-[#34394F] bg-[#191D30] px-3 text-xs font-semibold text-[#F8FAFC]"
            >
              <option value="all">All Categories</option>
              {VALID_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="max-h-[460px] space-y-2 overflow-y-auto pr-1">
            {filteredCatalog.map((p) => {
              const isDraft = drafts.some((d) => d.id === p.id);
              const isSelected = selectedId === p.id;
              return (
                <div
                  key={p.id}
                  className={`flex items-center justify-between gap-2 rounded-xl border p-3 ${
                    isSelected
                      ? 'border-[#FFD54A] bg-[#22263B]'
                      : 'border-[#34394F] bg-[#191D30]'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-bold text-[#F8FAFC]">
                        {p.answer || '(Untitled Draft)'}
                      </span>
                      {isDraft && <Badge variant="gold">Draft</Badge>}
                    </div>
                    <p className="truncate text-xs text-[#A1A6BB]">
                      {p.id} • {p.category} • {p.difficulty}
                    </p>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      title="Preview in Game"
                      aria-label={`Preview ${p.answer || p.id}`}
                      onClick={() => {
                        startPreviewPuzzle(p);
                        onNavigate('play');
                      }}
                      className="cursor-pointer rounded-lg p-2 text-[#FFD54A] hover:bg-[#22263B]"
                    >
                      <Play className="h-4 w-4" />
                    </button>
                    {isDraft ? (
                      <button
                        type="button"
                        onClick={() => setSelectedId(p.id)}
                        className="cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold text-[#F8FAFC] hover:bg-[#22263B]"
                      >
                        Edit
                      </button>
                    ) : (
                      <button
                        type="button"
                        title="Clone to Local Draft"
                        onClick={() => handleCloneToDraft(p)}
                        className="cursor-pointer rounded-lg p-2 text-[#A1A6BB] hover:bg-[#22263B] hover:text-[#F8FAFC]"
                      >
                        <CopyPlus className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Draft Editor & JSON Import */}
        <div className="space-y-4 lg:col-span-7">
          {activeDraft ? (
            <Card className="space-y-3 p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-base font-bold text-[#F8FAFC]">
                  Editing Draft: <span className="font-mono-score text-[#FFD54A]">{activeDraft.id}</span>
                </h2>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      startPreviewPuzzle(activeDraft);
                      onNavigate('play');
                    }}
                  >
                    <Play className="h-3.5 w-3.5 text-[#FFD54A]" />
                    Preview
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleDeleteDraft(activeDraft.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>

              {activeIssues.length > 0 && (
                <div className="rounded-xl border border-[#F87171]/40 bg-[#F87171]/10 p-3 text-xs text-[#F87171]">
                  {activeIssues.map((iss, idx) => (
                    <div key={idx}>• {iss.field}: {iss.message}</div>
                  ))}
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-xs font-semibold text-[#A1A6BB]">
                  Answer
                  <input
                    type="text"
                    value={activeDraft.answer}
                    onChange={(e) => updateActiveDraft({ answer: e.target.value })}
                    className="mt-1 min-h-10 w-full rounded-xl border border-[#34394F] bg-[#111425] px-3 text-sm text-[#F8FAFC]"
                  />
                </label>

                <label className="block text-xs font-semibold text-[#A1A6BB]">
                  Accepted Aliases (comma-separated)
                  <input
                    type="text"
                    value={activeDraft.aliases.join(', ')}
                    onChange={(e) =>
                      updateActiveDraft({
                        aliases: e.target.value.split(',').map((s) => s.trim()),
                      })
                    }
                    className="mt-1 min-h-10 w-full rounded-xl border border-[#34394F] bg-[#111425] px-3 text-sm text-[#F8FAFC]"
                  />
                </label>

                <label className="block text-xs font-semibold text-[#A1A6BB]">
                  Category
                  <select
                    value={activeDraft.category}
                    onChange={(e) =>
                      updateActiveDraft({ category: e.target.value as PrimaryCategory })
                    }
                    className="mt-1 min-h-10 w-full rounded-xl border border-[#34394F] bg-[#111425] px-3 text-sm text-[#F8FAFC]"
                  >
                    {VALID_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block text-xs font-semibold text-[#A1A6BB]">
                  Difficulty
                  <select
                    value={activeDraft.difficulty}
                    onChange={(e) =>
                      updateActiveDraft({ difficulty: e.target.value as Difficulty })
                    }
                    className="mt-1 min-h-10 w-full rounded-xl border border-[#34394F] bg-[#111425] px-3 text-sm text-[#F8FAFC]"
                  >
                    {VALID_DIFFICULTIES.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block text-xs font-semibold text-[#A1A6BB]">
                  Verification Status
                  <select
                    value={activeDraft.verificationStatus}
                    onChange={(e) =>
                      updateActiveDraft({
                        verificationStatus: e.target.value as VerificationStatus,
                      })
                    }
                    className="mt-1 min-h-10 w-full rounded-xl border border-[#34394F] bg-[#111425] px-3 text-sm text-[#F8FAFC]"
                  >
                    <option value="pending">pending</option>
                    <option value="verified">verified</option>
                    <option value="flagged">flagged</option>
                  </select>
                </label>

                <label className="block text-xs font-semibold text-[#A1A6BB]">
                  Publication Status
                  <select
                    value={activeDraft.publicationStatus}
                    onChange={(e) =>
                      updateActiveDraft({
                        publicationStatus: e.target.value as PublicationStatus,
                      })
                    }
                    className="mt-1 min-h-10 w-full rounded-xl border border-[#34394F] bg-[#111425] px-3 text-sm text-[#F8FAFC]"
                  >
                    <option value="draft">draft</option>
                    <option value="published">published</option>
                    <option value="archived">archived</option>
                  </select>
                </label>
              </div>

              <div className="space-y-2">
                {([0, 1, 2, 3] as const).map((idx) => (
                  <label key={idx} className="block text-xs font-semibold text-[#A1A6BB]">
                    Clue {idx + 1} ({100 - idx * 25} pts)
                    <input
                      type="text"
                      value={activeDraft.clues[idx]}
                      onChange={(e) => {
                        const nextClues = [...activeDraft.clues] as [string, string, string, string];
                        nextClues[idx] = e.target.value;
                        updateActiveDraft({ clues: nextClues });
                      }}
                      className="mt-1 min-h-10 w-full rounded-xl border border-[#34394F] bg-[#111425] px-3 text-sm text-[#F8FAFC]"
                    />
                  </label>
                ))}
              </div>

              <label className="block text-xs font-semibold text-[#A1A6BB]">
                Interesting Fact
                <textarea
                  rows={2}
                  value={activeDraft.fact}
                  onChange={(e) => updateActiveDraft({ fact: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#34394F] bg-[#111425] p-3 text-sm text-[#F8FAFC]"
                />
              </label>

              <label className="block text-xs font-semibold text-[#A1A6BB]">
                Verification Source URLs (comma-separated)
                <input
                  type="text"
                  value={activeDraft.sources.join(', ')}
                  onChange={(e) =>
                    updateActiveDraft({
                      sources: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  placeholder="https://en.wikipedia.org/wiki/..."
                  className="mt-1 min-h-10 w-full rounded-xl border border-[#34394F] bg-[#111425] px-3 text-sm text-[#F8FAFC]"
                />
              </label>
            </Card>
          ) : (
            <Card className="p-6 text-center text-sm text-[#A1A6BB]">
              Select a template above to create a draft, clone an existing puzzle, or import JSON
              below.
            </Card>
          )}

          {/* JSON Import Box */}
          <Card className="space-y-3 p-5">
            <h2 className="font-display text-sm font-bold text-[#F8FAFC]">
              Import & Validate Puzzle JSON
            </h2>
            <textarea
              rows={4}
              value={importJsonText}
              onChange={(e) => setImportJsonText(e.target.value)}
              placeholder='Paste a puzzle JSON object or array here...'
              className="font-mono-score w-full rounded-xl border border-[#34394F] bg-[#111425] p-3 text-xs text-[#F8FAFC] focus:border-[#FFD54A] focus:outline-none"
            />
            {importError && <p className="text-xs text-[#F87171]">{importError}</p>}
            <Button
              variant="outline"
              size="sm"
              disabled={!importJsonText.trim()}
              onClick={handleImportJson}
            >
              <Upload className="h-4 w-4" />
              Validate & Import JSON
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
};
