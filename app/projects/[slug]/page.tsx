import { redirect } from "next/navigation";

interface Params {
  slug: string;
}

export default async function ProjectDetailRedirectPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  redirect(`/work/${slug}`);
}
