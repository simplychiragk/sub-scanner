import { useState } from 'react';
import { ArrowLeft, Key, ExternalLink, Trash2 } from 'lucide-react';

interface SettingsProps {
  apiKey: string;
  onUpdateKey: (key: string) => void;
  onClearKey: () => void;
  onBack: () => void;
  requestsUsed: number;
}

export function Settings({ apiKey, onUpdateKey, onClearKey, onBack, requestsUsed }: SettingsProps) {
  const [newKey, setNewKey] = useState('');
  const maskedKey = apiKey ? `syl_...${apiKey.slice(-4)}` : 'Not set';

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (newKey.startsWith('syl_') && newKey.length > 4) {
      onUpdateKey(newKey);
      setNewKey('');
    }
  };

  return (
    <div className="min-h-screen bg-bg">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-muted hover:text-text transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <h1 className="text-2xl font-bold text-text mb-8">Settings</h1>

        <div className="space-y-6">
          <div className="bg-card border border-border rounded-lg p-6">
            <div className="flex items-center gap-3 mb-4">
              <Key className="w-5 h-5 text-accent" />
              <h2 className="font-medium text-text">API Key</h2>
            </div>

            <div className="mb-4">
              <p className="text-sm text-muted mb-1">Current key</p>
              <p className="text-text font-mono">{maskedKey}</p>
            </div>

            <form onSubmit={handleUpdate} className="flex gap-2">
              <input
                type="password"
                value={newKey}
                onChange={(e) => setNewKey(e.target.value)}
                placeholder="Enter new API key"
                className="flex-1 px-4 py-2 bg-bg border border-border rounded-lg text-text placeholder-muted focus:outline-none focus:border-accent transition-colors"
              />
              <button
                type="submit"
                disabled={!newKey.startsWith('syl_')}
                className="px-4 py-2 bg-accent text-bg rounded-lg hover:bg-accent-dim transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Update
              </button>
            </form>

            <button
              onClick={onClearKey}
              className="mt-4 flex items-center gap-2 text-danger text-sm hover:underline"
            >
              <Trash2 className="w-4 h-4" />
              Clear key
            </button>
          </div>

          <div className="bg-card border border-border rounded-lg p-6">
            <h2 className="font-medium text-text mb-4">Session Stats</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-bg rounded-lg p-4">
                <p className="text-muted text-xs mb-1">API calls made</p>
                <p className="text-xl font-bold text-text">{requestsUsed}</p>
              </div>
              <div className="bg-bg rounded-lg p-4">
                <p className="text-muted text-xs mb-1">Estimated remaining</p>
                <p className="text-xl font-bold text-text">{Math.max(0, 1000 - requestsUsed)}</p>
              </div>
            </div>
          </div>

          <div className="bg-card border border-border rounded-lg p-6">
            <h2 className="font-medium text-text mb-2">Get a free key</h2>
            <p className="text-muted text-sm mb-4">
              Sign up at Sylvia API for 1,000 free Reddit API requests.
            </p>
            <a
              href="https://sylvia-api.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-accent hover:underline"
            >
              sylvia-api.com
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
