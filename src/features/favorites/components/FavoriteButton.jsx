"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { HeartIcon } from "@/shared/ui/icons";
import { toggleFavorite } from "@/features/favorites/actions";

export default function FavoriteButton({ productId, initialSaved, loggedIn, lang, label }) {
  const [saved, setSaved] = useState(initialSaved);
  const [pending, startTransition] = useTransition();

  // Logged out: the heart sends the visitor to the log-in page.
  if (!loggedIn) {
    return (
      <Link href={`/${lang}/login`} className="card-heart" aria-label={label}>
        <HeartIcon size={20} />
      </Link>
    );
  }

  function onClick() {
    setSaved((s) => !s); // show the change immediately
    startTransition(async () => {
      const result = await toggleFavorite(productId);
      if (result.ok) setSaved(result.saved);
      else setSaved((s) => !s); // failed: undo
    });
  }

  return (
    <button
      type="button"
      className={`card-heart${saved ? " is-saved" : ""}`}
      aria-label={label}
      aria-pressed={saved}
      disabled={pending}
      onClick={onClick}
    >
      <HeartIcon size={20} />
    </button>
  );
}