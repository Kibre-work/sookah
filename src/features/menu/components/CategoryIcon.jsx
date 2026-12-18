import {
  Cake,
  CakeSlice,
  Candy,
  Coffee,
  Cookie,
  Croissant,
  CupSoda,
  IceCreamCone,
  Leaf,
  Milk,
  Salad,
  Sandwich,
  Wheat,
} from "lucide-react";

function Svg({ children, size = 28 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

// Your original hand-drawn icons
const icons = {
  hot: (
    <Svg>
      <path d="M4 10h12v3.5a6 6 0 0 1-6 6h0a6 6 0 0 1-6-6V10z" />
      <path d="M16 12h1.2a2.8 2.8 0 0 1 0 5.6H15.5" />
      <path d="M8 3.5c0 1.3 1.2 1.3 1.2 2.7M12 3.5c0 1.3 1.2 1.3 1.2 2.7" />
    </Svg>
  ),
  cold: (
    <Svg>
      <path d="M6.5 8h11l-1.3 11.2a1.5 1.5 0 0 1-1.5 1.3H9.3a1.5 1.5 0 0 1-1.5-1.3L6.5 8z" />
      <path d="M5.5 8h13" />
      <path d="M13.5 8 15 3h3" />
      <path d="M9 13h6" />
    </Svg>
  ),
  roasted: (
    <Svg>
      <ellipse cx="12" cy="12" rx="5.2" ry="8" transform="rotate(35 12 12)" />
      <path d="M15.5 6.8c-2.8 2.6 1.6 4.2-.6 6.2-2.2 2-.6 3.2-3.4 4.8" />
    </Svg>
  ),
  unroasted: (
    <Svg>
      <path d="M12 21v-8" />
      <path d="M12 13c0-4 3-6.5 7.5-6.5 0 4-2.5 6.5-7.5 6.5z" />
      <path d="M12 16c0-3-2.2-5-5.5-5 0 3 1.8 5 5.5 5z" />
    </Svg>
  ),
  gift: (
    <Svg>
      <rect x="3.5" y="9" width="17" height="4" rx="1" />
      <path d="M5 13v7h14v-7" />
      <path d="M12 9v11" />
      <path d="M12 9c-2.5 0-4-1-4-2.5S9 4 10.2 4C11.5 4 12 6 12 9zM12 9c2.5 0 4-1 4-2.5S15 4 13.8 4C12.5 4 12 6 12 9z" />
    </Svg>
  ),
};

// Extra icons from the Lucide set, same size and line thickness
const lucide = {
  cake: Cake,
  "cake-slice": CakeSlice,
  candy: Candy,
  coffee: Coffee,
  cookie: Cookie,
  croissant: Croissant,
  soda: CupSoda,
  "ice-cream": IceCreamCone,
  leaf: Leaf,
  milk: Milk,
  salad: Salad,
  sandwich: Sandwich,
  wheat: Wheat,
};

export default function CategoryIcon({ name }) {
  const Extra = lucide[name];
  if (Extra) return <Extra size={28} strokeWidth={1.7} aria-hidden="true" />;

  // If the admin picks an icon we don't have, show the cup instead of crashing.
  return icons[name] ?? icons.hot;
}