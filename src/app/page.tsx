import HostDashboard from '@/components/HostDashboard';
import { HostStoreProvider } from '@/lib/hostStore';

export default function HomePage() {
  return (
    <HostStoreProvider>
      <HostDashboard />
    </HostStoreProvider>
  );
}
