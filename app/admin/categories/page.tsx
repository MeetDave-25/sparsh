'use client';

import { useEffect, useState } from 'react';
import { ChevronDown, ChevronRight, Loader2, Plus, Trash2 } from 'lucide-react';
import { MASCOTS } from '@/lib/mascots';
import adminStyles from '../admin.module.css';
import styles from './Categories.module.css';

type ProductTypeRow = { id: string; name: string; slug: string };
type SubcategoryRow = { id: string; name: string; slug: string; productTypes: ProductTypeRow[] };
type CategoryRow = {
  id: string;
  name: string;
  slug: string;
  emoji: string;
  mascotId: string;
  subcategories: SubcategoryRow[];
};

function mascotName(id: string) {
  return MASCOTS.find((m) => m.id === id)?.name ?? id;
}

export default function CategoriesAdminPage() {
  const [tree, setTree] = useState<CategoryRow[] | null>(null);
  const [error, setError] = useState('');
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);

  // New-category form
  const [newCatName, setNewCatName] = useState('');
  const [newCatEmoji, setNewCatEmoji] = useState('✨');
  const [newCatMascot, setNewCatMascot] = useState(MASCOTS[0]?.id ?? '');

  // Per-parent "add subcategory"/"add product type" inline inputs
  const [newSubName, setNewSubName] = useState<Record<string, string>>({});
  const [newTypeName, setNewTypeName] = useState<Record<string, string>>({});

  const load = () => {
    fetch('/api/admin/taxonomy')
      .then((r) => (r.ok ? r.json() : Promise.reject(r)))
      .then(setTree)
      .catch(() => setError('Could not load categories.'));
  };

  useEffect(load, []);

  async function run(fn: () => Promise<Response>, onFail: string) {
    setBusy(true);
    setError('');
    try {
      const res = await fn();
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || onFail);
      }
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : onFail);
    } finally {
      setBusy(false);
    }
  }

  function addCategory() {
    if (!newCatName.trim()) return;
    run(
      () =>
        fetch('/api/admin/taxonomy', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ kind: 'category', name: newCatName, emoji: newCatEmoji, mascotId: newCatMascot }),
        }),
      'Could not add that category.'
    );
    setNewCatName('');
    setNewCatEmoji('✨');
  }

  function addSubcategory(categoryId: string) {
    const name = newSubName[categoryId]?.trim();
    if (!name) return;
    run(
      () =>
        fetch('/api/admin/taxonomy', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ kind: 'subcategory', name, parentId: categoryId }),
        }),
      'Could not add that subcategory.'
    );
    setNewSubName((s) => ({ ...s, [categoryId]: '' }));
  }

  function addProductType(subcategoryId: string) {
    const name = newTypeName[subcategoryId]?.trim();
    if (!name) return;
    run(
      () =>
        fetch('/api/admin/taxonomy', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ kind: 'productType', name, parentId: subcategoryId }),
        }),
      'Could not add that product type.'
    );
    setNewTypeName((s) => ({ ...s, [subcategoryId]: '' }));
  }

  function remove(kind: 'category' | 'subcategory' | 'productType', id: string, confirmMsg: string) {
    if (!window.confirm(confirmMsg)) return;
    run(
      () => fetch(`/api/admin/taxonomy/${id}?kind=${kind}`, { method: 'DELETE' }),
      'Could not delete that.'
    );
  }

  return (
    <div className={adminStyles.dashboard}>
      <div className={adminStyles.header}>
        <h1>Categories</h1>
        <p>
          Category decides which maker&apos;s world a product lives in. Subcategory and product type
          are extra, optional detail underneath it — e.g. Resin → Bookmarks → Floral.
        </p>
      </div>

      {error && <div className={styles.errorBanner}>{error}</div>}

      <div className={adminStyles.card}>
        <h2>Add a category</h2>
        <div className={styles.addForm}>
          <input
            className="form-input"
            placeholder="Name (e.g. Resin Art)"
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
            style={{ minWidth: '14rem' }}
          />
          <input
            className="form-input"
            placeholder="🌸"
            value={newCatEmoji}
            onChange={(e) => setNewCatEmoji(e.target.value)}
            style={{ width: '4rem', textAlign: 'center' }}
          />
          <select className="form-select" value={newCatMascot} onChange={(e) => setNewCatMascot(e.target.value)}>
            {MASCOTS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} — {m.craft}
              </option>
            ))}
          </select>
          <button type="button" className="btn btn-primary" disabled={busy} onClick={addCategory}>
            <Plus size={16} /> Add category
          </button>
        </div>
      </div>

      <div className={adminStyles.card}>
        <h2>All categories</h2>
        {!tree ? (
          <p className={adminStyles.infoText}>
            <Loader2 size={16} /> Loading…
          </p>
        ) : tree.length === 0 ? (
          <p className={adminStyles.infoText}>No categories yet — add the first one above.</p>
        ) : (
          <div className={styles.tree}>
            {tree.map((cat) => {
              const isOpen = !!open[cat.id];
              const typeCount = cat.subcategories.reduce((n, s) => n + s.productTypes.length, 0);
              return (
                <div key={cat.id} className={styles.categoryRow}>
                  <div className={styles.categoryHead}>
                    <button
                      type="button"
                      className={styles.toggleBtn}
                      onClick={() => setOpen((o) => ({ ...o, [cat.id]: !o[cat.id] }))}
                      aria-label={isOpen ? 'Collapse' : 'Expand'}
                    >
                      {isOpen ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                    </button>
                    <span className={styles.emoji}>{cat.emoji}</span>
                    <span className={styles.categoryName}>{cat.name}</span>
                    <span className={styles.mascotTag}>{mascotName(cat.mascotId)}</span>
                    <span className={styles.countTag}>
                      {cat.subcategories.length} subcategor{cat.subcategories.length === 1 ? 'y' : 'ies'}
                      {typeCount > 0 ? `, ${typeCount} type${typeCount === 1 ? '' : 's'}` : ''}
                    </span>
                    <div className={styles.rowActions}>
                      <button
                        type="button"
                        className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
                        disabled={busy}
                        onClick={() =>
                          remove(
                            'category',
                            cat.id,
                            cat.subcategories.length > 0
                              ? `Delete "${cat.name}" and its ${cat.subcategories.length} subcategor${cat.subcategories.length === 1 ? 'y' : 'ies'}? This can't be undone.`
                              : `Delete "${cat.name}"?`
                          )
                        }
                        aria-label={`Delete ${cat.name}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  {isOpen && (
                    <div className={styles.children}>
                      {cat.subcategories.map((sub) => (
                        <div key={sub.id} className={styles.subRow}>
                          <div className={styles.subHead}>
                            <span className={styles.subName}>{sub.name}</span>
                            <button
                              type="button"
                              className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
                              disabled={busy}
                              onClick={() =>
                                remove(
                                  'subcategory',
                                  sub.id,
                                  `Delete "${sub.name}"? Products tagged with it just lose that tag.`
                                )
                              }
                              aria-label={`Delete ${sub.name}`}
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>

                          {sub.productTypes.length > 0 && (
                            <div className={styles.typeList}>
                              {sub.productTypes.map((pt) => (
                                <span key={pt.id} className={styles.typeChip}>
                                  {pt.name}
                                  <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() => remove('productType', pt.id, `Delete "${pt.name}"?`)}
                                    aria-label={`Delete ${pt.name}`}
                                  >
                                    <Trash2 size={11} />
                                  </button>
                                </span>
                              ))}
                            </div>
                          )}

                          <div className={styles.addForm}>
                            <input
                              className="form-input"
                              placeholder="Add a product type…"
                              value={newTypeName[sub.id] ?? ''}
                              onChange={(e) => setNewTypeName((s) => ({ ...s, [sub.id]: e.target.value }))}
                              onKeyDown={(e) => e.key === 'Enter' && addProductType(sub.id)}
                              style={{ minWidth: '12rem' }}
                            />
                            <button
                              type="button"
                              className="btn btn-secondary"
                              disabled={busy}
                              onClick={() => addProductType(sub.id)}
                            >
                              <Plus size={14} /> Add
                            </button>
                          </div>
                        </div>
                      ))}

                      <div className={styles.addForm}>
                        <input
                          className="form-input"
                          placeholder="Add a subcategory…"
                          value={newSubName[cat.id] ?? ''}
                          onChange={(e) => setNewSubName((s) => ({ ...s, [cat.id]: e.target.value }))}
                          onKeyDown={(e) => e.key === 'Enter' && addSubcategory(cat.id)}
                          style={{ minWidth: '14rem' }}
                        />
                        <button
                          type="button"
                          className="btn btn-secondary"
                          disabled={busy}
                          onClick={() => addSubcategory(cat.id)}
                        >
                          <Plus size={14} /> Add subcategory
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
