'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { X, UserPlus, Trash2, Check, Shield } from 'lucide-react';
import { Role, colorForSeed } from '@marginalia/shared';

interface Member {
  id: string;
  name: string;
  email: string;
  colorSeed: number;
  role: Role;
}

export function ShareModal({ slug }: { slug: string }) {
  const router = useRouter();
  const [members, setMembers] = useState<Member[]>([]);
  const [myRole, setMyRole] = useState<Role>('viewer');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<Role>('editor');
  const [inviting, setInviting] = useState(false);
  const [copied, setCopied] = useState(false);

  const fetchMembers = async () => {
    try {
      const res = await fetch(`/api/documents/${slug}/members`);
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to fetch members');
      }

      setMembers(json.data.members);

      // Determine current user's role from session
      const meRes = await fetch('/api/me');
      if (meRes.ok) {
        const meJson = await meRes.json();
        const currentMember = json.data.members.find((m: Member) => m.id === meJson.data.user.id);
        if (currentMember) {
          setMyRole(currentMember.role);
        }
      }
    } catch (err: any) {
      setError(err.message || 'Error loading collaborators');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, [slug]);

  // Dismiss on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        router.back();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [router]);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;

    setInviting(true);
    setError(null);

    try {
      const res = await fetch(`/api/documents/${slug}/members`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: inviteEmail.trim(), role: inviteRole }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to add collaborator');
      }

      setInviteEmail('');
      await fetchMembers();
    } catch (err: any) {
      setError(err.message || 'Error inviting collaborator');
    } finally {
      setInviting(false);
    }
  };

  const handleRoleChange = async (memberId: string, newRole: Role) => {
    setError(null);
    try {
      const res = await fetch(`/api/documents/${slug}/members/${memberId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newRole }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to change role');
      }

      await fetchMembers();
    } catch (err: any) {
      setError(err.message || 'Error updating role');
    }
  };

  const handleRemove = async (memberId: string) => {
    if (!confirm('Are you sure you want to remove this collaborator?')) return;

    setError(null);
    try {
      const res = await fetch(`/api/documents/${slug}/members/${memberId}`, {
        method: 'DELETE',
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to remove member');
      }

      await fetchMembers();
    } catch (err: any) {
      setError(err.message || 'Error removing member');
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.origin + `/d/${slug}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isOwner = myRole === 'owner';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/35 backdrop-blur-xs animate-in fade-in duration-150">
      {/* Click outside to close */}
      <div className="absolute inset-0" onClick={() => router.back()} />

      {/* Modal Surface per Design §3: --color-paper-raised */}
      <div className="relative w-full max-w-md bg-white border border-rule rounded-[10px] shadow-[0_8px_30px_rgba(0,0,0,0.12)] p-6 z-10 animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-rule mb-5">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-quill" />
            <h2 className="font-serif text-lg font-semibold text-ink">
              Share manuscript
            </h2>
          </div>
          <button
            type="button"
            onClick={() => router.back()}
            className="text-ink-3 hover:text-ink p-1 rounded-sm hover:bg-paper-sunk transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="mb-4 p-2.5 rounded-lg bg-danger/10 border border-danger/20 text-danger text-xs">
            {error}
          </div>
        )}

        {/* Invite New Member Form (Owners only) */}
        {isOwner && (
          <form onSubmit={handleInvite} className="mb-6">
            <label className="block text-xs font-medium text-ink-2 mb-1.5">
              Add Collaborator
            </label>
            <div className="flex gap-2">
              <input
                type="email"
                required
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="colleague@example.com"
                className="flex-1 h-9 px-3 text-xs rounded-lg bg-paper-sunk border border-rule text-ink focus:outline-none focus:border-quill focus:bg-white transition-colors"
              />
              <select
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value as Role)}
                className="h-9 px-2 text-xs rounded-lg bg-paper-sunk border border-rule text-ink focus:outline-none focus:border-quill cursor-pointer"
              >
                <option value="editor">Editor</option>
                <option value="commenter">Commenter</option>
                <option value="viewer">Viewer</option>
              </select>
              <button
                type="submit"
                disabled={inviting}
                className="h-9 px-3 rounded-lg bg-ink hover:bg-quill text-white text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>{inviting ? 'Adding…' : 'Invite'}</span>
              </button>
            </div>
          </form>
        )}

        {/* Member List */}
        <div>
          <label className="block text-xs font-medium text-ink-2 mb-2">
            Who has access ({members.length})
          </label>

          {loading ? (
            <div className="py-6 text-center text-xs text-ink-3">Loading members…</div>
          ) : (
            <div className="divide-y divide-rule max-h-56 overflow-y-auto">
              {members.map((member) => {
                const color = colorForSeed(member.colorSeed);
                const isMemberOwner = member.role === 'owner';

                return (
                  <div
                    key={member.id}
                    className="py-2.5 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        style={{ backgroundColor: color }}
                        className="w-6 h-6 rounded-full text-white font-medium flex items-center justify-center text-[10px] shrink-0"
                      >
                        {(member.name || 'U').charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="font-medium text-ink truncate">
                          {member.name}
                        </div>
                        <div className="text-ink-3 text-[11px] truncate">
                          {member.email}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {isOwner && !isMemberOwner ? (
                        <>
                          <select
                            value={member.role}
                            onChange={(e) => handleRoleChange(member.id, e.target.value as Role)}
                            className="h-7 px-1.5 text-xs rounded-lg bg-paper-sunk border border-rule text-ink focus:outline-none focus:border-quill cursor-pointer"
                          >
                            <option value="editor">Editor</option>
                            <option value="commenter">Commenter</option>
                            <option value="viewer">Viewer</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => handleRemove(member.id)}
                            title="Remove collaborator"
                            className="text-ink-3 hover:text-danger p-1 rounded-sm transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      ) : (
                        <span className="capitalize px-2 py-0.5 rounded-lg bg-paper-sunk text-[11px] text-ink-2 font-mono">
                          {member.role}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Link Sharing Status & Copy */}
        <div className="mt-6 pt-4 border-t border-rule flex items-center justify-between gap-3 text-xs">
          <span className="text-ink-3 text-[11px]">
            Restricted link · only invited collaborators can access
          </span>
          <button
            type="button"
            onClick={handleCopyLink}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rule hover:border-ink text-ink font-medium transition-colors cursor-pointer shrink-0"
          >
            {copied ? <Check className="w-3 h-3 text-ok" /> : null}
            <span>{copied ? 'Copied!' : 'Copy link'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
