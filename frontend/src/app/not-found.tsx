import { headers } from 'next/headers';
import { NotFoundTerminal } from '@/components/terminal/NotFoundTerminal';

export default async function NotFound() {
  const headersList = await headers();
  const invokedPath = headersList.get('x-invoke-path') ?? '';
  const missingPath = invokedPath.startsWith('/') ? invokedPath : undefined;

  return <NotFoundTerminal missingPath={missingPath} />;
}
