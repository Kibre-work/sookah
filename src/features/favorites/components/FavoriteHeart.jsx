import { getFavoriteIds } from "@/features/favorites/queries";
import FavoriteButton from "./FavoriteButton";

// Server component: finds out if this product is already saved.
export default async function FavoriteHeart({ productId, lang, label }) {
  const ids = await getFavoriteIds();

  return (
    <FavoriteButton
      productId={productId}
      initialSaved={ids ? ids.has(productId) : false}
      loggedIn={ids !== null}
      lang={lang}
      label={label}
    />
  );
}