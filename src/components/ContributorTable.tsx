import type { Contributor } from '../types';
import { formatNumber, timeAgo } from '../utils';

interface ContributorTableProps {
  contributors: Contributor[];
}

export function ContributorTable({ contributors }: ContributorTableProps) {
  if (contributors.length === 0) {
    return <p className="text-muted text-sm">No contributor data available</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border">
            <th className="text-left py-2 text-muted font-medium">Username</th>
            <th className="text-right py-2 text-muted font-medium">Posts</th>
            <th className="text-right py-2 text-muted font-medium">Karma</th>
            <th className="text-right py-2 text-muted font-medium">Account Age</th>
          </tr>
        </thead>
        <tbody>
          {contributors.map((c) => (
            <tr key={c.username} className="border-b border-border/50 hover:bg-bg/50">
              <td className="py-2">
                <a
                  href={`https://reddit.com/u/${c.username}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent hover:underline"
                >
                  u/{c.username}
                </a>
              </td>
              <td className="text-right py-2 text-text">{c.postCount}</td>
              <td className="text-right py-2 text-text">
                {c.profile ? formatNumber(c.profile.total_karma) : '—'}
              </td>
              <td className="text-right py-2 text-text-dim">
                {c.profile ? timeAgo(c.profile.created_utc) : '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
