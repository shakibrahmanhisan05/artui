// Questions and answers in the ArtUI Accordion (S-23, home FAQ).
import { Accordion } from '@tarunno/artui';

export default function Faq({ items }: { items: { id: string; title: string; content: string }[] }) {
  return <Accordion items={items} type="multiple" />;
}
