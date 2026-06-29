import type { GetStaticProps, InferGetStaticPropsType } from "next";
import dynamic from "next/dynamic";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import CategoryGrid from "../components/category/CategoryGrid";
const ProductCarousel = dynamic(() => import("../components/product/ProductCarousel"), { ssr: false });
import HeroBanner from "../components/home/HeroBanner";
import SeoHead, { SITE_URL } from "../components/common/SeoHead";
import { initializeApollo, addApolloState } from "../lib/apolloClient";
import { HomePageDocument } from "../src/generated/graphql";

function extractHeroImageUrl(content: string): string | null {
  const match = content.match(/desktop_image\\?&quot;:\\?&quot;(https?:[^&\\]+)/);
  return match?.[1] ?? null;
}

export const getStaticProps: GetStaticProps = async () => {
  const apolloClient = initializeApollo();
  const { data } = await apolloClient.query({ query: HomePageDocument });
  const cmsContent = data?.cmsPage?.content ?? "";

  return addApolloState(apolloClient, {
    props: {
      storeName: data?.storeConfig?.store_name ?? "Storefront",
      heroImageUrl: extractHeroImageUrl(cmsContent),
      categories: (data?.categories?.items ?? []).filter((item) => item != null),
      featuredProducts: (data?.featuredProducts?.items ?? []).filter((item) => item != null),
    },
    revalidate: 60,
  });
};

type HomeProps = InferGetStaticPropsType<typeof getStaticProps>;

export default function Home({ storeName, heroImageUrl, categories, featuredProducts }: HomeProps) {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: storeName,
      url: SITE_URL || undefined,
      potentialAction: SITE_URL
        ? {
            "@type": "SearchAction",
            target: `${SITE_URL}/search?q={search_term_string}`,
            "query-input": "required name=search_term_string",
          }
        : undefined,
    },
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: storeName,
      url: SITE_URL || undefined,
      ...(heroImageUrl ? { logo: heroImageUrl } : {}),
    },
  ];

  return (
    <>
      <SeoHead
        title={storeName}
        description="Shop the latest collections, hand-picked for you."
        image={heroImageUrl}
        canonical="/"
        jsonLd={jsonLd}
      />

      <HeroBanner storeName={storeName} imageUrl={heroImageUrl} />

      <Container sx={{ py: { xs: 4, md: 6 } }}>
        <Typography variant="h2" sx={{ mb: 2 }}>
          Shop by Category
        </Typography>
        <CategoryGrid categories={categories} />
      </Container>

      <Container sx={{ py: { xs: 4, md: 6 } }}>
        <Typography variant="h2" sx={{ mb: 2 }}>
          Featured Products
        </Typography>
        <ProductCarousel products={featuredProducts} />
      </Container>
    </>
  );
}
