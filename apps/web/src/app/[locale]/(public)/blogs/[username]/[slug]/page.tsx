import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';

import { BlogPostView } from '@/components/blogs/blog-post-view';
import { BlogComments } from '@/components/blogs/blog-comments';
import { BlogReactions } from '@/components/blogs/blog-reactions';
import { buildBlogPostMetadata, isReservedBlogSegment, type BlogAuthorProfile } from '@/lib/blogs/seo';
import { getBlogPost } from '@/lib/blogs/queries';
import { getViewerBlogAuthor } from '@/lib/blogs/actions';

interface PostPageProps {
  readonly params: Promise<{ locale: string; username: string; slug: string }>;
}

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const { username, slug } = await params;

  if (isReservedBlogSegment(username)) {
    return { title: 'Not Found', robots: { index: false, follow: false } };
  }

  const lookup = await getBlogPost(decodeURIComponent(username), decodeURIComponent(slug));
  if (lookup.status !== 'ok') {
    return { title: 'Not Found', robots: { index: false, follow: false } };
  }

  const authorProfiles: BlogAuthorProfile[] = [
    { handle: lookup.post.primaryAuthorHandle, displayName: lookup.post.primaryAuthorDisplayName },
    ...(lookup.post.coAuthorHandles ?? []).map((handle) => ({ handle, displayName: null as string | null })),
  ];

  return buildBlogPostMetadata(lookup.post, authorProfiles);
}

export default async function BlogPostPage({ params }: PostPageProps) {
  const { username, slug } = await params;

  if (isReservedBlogSegment(username)) {
    notFound();
  }

  const lookup = await getBlogPost(decodeURIComponent(username), decodeURIComponent(slug));

  if (lookup.status === 'redirect') {
    permanentRedirect(`/blogs/${lookup.redirect.handle}/${lookup.redirect.slug}`);
  }

  if (lookup.status === 'not-found') {
    notFound();
  }

  const post = lookup.post;
  const [{ locale }, viewer, t] = await Promise.all([params, getViewerBlogAuthor(), getTranslations('home')]);
  const returnPath = `${locale === 'en-US' ? '' : '/' + locale}/blogs/${encodeURIComponent(username)}/${encodeURIComponent(slug)}#comments`;

  return (
    <>
      <BlogPostView post={post} />
      {post.id ? (
        <div id="comments" className="mx-auto max-w-3xl scroll-mt-20 px-4 pb-12">
          {!viewer.userId && post.allowComments !== false && (
            <Link
              href={`/sign-up?redirectTo=${encodeURIComponent(returnPath)}`}
              className="mb-4 inline-flex min-h-11 items-center rounded-xl bg-primary px-5 font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              {t('discuss')}
            </Link>
          )}
          <BlogReactions
            postId={post.id}
            currentUserId={viewer.userId}
            initialReactionCount={post.reactionCount ?? 0}
          />
          <BlogComments
            postId={post.id}
            allowComments={post.allowComments ?? true}
            currentUserId={viewer.userId}
            isPostAuthor={
              viewer.handle != null &&
              viewer.handle.length > 0 &&
              (viewer.handle === username ||
                (post.coAuthorHandles ?? []).includes(viewer.handle))
            }
            coAuthorIds={[]}
            currentUserHandle={viewer.handle}
          />
        </div>
      ) : null}
    </>
  );
}
