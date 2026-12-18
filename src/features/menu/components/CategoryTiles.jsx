import Link from "next/link";
import { getDictionary } from "@/shared/i18n/dictionaries";
import { getCategories } from "../queries";
import CategoryIcon from "./CategoryIcon";

export default async function CategoryTiles({ lang }) {
  const t = getDictionary(lang).explore;
  const categories = await getCategories();

  return (
    <section className="explore">
      <h2 className="section-title" dir="auto">{t.title}</h2>

      <ul className="chips">
        {categories.map((c) => (
          <li key={c.slug}>
            <Link href={`/${lang}/${c.href}`} className="chip">
              <CategoryIcon name={c.icon} />
              <span dir="auto">{c.name[lang] ?? c.name.en}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}