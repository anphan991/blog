import HomeClient from '@/components/HomeClient';
import { fetchGitHubContributions } from '@/lib/github';

export const revalidate = 1800;

export default async function HomePage() {
  const githubData = await fetchGitHubContributions('anphan991');
  return <HomeClient githubData={githubData} />;
}
