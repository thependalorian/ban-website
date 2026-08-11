import { PageHero } from "@/components/blocks";
import { ContentEditor } from "@/components/ContentEditor";

export const dynamic = "force-dynamic";

export default async function NewContentPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const { type } = await searchParams;
  return (
    <div>
      <PageHero title="New content" lead="Create an article, press release, publication, webinar, or event." />
      <div className="p-8">
        <ContentEditor
          initial={{
            type: type ?? "news",
            title: "",
            slug: "",
            summary: "",
            body: "",
            author: "BAN",
            published: "",
            isPublished: true,
            cover: null,
          }}
        />
      </div>
    </div>
  );
}
