'use client';
// Website navigation bar: icon-only controls carry aria-label; icons beside text are decorative.
import { BookOpen, Tag, Search, BellDot, ShoppingCart, UserRound } from '@tarunno/articon/react';

export function NavBar({ cartCount = 2, unread = 3 }: { cartCount?: number; unread?: number }) {
  return (
    <nav aria-label="Main" className="nav">
      <a href="/" className="logo">Fieldnote</a>
      <a href="/docs"><BookOpen size={18} /> Docs</a>
      <a href="/pricing"><Tag size={18} /> Pricing</a>
      <button type="button" aria-label="Search"><Search /></button>
      <button type="button" aria-label={`Notifications, ${unread} unread`}><BellDot /></button>
      <button type="button" aria-label={`Cart, ${cartCount} items`}><ShoppingCart /></button>
      <a href="/account" aria-label="Your account"><UserRound /></a>
    </nav>
  );
}
