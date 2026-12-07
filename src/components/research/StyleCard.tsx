import { Link, type To } from "react-router";
import type { StyleImage } from "./styleImagery";
import "../../styles/style-card.css";

type StyleCardProps = {
  href: To;
  name: string;
  label: string;
  image: StyleImage;
  loading?: "lazy" | "eager";
  /** The kind of entry when it is not a base style, shown over the image. */
  kind?: string;
};

/**
 * A style as one link: a large image, its name, and a short editorial label.
 * The image is decorative (the name is in the link), and its intrinsic size
 * reserves the box before it loads.
 */
export function StyleCard({ href, name, label, image, loading = "lazy", kind }: StyleCardProps) {
  return (
    <Link className="style-card" to={href}>
      <span className="style-card-media">
        <img
          alt=""
          decoding="async"
          height={image.height}
          loading={loading}
          src={image.src}
          width={image.width}
        />
        {kind ? <span className="style-card-kind">{kind}</span> : null}
      </span>
      <span className="style-card-name">{name}</span>
      <span className="style-card-label">{label}</span>
    </Link>
  );
}
