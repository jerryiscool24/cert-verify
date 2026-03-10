import { useState } from 'react';
import { RegisterForm } from '../features/register/RegisterForm';
import { RegisterResult } from '../features/register/RegisterResult';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import type { RegisterResponse } from '../types';

export function RegisterPage() {
  const [result, setResult] = useState<RegisterResponse | null>(null);

  return (
    <div className="max-w-2xl mx-auto py-10 px-4 flex flex-col gap-8">
      <div className="flex items-center gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-bold text-gray-900">Register Certificate</h1>
            <Badge variant="indigo">Admin</Badge>
          </div>
          <p className="text-sm text-gray-500">
            Upload a document to register its hash on the blockchain.
          </p>
        </div>
      </div>

      {result ? (
        <>
          <Card>
            <RegisterResult result={result} />
          </Card>
          <button
            onClick={() => setResult(null)}
            className="text-sm text-indigo-600 hover:underline text-center"
          >
            Register another certificate
          </button>
        </>
      ) : (
        <Card>
          <RegisterForm onSuccess={setResult} />
        </Card>
      )}
    </div>
  );
}
