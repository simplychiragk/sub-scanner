import { SubredditCard } from './SubredditCard';

interface RelatedSubsProps {
  subs: string[];
  onScan: (sub: string) => void;
}

export function RelatedSubs({ subs, onScan }: RelatedSubsProps) {
  if (subs.length === 0) {
    return <p className="text-muted text-sm">No related subreddits found</p>;
  }

  return (
    <div className="space-y-2">
      {subs.slice(0, 10).map((sub) => (
        <SubredditCard key={sub} name={sub} onClick={() => onScan(sub)} />
      ))}
    </div>
  );
}
