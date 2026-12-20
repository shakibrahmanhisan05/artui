/** Demos: Bangladesh components (BDPhoneField, BDAddressFields, DeliveryZonePicker, MobileWalletPicker, CODNotice, CashOnDeliveryCheckout).
 *  Every value here is sample data: wallet names are "Wallet A/B/C", the number is a placeholder, fees and prices are made up. */
import { useState } from 'react';
import * as A from '../src';
import { type Demo, S, W } from './demo-kit';

const zones: A.DeliveryZone[] = [
  { id: 'in', label: 'ঢাকার ভেতরে', description: 'ঢাকা মহানগর', fee: 60, eta: { min: 1, max: 2 } },
  { id: 'out', label: 'ঢাকার বাইরে', description: 'সারা দেশে কুরিয়ার', fee: 120, eta: { min: 3, max: 5 } },
  { id: 'pick', label: 'দোকান থেকে নেবেন', fee: 0, eta: 'আজই' },
];
const zonesEn: A.DeliveryZone[] = [
  { id: 'in', label: 'Inside Dhaka', description: 'Dhaka metropolitan area', fee: 60, eta: { min: 1, max: 2 } },
  { id: 'out', label: 'Outside Dhaka', description: 'Courier nationwide', fee: 120, eta: { min: 3, max: 5 } },
  { id: 'pick', label: 'Pick up in store', fee: 0, eta: 'Today' },
];
// Neutral sample wallets: the app supplies real names, numbers and logos. The package ships none.
const wallets: A.MobileWallet[] = [
  { id: 'a', name: 'Wallet A', number: '01XXXXXXXXX', note: 'Personal account' },
  { id: 'b', name: 'Wallet B', number: '01YYYYYYYYY' },
  { id: 'c', name: 'Wallet C', number: '01ZZZZZZZZZ', disabled: true },
];
const items: A.CODItem[] = [
  { id: 'p1', name: 'সুতির পাঞ্জাবি', variant: 'M', qty: 2, price: 850 },
  { id: 'p2', name: 'গামছা', qty: 1, price: 300 },
];
const itemsEn: A.CODItem[] = [{ id: 'p1', name: 'Cotton panjabi', variant: 'M', qty: 2, price: 850 }, { id: 'p2', name: 'Gamchha', qty: 1, price: 300 }];

const Pair = ({ bn, en }: { bn: React.ReactNode; en: React.ReactNode }) => <S gap={6}>{bn}{en}</S>;

export const DEMOS_BD: Record<string, Demo> = {
  BDPhoneField: {
    code: `<BDPhoneField locale="bn" required name="phone" onValueChange={(typed, { normalized, valid }) => {}} />`,
    render: () => (
      <W max={420}>
        <Pair
          bn={<A.BDPhoneField locale="bn" required name="phone" defaultValue="+৮৮০ ১৭০০-০০০০০০" />}
          en={<A.BDPhoneField required defaultValue="+880 1700-000000" validateOn="change" label="Mobile number (English)" hint="Typed with +880, saved as 01700000000." />} />
      </W>
    ),
  },
  BDAddressFields: {
    code: `<BDAddressFields locale="bn" name="shipping" value={address} onValueChange={setAddress} errors={validateBDAddress(address, { locale: 'bn' })} />`,
    render: () => (
      <W max={640}>
        <Pair
          bn={<A.BDAddressFields locale="bn" name="shipping" defaultValue={{ division: '30', district: '3026', upazila: '', line: 'বাসা ১২, রোড ৫, ধানমন্ডি' }} />}
          en={<A.BDAddressFields locale="en" upazila="text" legend="Delivery address (upazila as free text)" />} />
      </W>
    ),
  },
  DeliveryZonePicker: {
    code: `<DeliveryZonePicker locale="bn" zones={[{ id: 'in', label: 'ঢাকার ভেতরে', fee: 60, eta: { min: 1, max: 2 } }]} onValueChange={(id, zone) => {}} />`,
    render: () => (
      <W max={560}>
        <Pair bn={<A.DeliveryZonePicker locale="bn" zones={zones} defaultValue="in" />} en={<A.DeliveryZonePicker zones={zonesEn} legend="Delivery area (English)" columns={1} />} />
      </W>
    ),
  },
  MobileWalletPicker: {
    code: `<MobileWalletPicker locale="bn" wallets={[{ id: 'a', name: 'Wallet A', number: '01XXXXXXXXX' }]} amount={2120} onValueChange={(id, wallet) => {}} />`,
    render: () => (
      <W max={560}>
        <Pair bn={<A.MobileWalletPicker locale="bn" wallets={wallets} defaultValue="a" amount={2120} />} en={<A.MobileWalletPicker wallets={wallets} legend="Pay with a mobile wallet (English)" />} />
      </W>
    ),
  },
  CODNotice: {
    code: `<CODNotice locale="bn" amount={2120} />`,
    render: () => (
      <W max={560}>
        <Pair bn={<A.CODNotice locale="bn" amount={2120} />} en={<A.CODNotice amount={2120} showCall={false} title="Pay at the door">Cash only. Please keep the exact amount ready.</A.CODNotice>} />
      </W>
    ),
  },
  CashOnDeliveryCheckout: {
    wide: true, tall: true,
    code: `<CashOnDeliveryCheckout locale="bn" items={items} zones={zones} onPlaceOrder={async (order) => { await send(order); }} />`,
    render: () => <CheckoutDemo />,
  },
};

function CheckoutDemo() {
  const [lang, setLang] = useState<'bn' | 'en'>('bn');
  return (
    <S gap={5}>
      <A.SegmentedControl label="Language" options={[{ value: 'bn', label: 'বাংলা' }, { value: 'en', label: 'English' }]} value={lang} onValueChange={(v) => setLang(v as 'bn' | 'en')} />
      <A.CashOnDeliveryCheckout key={lang} locale={lang} items={lang === 'bn' ? items : itemsEn} zones={lang === 'bn' ? zones : zonesEn} onPlaceOrder={() => new Promise<void>((r) => setTimeout(r, 400))} />
    </S>
  );
}
