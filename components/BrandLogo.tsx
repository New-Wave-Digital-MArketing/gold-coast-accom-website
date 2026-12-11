import Image from "next/image";

// Lockup cropped from brand-source/gca-brand-board.png (the 32,33 252×96 region the header SVG used).
export default function BrandLogo({ priority = false }: { priority?: boolean }) {
  return (
    <span className="brand-logo">
      <Image
        src="/assets/gca-logo-lockup.webp"
        alt=""
        fill
        sizes="210px"
        quality={90}
        priority={priority}
      />
    </span>
  );
}
