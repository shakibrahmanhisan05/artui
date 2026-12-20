import { createRoot } from 'react-dom/client';
import { useState } from 'react';
import { ThemeRoot } from '../../src/react/theme-root';
import { Button, IconButton, ButtonGroup, ToggleButtonGroup, CopyButton, ConfirmAction, ToggleButton } from '../../src/components/buttons';
import { TextField, PasswordField, NumberField, Checkbox, RadioGroup, Switch, SegmentedControl, ChoiceChips, Slider, RangeSlider, RatingInput, ColorSwatchPicker, OtpInput, Textarea, NativeSelect, RadioCardGroup, SearchField, CurrencyField } from '../../src/components/forms';
import { Stack, Inline, Surface, Divider, Grid } from '../../src/components/layout';
import { Bell, Heart, Settings, Trash, Download } from '@tarunno/articon/react';
const packs = (new URLSearchParams(location.search).get('packs') ?? 'clean-minimal,editorial,neo-brutalist').split(',');
const mode = (new URLSearchParams(location.search).get('mode') ?? 'light') as any;
function Demo() {
  const [st, setSt] = useState<any>('idle');
  return (
    <Stack gap={6}>
      <Inline gap={3} wrap>
        <Button icon={Bell}>Notify me</Button>
        <Button variant="soft">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="link">Link</Button>
        <Button tone="danger" icon={Trash}>Delete</Button>
        <Button loading>Saving</Button>
        <Button status="success" variant="outline" tone="success">Saved</Button>
        <IconButton label="Settings" icon={Settings} />
        <IconButton label="Like" icon={Heart} variant="soft" tone="brand" />
      </Inline>
      <Inline gap={3} wrap>
        <ButtonGroup label="View"><Button variant="outline" tone="neutral">Day</Button><Button variant="outline" tone="neutral">Week</Button><Button variant="outline" tone="neutral">Month</Button></ButtonGroup>
        <ToggleButtonGroup label="Align" items={[{ value: 'l', label: 'Left' }, { value: 'c', label: 'Center' }, { value: 'r', label: 'Right' }]} />
        <CopyButton value="npm i @tarunno/artui" />
        <ConfirmAction onConfirm={() => {}}>Remove</ConfirmAction>
        <ToggleButton defaultPressed>Bold</ToggleButton>
        <Button size="sm" icon={Download} variant="soft" tone="neutral">Export</Button>
      </Inline>
      <Grid min="240px" gap={6}>
        <TextField label="Full name" hint="As it appears on your ID" placeholder="Ada Lovelace" required />
        <TextField label="Email" error="Enter an email address like name@example.com" defaultValue="ada@" />
        <SearchField label="Search" hideLabel placeholder="Search docs" defaultValue="tokens" />
        <PasswordField label="Password" showStrength defaultValue="Hunter22" newPassword />
        <NumberField label="Seats" defaultValue={12} min={1} max={500} />
        <CurrencyField label="Budget" defaultValue={1250} />
        <NativeSelect label="Country" options={[{ value: 'nz', label: 'New Zealand' }, { value: 'pt', label: 'Portugal' }]} defaultValue="pt" />
        <Textarea label="Notes" showCount maxLength={200} defaultValue="Bring the signed form." />
      </Grid>
      <Grid min="220px" gap={6}>
        <Stack gap={3}>
          <Checkbox label="Email me updates" description="Weekly, never more" defaultChecked />
          <Checkbox label="Partially selected" indeterminate />
          <Checkbox label="Accept terms" error="Required to continue" />
          <Switch label="Two-factor authentication" description="Use an app code at sign-in" defaultChecked />
          <Switch label="Compact rows" />
        </Stack>
        <RadioGroup legend="Delivery" defaultValue="std" options={[{ value: 'std', label: 'Standard', description: '3–5 days' }, { value: 'exp', label: 'Express', description: 'Next day' }]} />
        <Stack gap={5}>
          <SegmentedControl label="Range" options={[{ value: 'd', label: 'Day' }, { value: 'w', label: 'Week' }, { value: 'm', label: 'Month' }]} defaultValue="w" />
          <ChoiceChips label="Tags" multiple defaultValue={['ui']} options={[{ value: 'ui', label: 'Interface' }, { value: 'mo', label: 'Motion' }, { value: 'so', label: 'Sound' }]} />
          <Slider label="Volume" defaultValue={40} format={(v) => v + '%'} />
          <RangeSlider label="Price" defaultValue={[20, 70]} format={(v) => '$' + v} />
        </Stack>
        <Stack gap={5}>
          <RatingInput label="Rate this lesson" defaultValue={4} labels={['Poor', 'Fair', 'Good', 'Great', 'Excellent']} />
          <ColorSwatchPicker label="Colour" swatches={[{ value: 'a', color: '#2f6b4f', name: 'Fern' }, { value: 'b', color: '#d9b44a', name: 'Mustard' }, { value: 'c', color: '#1d2a44', name: 'Ink' }, { value: 'd', color: '#f2e6d8', name: 'Oat' }]} />
          <OtpInput defaultValue="482" />
        </Stack>
      </Grid>
      <RadioCardGroup legend="Plan" defaultValue="pro" options={[{ value: 'free', label: 'Starter', description: 'For trying things out', meta: '$0' }, { value: 'pro', label: 'Studio', description: 'Teams up to 20', meta: '$24' }, { value: 'ent', label: 'Campus', description: 'SSO and audit log', meta: 'Talk to us' }]} />
    </Stack>
  );
}
createRoot(document.getElementById('root')!).render(
  <div style={{ display: 'grid', gap: 0 }}>
    {packs.map((p) => (
      <ThemeRoot key={p} theme={{ style: p as any, mode }} style={{ padding: 32 }}>
        <p className="aui-label" style={{ marginBottom: 16 }}>{p}</p>
        <Demo />
      </ThemeRoot>
    ))}
  </div>
);
