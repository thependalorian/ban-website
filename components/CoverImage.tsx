import Image from "next/image";

type Props = {
  src: string;
  priority?: boolean;
};

/** Full-bleed decorative cover. Parent must be `relative overflow-hidden`. */
export function CoverImage({ src, priority = false }: Props) {
  return (
    <Image
      src={src}
      alt=""
      fill
      priority={priority}
      sizes="100vw"
      className="object-cover"
    />
  );
}
