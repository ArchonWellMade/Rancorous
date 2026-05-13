import Image from "next/image";
import { notFound } from "next/navigation";
import { one } from "@/lib/db";
import { legacyAsset } from "@/lib/utils";

type Post = { id: number; title: string; content: string; image: string | null; category: string | null; author: string; created_at: string };

export default async function BlogPost(props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;
  const post = await one<Post>("SELECT * FROM blog_posts WHERE id = ?", [Number(id)]);
  if (!post) notFound();
  return (
    <article className="max-w-3xl mx-auto px-6 py-16">
      {post.category && <p className="text-xs uppercase tracking-wider text-gold mb-4">{post.category}</p>}
      <h1 className="font-serif text-4xl md:text-5xl text-gold mb-4">{post.title}</h1>
      <p className="opacity-70 text-sm mb-8">By {post.author} · {new Date(post.created_at).toLocaleDateString()}</p>
      {post.image && <Image src={legacyAsset(post.image)} alt={post.title} width={1200} height={700} className="w-full h-auto rounded-2xl mb-8" unoptimized />}
      <div className="prose prose-invert max-w-none whitespace-pre-line leading-relaxed">{post.content}</div>
    </article>
  );
}
