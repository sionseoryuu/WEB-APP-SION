import React from 'react';
import { PRIVACY, PRIVACY_VERSION } from './privacyText.js';

// Isi kebijakan privasi (dipakai di halaman Profil dan Sheet dari Onboarding).
// Kontak penyelenggara diisi lewat VITE_PRIVACY_CONTACT; bila kosong, baris kontak tidak ditampilkan.
const CONTACT = (import.meta.env.VITE_PRIVACY_CONTACT || '').trim();

export default function PrivacyPolicy({ lang = 'id' }) {
  const d = PRIVACY[lang] || PRIVACY.id;
  return (
    <div className="space-y-4 text-sm text-life-text">
      <p className="text-[11px] text-life-muted">
        {d.updated}: {PRIVACY_VERSION}
      </p>
      <p className="text-life-muted leading-relaxed">{d.intro}</p>
      {d.sections.map((s) => (
        <section key={s.h} className="space-y-1.5">
          <h2 className="text-sm font-semibold text-life-soft">{s.h}</h2>
          {s.p.map((x) => (
            <p key={x} className="text-xs text-life-muted leading-relaxed">
              {x}
            </p>
          ))}
          {CONTACT && (s.h === 'Perubahan dan kontak' || s.h === 'Changes and contact') && (
            <p className="text-xs text-life-text">{CONTACT}</p>
          )}
        </section>
      ))}
    </div>
  );
}
