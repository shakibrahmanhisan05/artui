'use client';
// Mobile bottom navigation: touch has no hover, so tabs animate on press.
import { useState } from 'react';
import { House, Search, Plus, Heart, UserRound } from '@tarunno/articon/react';

const TABS = [
  { id: 'home', label: 'Home', Icon: House },
  { id: 'search', label: 'Search', Icon: Search },
  { id: 'new', label: 'New', Icon: Plus },
  { id: 'saved', label: 'Saved', Icon: Heart },
  { id: 'profile', label: 'Profile', Icon: UserRound },
] as const;

export function MobileTabBar({ onChange }: { onChange?: (id: string) => void }) {
  const [active, setActive] = useState<string>('home');
  return (
    <div role="tablist" aria-label="App sections" className="tabbar">
      {TABS.map(({ id, label, Icon }) => (
        <button key={id} role="tab" aria-selected={active === id} onClick={() => { setActive(id); onChange?.(id); }}>
          <Icon size={22} animate="click" variant={active === id ? 'solid' : 'outline'} />
          <span>{label}</span>
        </button>
      ))}
    </div>
  );
}
