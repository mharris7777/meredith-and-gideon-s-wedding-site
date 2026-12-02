import { motion } from "framer-motion";
import photo32 from "@/assets/engagement/0032-full.jpg";
import photo58 from "@/assets/engagement/0058-full.jpg";
import photo82 from "@/assets/engagement/0082-full.jpg";
import { usePhotoLightbox, type Photo } from "@/components/PhotoLightbox";
import "./PageHero.css";

const photos: Photo[] = [
  { src: photo32, alt: "Black-and-white portrait of Meredith and Gideon holding hands beneath the trees" },
  { src: photo58, alt: "Black-and-white portrait of Meredith looking back while embracing Gideon by a stone terrace" },
  { src: photo82, alt: "Black-and-white photo of Meredith and Gideon holding hands on a sunlit garden path" },
];

const PageHero = () => {
  const lightbox = usePhotoLightbox(photos);

  return (
    <section className="hotel-photo-section pt-24 md:pt-32 pb-16 md:pb-24 flex flex-col items-center px-6" aria-label="Meredith and Gideon's photos">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.8, ease: "easeOut" }}
        className="hotel-photo-row"
      >
        {photos.map((photo, index) => (
          <button
            key={photo.src}
            type="button"
            onClick={() => lightbox.open(index)}
            aria-label={`View larger photo: ${photo.alt}`}
            className="hotel-photo-card cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-foreground/60"
          >
            <img src={photo.src} alt={photo.alt} className="hotel-photo-image" decoding="async" />
          </button>
        ))}
      </motion.div>
      {lightbox.element}
    </section>
  );
};

export default PageHero;
