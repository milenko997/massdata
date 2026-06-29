import * as React from "react";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, A11y } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";
import "swiper/css";
import "swiper/css/pagination";
import ProductCard from "./ProductCard";
import type { ProductCardFragment } from "../../src/generated/graphql";

type Props = { products: ProductCardFragment[] };

export default function ProductCarousel({ products }: Props) {
  const swiperRef = React.useRef<SwiperType | null>(null);
  const [isBeginning, setIsBeginning] = React.useState(true);
  const [isEnd, setIsEnd] = React.useState(false);

  if (!products.length) return null;

  const syncEdge = (s: SwiperType) => {
    setIsBeginning(s.isBeginning);
    setIsEnd(s.isEnd);
  };

  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: { xs: 1, sm: 2 } }}>
      <IconButton
        onClick={() => swiperRef.current?.slidePrev()}
        disabled={isBeginning}
        aria-label="Previous products"
        sx={{
          flexShrink: 0,
          bgcolor: "background.paper",
          border: "1px solid",
          borderColor: "divider",
          boxShadow: 1,
          "&:hover": { bgcolor: "action.hover" },
        }}
      >
        <ChevronLeftIcon />
      </IconButton>

      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Swiper
          modules={[Pagination, A11y]}
          onSwiper={(s) => { swiperRef.current = s; syncEdge(s); }}
          onSlideChange={syncEdge}
          onReachBeginning={(s) => setIsBeginning(s.isBeginning)}
          onReachEnd={(s) => setIsEnd(s.isEnd)}
          onFromEdge={(s) => { setIsBeginning(s.isBeginning); setIsEnd(s.isEnd); }}
          pagination={{ clickable: true }}
          spaceBetween={16}
          breakpoints={{
            0:    { slidesPerView: 1.2 },
            600:  { slidesPerView: 2.2 },
            900:  { slidesPerView: 3.2 },
            1200: { slidesPerView: 4 },
          }}
          style={{ paddingBottom: 40 }}
        >
          {products.map((product) => (
            <SwiperSlide key={product.uid}>
              <ProductCard product={product} />
            </SwiperSlide>
          ))}
        </Swiper>
      </Box>

      <IconButton
        onClick={() => swiperRef.current?.slideNext()}
        disabled={isEnd}
        aria-label="Next products"
        sx={{
          flexShrink: 0,
          bgcolor: "background.paper",
          border: "1px solid",
          borderColor: "divider",
          boxShadow: 1,
          "&:hover": { bgcolor: "action.hover" },
        }}
      >
        <ChevronRightIcon />
      </IconButton>
    </Box>
  );
}
