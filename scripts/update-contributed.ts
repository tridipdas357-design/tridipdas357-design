import fs from 'node:fs';
import path from 'node:path';

type Entry = {
  repository: { nameWithOwner: string; url: string; isPrivate: boolean };
  contributions: { totalCount: number };
};

export async function updateContributed(root: string, username: string) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return;
  const query = `query($login: String!) {
    user(login: $login) {
      contributionsCollection {
        commitContributionsByRepository(maxRepositories: 100) {
          repository { nameWithOwner url isPrivate }
          contributions { totalCount }
        }
      }
    }
  }`;
  try {
    const response = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, variables: { login: username } }),
    });
    if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
    const result = await response.json() as {
      data?: { user?: { contributionsCollection: { commitContributionsByRepository: Entry[] } } };
    };
    const entries = result.data?.user?.contributionsCollection.commitContributionsByRepository;
    if (!entries) throw new Error('No contribution data returned');
    const top = entries.filter(e => !e.repository.isPrivate)
      .sort((a, b) => b.contributions.totalCount - a.contributions.totalCount ||
        a.repository.nameWithOwner.localeCompare(b.repository.nameWithOwner))
      .slice(0, 5);
    if (!top.length) return;
    const rows = top.map(e =>
      `| [${e.repository.nameWithOwner}](${e.repository.url}) | ${e.contributions.totalCount} |`
    ).join('\n');
    const block = `<!-- contributions:start -->\nPublic commit contributions over the past year.\n\n| Repository | Contributions |\n| --- | ---: |\n${rows}\n<!-- contributions:end -->`;
    const file = path.join(root, 'README.md');
    const readme = fs.readFileSync(file, 'utf8');
    const pattern = /<!-- contributions:start -->[\s\S]*?<!-- contributions:end -->/;
    if (pattern.test(readme)) fs.writeFileSync(file, readme.replace(pattern, block));
  } catch (error) {
    console.warn('Keeping previous contribution table:', error);
  }
}
