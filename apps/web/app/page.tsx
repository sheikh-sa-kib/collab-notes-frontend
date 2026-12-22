import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getAuthUser } from '@/lib/auth';
import { query } from '@/lib/db';
import { colorForSeed } from '@marginalia/shared';
import { NewNoteButton } from '@/components/NewNoteButton';
import { formatDistanceToNow } from 'date-fns';

interface DocRow {
  id: string;
  slug: string;
  title: string;
  snippet: string | null;
  updated_at: Date;
  role: string;
  members: Array<{ id: string; name: string; seed: number }>;
}

export default async function DocumentListPage() {
  const user = await getAuthUser();

  if (!user) {
    redirect('/sign-in');
  }

  const rows = await query<DocRow>(
    `SELECT d.id, d.slug, d.title, left(d.plain_text, 140) AS snippet, d.updated_at, m.role,
            COALESCE(
              (SELECT json_agg(json_build_object('id', u.id, 'name', u.name, 'seed', u.color_seed))
               FROM document_members dm
               JOIN users u ON u.id = dm.user_id
               WHERE dm.document_id = d.id),
              '[]'::json
            ) as members
     FROM documents d
     JOIN document_members m ON m.document_id = d.id AND m.user_id = $1
     WHERE d.deleted_at IS NULL
     ORDER BY d.updated_at DESC
     LIMIT 50`,
    [user.id]
  );

  return (
    <div className="w-full max-w-[1040px] mx-auto px-6 py-10 flex-1">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-ink">Your notes</h1>
          <p className="text-sm text-ink-3 mt-1">
            {rows.length} {rows.length === 1 ? 'note' : 'notes'}
          </p>
        </div>
        <NewNoteButton />
      </div>

      {rows.length === 0 ? (
        <div className="sheet py-16 pr-6">
          <p className="font-serif text-2xl text-ink mb-2">Nothing written yet</p>
          <p className="text-ink-2 mb-5">Start a note, then share it to write with someone else.</p>
          <NewNoteButton />
        </div>
      ) : (
        <div className="bg-paper-raised border border-rule rounded-xl divide-y divide-rule overflow-hidden">
          {rows.map((doc) => {
            const timeAgo = formatDistanceToNow(new Date(doc.updated_at), { addSuffix: true });
            const preview = doc.snippet || 'Empty note';
            const otherMembers = doc.members.filter((m) => m.id !== user.id);

            return (
              <Link
                key={doc.id}
                href={`/d/${doc.slug}`}
                className="group flex flex-col sm:flex-row sm:items-center justify-between gap-1 py-4 px-5 hover:bg-paper-sunk/60 transition-colors"
              >
                {/* Left: Title & Snippet */}
                <div className="min-w-0 pr-4 flex-1">
                  <h2 className="font-serif text-lg font-medium text-ink group-hover:text-quill transition-colors truncate">
                    {doc.title || 'Untitled'}
                  </h2>
                  <p className="text-[0.9375rem] text-ink-2 truncate font-serif mt-0.5 max-w-[68ch]">
                    {preview}
                  </p>
                </div>

                {/* Right: Members Avatars & Time */}
                <div className="flex items-center gap-4 shrink-0 mt-2 sm:mt-0 text-xs text-ink-3">
                  {/* Member Ticks */}
                  {otherMembers.length > 0 && (
                    <div className="flex items-center -space-x-1.5">
                      {otherMembers.slice(0, 3).map((m) => {
                        const color = colorForSeed(m.seed);
                        return (
                          <div
                            key={m.id}
                            title={m.name}
                            style={{ backgroundColor: color }}
                            className="w-4 h-4 rounded-full text-white text-[9px] font-medium flex items-center justify-center ring-2 ring-white"
                          >
                            {(m.name || 'U').charAt(0).toUpperCase()}
                          </div>
                        );
                      })}
                      {otherMembers.length > 3 && (
                        <div className="w-4 h-4 rounded-full bg-rule text-ink-2 text-[8px] font-bold flex items-center justify-center ring-2 ring-white">
                          +{otherMembers.length - 3}
                        </div>
                      )}
                    </div>
                  )}

                  <span className="capitalize px-1.5 py-0.5 rounded-lg bg-paper-sunk text-xs text-ink-2">
                    {doc.role}
                  </span>

                  <span className="whitespace-nowrap font-sans">{timeAgo}</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
