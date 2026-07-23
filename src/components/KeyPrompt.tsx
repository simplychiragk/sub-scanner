import { useState } from 'react';
import { Key, ExternalLink } from 'lucide-react';

interface KeyPromptProps {
  onKeySubmit: (key: string) => void;
  loading?: boolean;
}

export function KeyPrompt({ onKeySubmit, loading }: KeyPromptProps) {
  const [key, setKey] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (key.startsWith('syl_') && key.length > 4) {
      setError('');
      onKeySubmit(key);
    } else {
      setError('Key must start with syl_');
    }
  };

  return (
    <div className="fixed inset-0 bg-bg/90 flex items-center justify-center p-4 z-50">
      <div className="bg-card border border-border rounded-lg p-8 max-w-md w-full">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-accent/10 rounded-lg">
            <Key className="w-6 h-6 text-accent" />
          </div>
          <h2 className="text-xl font-semibold text-text">Connect to Sylvia</h2>
        </div>

        <p className="text-text-dim text-sm mb-6">
          Enter your Sylvia API key to start scanning subreddits.
          Get 1,000 free requests at{' '}
          <a
            href="https://sylvia-api.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent hover:underline inline-flex items-center gap-1"
          >
            sylvia-api.com
            <ExternalLink className="w-3 h-3" />
          </a>
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="password"
            value={key}
            onChange={(e) => { setKey(e.target.value); setError(''); }}
            placeholder="syl_your_api_key_here"
            className="w-full px-4 py-3 bg-bg border border-border rounded-lg text-text placeholder-muted focus:outline-none focus:border-accent transition-colors"
            autoFocus
          />
          {error && (
            <p className="text-danger text-xs">{error}</p>
          )}
          <button
            type="submit"
            disabled={!key.startsWith('syl_') || loading}
            className="w-full py-3 bg-accent text-bg font-medium rounded-lg hover:bg-accent-dim transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Validating...' : 'Start Scanning'}
          </button>
        </form>

        <p className="text-muted text-xs mt-4 text-center">
          Your key is stored locally and never sent to our servers.
        </p>
      </div>
    </div>
  );
}
