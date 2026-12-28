import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import EditorialArticleShell from '@/components/EditorialArticleShell';
import { getCollectionSlugs, getPostBySlug } from '@/lib/content';

export async function generateStaticParams() {
  return getCollectionSlugs('soc-lab').map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getPostBySlug('soc-lab', slug);
  if (!article) {
    return { title: 'Module Not Found — Home SOC Lab' };
  }
  return {
    title: article.title,
    description: article.description,
    openGraph: {
      title: `${article.title} | Wazuh Home SOC Lab`,
      description: article.description,
      type: 'article',
    },
  };
}

export default async function SocLabPost({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getPostBySlug('soc-lab', slug);

  if (!article) {
    notFound();
  }

  return <EditorialArticleShell article={article} />;
}
