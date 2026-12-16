import { ListingManager } from '@/components/ListingManager';

export const metadata = { title: 'Katalog alat' };

export default function Page() {
  return <ListingManager kind="gear" />;
}
