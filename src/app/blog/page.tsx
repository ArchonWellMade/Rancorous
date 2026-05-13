import Link from "next/link";
import Image from "next/image";
import { query } from "@/lib/db";
import { legacyAsset } from "@/lib/utils";

type Post = { id: number; title: string; excerpt: string | null; image: string | null; category: string | null; author: string; created_at: string };

export const revalidate = 300;

export default async function BlogIndex() {
  let posts: Post[] = [];
  try { posts = await query<Post>("SELECT id, title, excerpt, image, category, author, created_at FROM blog_posts ORDER BY id DESC LIMIT 30"); } catch {}
  return (
    <div className="max-w-6xl mx-auto px-6 py-16">
      <h1 className="section-title">Chronicles</h1>
      <p className="section-subtitle">Wellness wisdom from the Himalayas</p>
      {posts.length === 0 ? <p className="text-center opacity-70 py-12">No posts yet.</p> : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">
          {posts.map((p) => (
            <Link key={p.id} href={`/blog/${p.id}`} className="group block bg-darkgray border border-gold/15 hover:border-gold rounded-2xl overflow-hidden transition-all hover:-translate-y-1">
              {p.image && (
                <div className="aspect-video overflow-hidden">
                  <Image src={legacyAsset(p.image)} alt={p.title} width={600} height={400} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" unoptimized />
                </div>
              )}
              <div className="p-5">
                {p.category && <p className="text-xs uppercase tracking-wider text-gold-light/70 mb-2">{p.category}</p>}
                <h3 className="font-serif text-xl text-gold mb-2">{p.title}</h3>
                <p className="text-sm opacity-80 line-clamp-3">{p.excerpt}</p>
                <p className="text-xs opacity-60 mt-3">By {p.author} · {new Date(p.created_at).toLocaleDateString()}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
