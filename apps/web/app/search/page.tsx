'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Search as SearchIcon, Loader2, FileText } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface SearchResult {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  role: string;
  updatedAt: string;
}

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Keyboard shortcut '/' to focus search input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement !== inputRef.current) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Debounced search query
  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setHasSearched(false);
      return;
    }

    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`);
        const json = await res.json();
        if (res.ok && json.data) {
          setResults(json.data.results);
        } else {
          setResults([]);
        }
      } catch (err) {
        console.error('Search request failed:', err);
        setResults([]);
      } finally {
        setLoading(false);
        setHasSearched(true);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div className="w-full max-w-[1040px] mx-auto px-6 py-12 flex-1">
      {/* Search Input Well */}
      <div className="relative mb-8">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-ink-3">
          <SearchIcon className="w-4 h-4" />
        </div>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search notes across titles and contents"
          aria-label="Search query"
          autoFocus
          className="w-full h-12 pl-10 pr-10 rounded-xl bg-paper-raised border border-rule-strong text-ink text-base placeholder:text-ink-3 focus:outline-none focus:border-quill focus:bg-white transition-all shadow-xs"
        />
        {loading && (
          <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-ink-3">
            <Loader2 className="w-4 h-4 animate-spin" />
          </div>
        )}
      </div>

      {/* Results List */}
      <div>
        {query.trim() === '' ? (
          <div className="py-16 text-center text-ink-3 font-serif text-base">
            Type to search your notes. Press / to jump to the box.
          </div>
        ) : hasSearched && results.length === 0 && !loading ? (
          <div className="py-16 text-center text-ink-3 font-serif text-base">
            No notes found matching &ldquo;{query}&rdquo;
          </div>
        ) : (
          <div className="divide-y divide-rule">
            {results.map((item) => {
              const timeAgo = formatDistanceToNow(new Date(item.updatedAt), { addSuffix: true });
              return (
                <Link
                  key={item.id}
                  href={`/d/${item.slug}`}
                  className="group block py-5 px-2 -mx-2 rounded-lg hover:bg-paper-sunk/60 transition-colors"
                >
                  <div className="flex items-center justify-between gap-4 mb-1">
                    <h2 className="font-serif text-lg font-medium text-ink group-hover:text-quill transition-colors flex items-center gap-2">
                      <FileText className="w-4 h-4 text-ink-3 shrink-0" />
                      <span>{item.title || 'Untitled'}</span>
                    </h2>
                    <span className="text-xs text-ink-3 font-sans shrink-0">{timeAgo}</span>
                  </div>

                  {/* Excerpt: odd parts are the matched words */}
                  <p className="text-[0.9375rem] text-ink-2 font-serif leading-relaxed max-w-[68ch] pl-6">
                    {(item.excerpt || '…').split(/[\u0002\u0003]/).map((part, i) =>
                      i % 2 ? (
                        <mark key={i} className="bg-mark text-ink rounded-sm px-0.5">{part}</mark>
                      ) : (
                        part
                      )
                    )}
                  </p>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
