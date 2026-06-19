'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';

export function NewProjectButton() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function create() {
    if (!name.trim()) {
      setError('Give the project a name');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description }),
      });
      if (!res.ok) throw new Error('failed');
      const data = await res.json();
      if (typeof pendo !== 'undefined') {
        pendo.track('project_created', {
          projectId: data.id,
          hasDescription: Boolean(description.trim()),
          source: 'dashboard',
        });
      }
      setName('');
      setDescription('');
      setOpen(false);
      router.refresh();
    } catch {
      setError('Could not create the project. Try again.');
    } finally {
      setSaving(false);
    }
  }

  if (!open) {
    return (
      <Button onClick={() => setOpen(true)} data-novus="new-project">
        + New project
      </Button>
    );
  }

  return (
    <div className="paper-card p-5 w-full max-w-md">
      <p className="label-text mb-3">New project</p>
      <input
        autoFocus
        placeholder="Project name — e.g. Mobile App Redesign"
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && create()}
        className="w-full bg-paper border-[1.5px] border-border rounded-sm px-3.5 py-2.5 text-[15px] text-ink focus:border-rust focus:outline-none"
      />
      <input
        placeholder="Short description (optional)"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        className="w-full bg-paper border-[1.5px] border-border rounded-sm px-3.5 py-2.5 text-[15px] text-ink focus:border-rust focus:outline-none mt-2"
      />
      {error && <p className="text-xs text-rust mt-2">{error}</p>}
      <div className="flex gap-2 mt-3">
        <Button onClick={create} loading={saving}>Create</Button>
        <Button variant="ghost" onClick={() => { setOpen(false); setError(''); }}>Cancel</Button>
      </div>
    </div>
  );
}
