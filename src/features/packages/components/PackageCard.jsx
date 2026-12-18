import Image from "next/image";
import { GiftIcon } from "@/shared/ui/icons";
import { formatPrice } from "@/shared/lib/format";

export default function PackageCard({ item, lang }) {
  const name = item.name[lang] ?? item.name.en;
  const description = item.description[lang] ?? item.description.en;

  return (
    <article className="card">
      <div className="card-media">
        {item.image ? (
          <Image
            src={item.image}
            alt={name}
            fill
            sizes="240px"
            className="card-img"
          />
        ) : (
          <GiftIcon size={44} />
        )}
      </div>

      <div className="card-body">
        <h3 className="card-name" dir="auto">{name}</h3>
        <p className="card-text" dir="auto">{description}</p>
        <p className="card-price">{formatPrice(item.price, lang)}</p>
      </div>
    </article>
  );
}