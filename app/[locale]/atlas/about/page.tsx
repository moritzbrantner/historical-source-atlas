import { AtlasAboutPage } from '@/src/atlas/app/AtlasAboutPage';
import { createPageMetadata } from '@/src/site-config/page-metadata';

export function generateMetadata() {
  return createPageMetadata({ title: 'About the atlas' });
}

export default function LocalizedAtlasAboutPage() {
  return <AtlasAboutPage />;
}
