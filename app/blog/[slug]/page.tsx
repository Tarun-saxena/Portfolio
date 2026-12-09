import { redirect } from "next/navigation";

interface Params {
  slug: string;
}

export default async function BlogPostRedirectPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  redirect(`/notes/${slug}`);
}
