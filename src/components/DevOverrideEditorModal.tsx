import { useState } from 'react';
import { X, Save, Trash2, ShieldCheck } from 'lucide-react';
import {
  deleteContentOverride,
  upsertContentOverride,
  type ContentOverrideEntityType,
  type ContentOverrideRow,
} from '../services/supabase';

interface DevOverrideEditorModalProps {
  entityType: ContentOverrideEntityType;
  entityId: string;
  initial?: Partial<ContentOverrideRow>;
  heading: string;
  onClose: () => void;
  onSaved?: (row: ContentOverrideRow | null) => void;
}

export function DevOverrideEditorModal({
  entityType,
  entityId,
  initial,
  heading,
  onClose,
  onSaved,
}: DevOverrideEditorModalProps) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [detail, setDetail] = useState(initial?.detail ?? '');
  const [iconUrl, setIconUrl] = useState(initial?.icon_url ?? '');
  const [imageUrl, setImageUrl] = useState(initial?.image_url ?? '');
  const [iconKind, setIconKind] = useState(initial?.icon_kind ?? '');
  const [hidden, setHidden] = useState(Boolean(initial?.metadata?.hidden));
  const [caption, setCaption] = useState(
    typeof initial?.metadata?.imageCaption === 'string'
      ? initial.metadata.imageCaption
      : ''
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    const metadata: Record<string, unknown> = {
      ...(initial?.metadata ?? {}),
      hidden,
      ...(caption.trim() ? { imageCaption: caption.trim() } : {}),
    };
    const row: ContentOverrideRow = {
      entity_type: entityType,
      entity_id: entityId,
      title: title.trim() || null,
      description: description.trim() || null,
      detail: detail.trim() || null,
      icon_url: iconUrl.trim() || null,
      image_url: imageUrl.trim() || null,
      icon_kind: iconKind.trim() || null,
      metadata,
    };
    const res = await upsertContentOverride(row);
    setSaving(false);
    if (!res.ok) {
      setError(res.error || 'Failed to publish override (check Supabase RLS & app_admins).');
      return;
    }
    onSaved?.(row);
    onClose();
  };

  const handleDelete = async () => {
    setSaving(true);
    setError(null);
    const res = await deleteContentOverride(entityType, entityId);
    setSaving(false);
    if (!res.ok) {
      setError(res.error || 'Failed to delete override.');
      return;
    }
    onSaved?.(null);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Edit ${heading}`}
      className="fixed inset-0 z-[100] bg-black/75 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-lg border border-amber-400/60 bg-[#12151E] shadow-2xl overflow-hidden text-slate-100"
      >
        <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 bg-[#1B170D] border-b border-amber-400/35">
          <div className="flex items-center gap-2 min-w-0">
            <ShieldCheck className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <div className="text-xs font-bold text-amber-100 truncate">
                Dev Override · {heading}
              </div>
              <div className="text-[9.5px] font-mono text-amber-300/80 truncate">
                {entityType} : {entityId}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close editor"
            className="p-1 rounded text-slate-400 hover:text-white hover:bg-white/10"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-3.5 space-y-2.5 text-[11px] max-h-[70vh] overflow-y-auto">
          <label className="block space-y-1">
            <span className="text-[10px] font-semibold text-slate-300">Title / Display Text</span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded bg-black/40 border border-white/15 text-white focus:outline-none focus:border-amber-400"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-[10px] font-semibold text-slate-300">Description</span>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded bg-black/40 border border-white/15 text-white focus:outline-none focus:border-amber-400"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-[10px] font-semibold text-slate-300">
              Extended Detail / Notes
            </span>
            <textarea
              rows={2}
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded bg-black/40 border border-white/15 text-white focus:outline-none focus:border-amber-400"
            />
          </label>

          <div className="grid grid-cols-2 gap-2">
            <label className="block space-y-1">
              <span className="text-[10px] font-semibold text-slate-300">Image / Render URL</span>
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-2 py-1.5 rounded bg-black/40 border border-white/15 text-white focus:outline-none focus:border-amber-400"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[10px] font-semibold text-slate-300">Icon URL</span>
              <input
                type="url"
                value={iconUrl}
                onChange={(e) => setIconUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-2 py-1.5 rounded bg-black/40 border border-white/15 text-white focus:outline-none focus:border-amber-400"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <label className="block space-y-1">
              <span className="text-[10px] font-semibold text-slate-300">Icon Kind / Glyph</span>
              <input
                type="text"
                value={iconKind}
                onChange={(e) => setIconKind(e.target.value)}
                placeholder="hunter / flag / rifle..."
                className="w-full px-2 py-1.5 rounded bg-black/40 border border-white/15 text-white focus:outline-none focus:border-amber-400"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[10px] font-semibold text-slate-300">Image Caption</span>
              <input
                type="text"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                className="w-full px-2 py-1.5 rounded bg-black/40 border border-white/15 text-white focus:outline-none focus:border-amber-400"
              />
            </label>
          </div>

          <label className="flex items-center gap-2 text-[10.5px] text-slate-300 pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={hidden}
              onChange={(e) => setHidden(e.target.checked)}
              className="accent-rose-500"
            />
            <span>Hide / soft-delete this entry for all users</span>
          </label>

          {error && (
            <div className="px-2.5 py-1.5 rounded bg-rose-500/15 border border-rose-400/50 text-rose-200 text-[10px]">
              {error}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 bg-black/35 border-t border-white/10">
          <button
            type="button"
            onClick={() => void handleDelete()}
            disabled={saving}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-[10px] font-semibold border border-rose-400/45 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25 disabled:opacity-40"
          >
            <Trash2 className="w-3 h-3" aria-hidden="true" />
            <span>Revert Override</span>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-2.5 py-1 rounded text-[10px] font-semibold border border-white/15 bg-white/5 text-slate-300 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={saving}
              className="inline-flex items-center gap-1 px-3 py-1 rounded text-[10px] font-semibold border border-amber-400/70 bg-amber-500/25 text-amber-100 hover:bg-amber-500/35 disabled:opacity-40"
            >
              <Save className="w-3 h-3" aria-hidden="true" />
              <span>{saving ? 'Publishing...' : 'Publish Live'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
