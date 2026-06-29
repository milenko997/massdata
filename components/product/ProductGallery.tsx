import * as React from "react";
import Image from "next/image";
import Box from "@mui/material/Box";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Thumbs, A11y } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";
import "swiper/css";
import "swiper/css/navigation";

export interface GalleryImage {
  url: string;
  label?: string | null;
}

export default function ProductGallery({
  images,
  alt,
}: {
  images: GalleryImage[];
  alt: string;
}) {
  const [mounted, setMounted] = React.useState(false);
  const [thumbsSwiper, setThumbsSwiper] = React.useState<SwiperType | null>(null);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!images.length) return null;

  const firstImage = images[0];

  if (!mounted) {
    return (
      <Box sx={{ position: "relative", width: "100%", aspectRatio: "1 / 1", bgcolor: "grey.100", borderRadius: 1 }}>
        <Image
          src={firstImage.url}
          alt={firstImage.label ?? alt}
          fill
          priority
          loading="eager"
          fetchPriority="high"
          sizes="(max-width: 600px) 100vw, 50vw"
          style={{ objectFit: "contain" }}
        />
      </Box>
    );
  }

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
      <Box
        sx={{
          "& .swiper-button-prev, & .swiper-button-next": {
            color: "text.primary",
            "&::after": { fontSize: 18 },
          },
          "& .swiper": { borderRadius: 1, bgcolor: "grey.100" },
        }}
      >
        <Swiper
          modules={[Navigation, Thumbs, A11y]}
          navigation
          thumbs={{
            swiper: thumbsSwiper && !thumbsSwiper.destroyed ? thumbsSwiper : null,
          }}
          spaceBetween={0}
        >
          {images.map((img, i) => (
            <SwiperSlide key={img.url}>
              <Box sx={{ position: "relative", width: "100%", aspectRatio: "1 / 1" }}>
                <Image
                  src={img.url}
                  alt={img.label ?? `${alt} ${i + 1}`}
                  fill
                  priority={i === 0}
                  sizes="(max-width: 600px) 100vw, 50vw"
                  style={{ objectFit: "contain" }}
                />
              </Box>
            </SwiperSlide>
          ))}
        </Swiper>
      </Box>

      {images.length > 1 && (
        <Box
          sx={{
            "& .swiper-slide": { opacity: 0.5, cursor: "pointer" },
            "& .swiper-slide-thumb-active": { opacity: 1 },
          }}
        >
          <Swiper
            modules={[Thumbs]}
            onSwiper={setThumbsSwiper}
            watchSlidesProgress
            slidesPerView="auto"
            spaceBetween={8}
          >
            {images.map((img, i) => (
              <SwiperSlide key={img.url} style={{ width: 72, height: 72 }}>
                <Box
                  sx={{
                    position: "relative",
                    width: 72,
                    height: 72,
                    border: "1px solid",
                    borderColor: "divider",
                    borderRadius: 0.5,
                    overflow: "hidden",
                    bgcolor: "grey.100",
                  }}
                >
                  <Image
                    src={img.url}
                    alt={img.label ?? `${alt} ${i + 1}`}
                    fill
                    sizes="72px"
                    style={{ objectFit: "cover" }}
                  />
                </Box>
              </SwiperSlide>
            ))}
          </Swiper>
        </Box>
      )}
    </Box>
  );
}
