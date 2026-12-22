import React from 'react';

const caret = (name: string, color: string) => (
  <span className="relative inline-block w-0.5 h-[1.1em] align-text-bottom" style={{ backgroundColor: color }}>
    <span className="absolute left-0 bottom-full font-sans text-[11px] leading-none text-white px-1.5 py-0.5 rounded-sm" style={{ backgroundColor: color }}>
      {name}
    </span>
  </span>
);

/** Sign-in and sign-up: the form beside a picture of what the product does. */
export function AuthShell({ title, intro, children }: { title: string; intro: string; children: React.ReactNode }) {
  return (
    <div className="flex-1 w-full max-w-[1040px] mx-auto px-4 sm:px-6 py-10 grid gap-10 lg:grid-cols-[1.1fr_1fr] items-center">
      <div aria-hidden="true" className="sheet hidden lg:block pr-8 py-10 font-serif text-lg leading-loose text-ink">
        <p className="text-3xl font-semibold mb-4">Trip plan</p>
        <p>Take the early train so we arrive before lunch.{caret('Nadia', '#1F7A5C')}</p>
        <p>
          Book the guest house <span className="bg-mark">for two nights</span>, not one.{caret('Rafi', '#B4402B')}
        </p>
        <p className="text-ink-3">Two people, one note, nothing overwritten.</p>
      </div>
      <div className="w-full max-w-sm mx-auto">
        <h1 className="font-serif text-3xl font-semibold text-ink mb-2">{title}</h1>
        <p className="text-ink-2 mb-7">{intro}</p>
        {children}
      </div>
    </div>
  );
}
