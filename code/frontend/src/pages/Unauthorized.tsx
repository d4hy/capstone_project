import { Button } from '@/components/ui/button';
import { Link } from 'react-router';

function Unauthorized() {
  return (
    <main className="mx-auto max-w-lg space-y-4 px-6 py-12">
      <h1 className="text-2xl font-semibold">Unauthorized</h1>
      <Button asChild variant="outline">
        <Link to="/auth">Log in</Link>
      </Button>
    </main>
  );
}
export default Unauthorized