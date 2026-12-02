import type { Photo } from "./PhotoLightbox";
import photo0001_1920 from "@/assets/engagement/0001-1920.jpg";
import photo0001_full from "@/assets/engagement/0001-full.jpg";
import photo0020_1920 from "@/assets/engagement/0020-1920.jpg";
import photo0020_full from "@/assets/engagement/0020-full.jpg";
import photo0031_1920 from "@/assets/engagement/0031-1920.jpg";
import photo0031_full from "@/assets/engagement/0031-full.jpg";
import photo0115_1920 from "@/assets/engagement/0115-1920.jpg";
import photo0115_full from "@/assets/engagement/0115-full.jpg";

const photo = (large: string, fullSrc: string, fullWidth: number, alt: string): Photo => ({
  src: large, srcSet: `${large} 1920w, ${fullSrc} ${fullWidth}w`, fullSrc, alt,
});

export const galleryPhotos: Photo[] = [
  photo(photo0001_1920, photo0001_full, 3875, "Meredith and Gideon beneath autumn leaves"),
  photo(photo0020_1920, photo0020_full, 3296, "Meredith and Gideon embracing on a garden bench"),
  photo(photo0031_1920, photo0031_full, 3479, "Meredith and Gideon walking beneath sunlit trees"),
  photo(photo0115_1920, photo0115_full, 3849, "Meredith and Gideon standing together among garden flowers"),
];
