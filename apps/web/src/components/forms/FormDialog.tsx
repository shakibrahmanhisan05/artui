// S-24 / S-25: a form in a Dialog, or a BottomSheet on small screens.
import { useEffect, useState, type ReactNode } from 'react';
import { BottomSheet, Dialog } from '@tarunno/artui';

export function FormDialog({ open, onOpenChange, title, children }: { open: boolean; onOpenChange: (o: boolean) => void; title: string; children: ReactNode }) {
  const [small, setSmall] = useState(false);
  useEffect(() => {
    const mq = matchMedia('(max-width: 600px)');
    const sync = () => setSmall(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);
  const p = { open, onOpenChange, title };
  // Mounted only while open, so closing removes the Turnstile widget and the draft is read again next time.
  return small ? <BottomSheet {...p} snapPoints={[0.92]}>{open && children}</BottomSheet> : <Dialog {...p}>{open && children}</Dialog>;
}
