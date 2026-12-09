'use client';
import type { ReactNode } from 'react';
import { Banner, HeaderBack } from './ui';

export default function TextPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="stack grow split">
      <Banner bg="#1D1F24" style={{ paddingBottom: 24 }}>
        <HeaderBack back="/" />
        <h1 className="h1" style={{ marginTop: 14 }}>{title}</h1>
      </Banner>
      <div className="side">
        <article style={{ padding: '18px 20px 32px', fontSize: 15, lineHeight: 1.55 }} className="prose">{children}</article>
      </div>
    </div>
  );
}
