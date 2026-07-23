import { useState, useCallback } from 'react';
import { Settings as SettingsIcon, Home } from 'lucide-react';
import type { View, SubredditScanResult, Toast } from './types';
import {
  getApiKey,
  setApiKey,
  clearApiKey,
  getSubredditAbout,
  getSubredditPosts,
  getUserProfile,
  getRequestCount,
} from './api';
import { calculateHealthScore } from './scoring';
import {
  calculatePostsPerDay,
  calculateMedian,
  calculateAverage,
  getTimeDistribution,
  getScoreDistribution,
  getTopDomains,
  getPostTypeCounts,
  getContributors,
  detectRedFlags,
} from './utils';
import { KeyPrompt } from './components/KeyPrompt';
import { Toast as ToastComponent } from './components/Toast';
import { LandingPage } from './components/LandingPage';
import { CategoryView } from './components/CategoryView';
import { ScanResults } from './components/ScanResults';
import { ComparisonView } from './components/ComparisonView';
import { Settings } from './components/Settings';

export default function App() {
  const [apiKey, setApiKeyState] = useState(getApiKey);
  const [view, setView] = useState<View>('landing');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [scanResult, setScanResult] = useState<SubredditScanResult | null>(null);
  const [compareResult, setCompareResult] = useState<SubredditScanResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((message: string, type: Toast['type'] = 'info') => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, message, type }]);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const handleKeySubmit = (key: string) => {
    setApiKey(key);
    setApiKeyState(key);
  };

  const scanSubreddit = useCallback(
    async (sub: string) => {
      if (!apiKey) {
        setView('landing');
        return;
      }

      setLoading(true);
      try {
        const about = await getSubredditAbout(sub, apiKey);

        const [hot, newPosts, top, rising] = await Promise.all([
          getSubredditPosts(sub, 'hot', apiKey),
          getSubredditPosts(sub, 'new', apiKey),
          getSubredditPosts(sub, 'top', apiKey, 'month'),
          getSubredditPosts(sub, 'rising', apiKey),
        ]);

        const allPosts = [...hot, ...newPosts, ...top, ...rising];
        const uniquePosts = Array.from(new Map(allPosts.map((p) => [p.id, p])).values());

        const contributors = getContributors(uniquePosts);

        const profilePromises = contributors.map((c) =>
          getUserProfile(c.username, apiKey).catch(() => null)
        );
        const profiles = await Promise.all(profilePromises);

        contributors.forEach((c, i) => {
          if (profiles[i]) {
            c.profile = profiles[i];
          }
        });

        const postTypeCounts = getPostTypeCounts(uniquePosts);

        const scanData: SubredditScanResult = {
          about,
          posts: {
            postsPerDay: calculatePostsPerDay(uniquePosts),
            avgScore: calculateAverage(uniquePosts.map((p) => p.score)),
            medianScore: calculateMedian(uniquePosts.map((p) => p.score)),
            avgComments: calculateAverage(uniquePosts.map((p) => p.num_comments)),
            medianComments: calculateMedian(uniquePosts.map((p) => p.num_comments)),
            textPosts: postTypeCounts.text,
            linkPosts: postTypeCounts.link,
            imagePosts: postTypeCounts.image,
            topDomains: getTopDomains(uniquePosts),
            scoreDistribution: getScoreDistribution(uniquePosts),
            timeDistribution: getTimeDistribution(uniquePosts),
            posts: uniquePosts,
          },
          engagement: {
            commentRatio:
              uniquePosts.reduce((sum, p) => sum + p.num_comments, 0) / uniquePosts.length,
            avgUpvoteRatio:
              uniquePosts.reduce((sum, p) => sum + (p.upvote_ratio || 0), 0) / uniquePosts.length,
            crossposts: uniquePosts.filter((p) => p.crosspost_parent).length,
            totalAwards: uniquePosts.reduce((sum, p) => sum + (p.total_awards_received || 0), 0),
          },
          contributors,
          redFlags: detectRedFlags(uniquePosts, about),
          healthScore: calculateHealthScore(about, uniquePosts),
          relatedSubs: [],
        };

        setScanResult(scanData);
        setView('scan');
        addToast(`Scanned r/${sub}`, 'success');
      } catch (error) {
        addToast(`Failed to scan r/${sub}: ${error instanceof Error ? error.message : 'Unknown error'}`, 'error');
      } finally {
        setLoading(false);
      }
    },
    [apiKey, addToast]
  );

  const handleCompare = async (sub: string) => {
    if (!scanResult) return;
    setLoading(true);
    try {
      const about = await getSubredditAbout(sub, apiKey);
      const [hot, newPosts, top, rising] = await Promise.all([
        getSubredditPosts(sub, 'hot', apiKey),
        getSubredditPosts(sub, 'new', apiKey),
        getSubredditPosts(sub, 'top', apiKey, 'month'),
        getSubredditPosts(sub, 'rising', apiKey),
      ]);

      const allPosts = [...hot, ...newPosts, ...top, ...rising];
      const uniquePosts = Array.from(new Map(allPosts.map((p) => [p.id, p])).values());
      const contributors = getContributors(uniquePosts);
      const postTypeCounts = getPostTypeCounts(uniquePosts);

      const compareData: SubredditScanResult = {
        about,
        posts: {
          postsPerDay: calculatePostsPerDay(uniquePosts),
          avgScore: calculateAverage(uniquePosts.map((p) => p.score)),
          medianScore: calculateMedian(uniquePosts.map((p) => p.score)),
          avgComments: calculateAverage(uniquePosts.map((p) => p.num_comments)),
          medianComments: calculateMedian(uniquePosts.map((p) => p.num_comments)),
          textPosts: postTypeCounts.text,
          linkPosts: postTypeCounts.link,
          imagePosts: postTypeCounts.image,
          topDomains: getTopDomains(uniquePosts),
          scoreDistribution: getScoreDistribution(uniquePosts),
          timeDistribution: getTimeDistribution(uniquePosts),
          posts: uniquePosts,
        },
        engagement: {
          commentRatio: uniquePosts.reduce((sum, p) => sum + p.num_comments, 0) / uniquePosts.length,
          avgUpvoteRatio: uniquePosts.reduce((sum, p) => sum + (p.upvote_ratio || 0), 0) / uniquePosts.length,
          crossposts: uniquePosts.filter((p) => p.crosspost_parent).length,
          totalAwards: uniquePosts.reduce((sum, p) => sum + (p.total_awards_received || 0), 0),
        },
        contributors,
        redFlags: detectRedFlags(uniquePosts, about),
        healthScore: calculateHealthScore(about, uniquePosts),
        relatedSubs: [],
      };

      setCompareResult(compareData);
      setView('comparison');
    } catch (error) {
      addToast(`Failed to scan r/${sub}: ${error instanceof Error ? error.message : 'Unknown error'}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  if (!apiKey) {
    return <KeyPrompt onKeySubmit={handleKeySubmit} />;
  }

  return (
    <div className="min-h-screen bg-bg">
      {loading && (
        <div className="fixed inset-0 bg-bg/80 flex items-center justify-center z-50">
          <div className="flex items-center gap-3 text-text">
            <div className="w-5 h-5 border-2 border-accent border-t-transparent rounded-full animate-spin" />
            <span>Scanning...</span>
          </div>
        </div>
      )}

      <nav className="sticky top-0 z-40 bg-bg/90 backdrop-blur border-b border-border">
        <div className="max-w-6xl mx-auto px-4 h-12 flex items-center justify-between">
          <button
            onClick={() => setView('landing')}
            className="flex items-center gap-2 text-text hover:text-accent transition-colors"
          >
            <Home className="w-4 h-4" />
            <span className="font-medium text-sm">Sub Scanner</span>
          </button>
          <div className="flex items-center gap-4">
            <span className="text-xs text-muted">{getRequestCount()} / 1,000 used</span>
            <button
              onClick={() => setView('settings')}
              className="text-muted hover:text-text transition-colors"
            >
              <SettingsIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </nav>

      {view === 'landing' && (
        <LandingPage
          onSelectCategory={(cat) => {
            setSelectedCategory(cat);
            setView('category');
          }}
          onScanSubreddit={scanSubreddit}
        />
      )}

      {view === 'category' && (
        <CategoryView
          category={selectedCategory}
          onBack={() => setView('landing')}
          onScanSubreddit={scanSubreddit}
        />
      )}

      {view === 'scan' && scanResult && (
        <ScanResults
          result={scanResult}
          onBack={() => setView('landing')}
          onScanSubreddit={scanSubreddit}
          onCompare={handleCompare}
        />
      )}

      {view === 'comparison' && scanResult && compareResult && (
        <ComparisonView
          left={scanResult}
          right={compareResult}
          onBack={() => setView('scan')}
        />
      )}

      {view === 'settings' && (
        <Settings
          apiKey={apiKey}
          onUpdateKey={handleKeySubmit}
          onClearKey={() => {
            clearApiKey();
            setApiKeyState('');
          }}
          onBack={() => setView('landing')}
          requestsUsed={getRequestCount()}
        />
      )}

      <div className="fixed bottom-4 right-4 z-50 space-y-2">
        {toasts.map((toast) => (
          <ToastComponent key={toast.id} toast={toast} onDismiss={dismissToast} />
        ))}
      </div>
    </div>
  );
}
