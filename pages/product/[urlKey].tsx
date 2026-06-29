import * as React from "react";
import type { GetStaticPaths, GetStaticProps, InferGetStaticPropsType } from "next";
import Container from "@mui/material/Container";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import Box from "@mui/material/Box";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import { useQuery } from "@apollo/client/react";
import ProductGallery from "../../components/product/ProductGallery";
import ProductPrice from "../../components/product/ProductPrice";
import QuantitySelector from "../../components/product/QuantitySelector";
import ConfigurableOptions from "../../components/product/ConfigurableOptions";
import ProductSpecs from "../../components/product/ProductSpecs";
import Breadcrumbs from "../../components/common/Breadcrumbs";
import SeoHead, { SITE_URL } from "../../components/common/SeoHead";
import { initializeApollo, addApolloState } from "../../lib/apolloClient";
import { ProductDetailDocument, ProductUrlKeysDocument } from "../../src/generated/graphql";
import { addToCart } from "../../lib/cartVar";

// Limit pre-rendered pages to keep build time reasonable; others served via fallback: "blocking"
const SSG_PRODUCT_LIMIT = 24;

export const getStaticPaths: GetStaticPaths = async () => {
  const apolloClient = initializeApollo();
  const { data } = await apolloClient.query({
    query: ProductUrlKeysDocument,
    variables: { pageSize: SSG_PRODUCT_LIMIT, currentPage: 1 },
  });

  const urlKeys = (data?.products?.items ?? [])
    .map((item) => item?.url_key)
    .filter((k): k is string => Boolean(k));

  return {
    paths: urlKeys.map((urlKey) => ({ params: { urlKey } })),
    fallback: "blocking",
  };
};

export const getStaticProps: GetStaticProps<{ urlKey: string }> = async (context) => {
  const urlKey = context.params?.urlKey as string;
  const apolloClient = initializeApollo();

  const { data } = await apolloClient.query({
    query: ProductDetailDocument,
    variables: { urlKey },
  });

  const product = data?.products?.items?.[0];
  if (!product) return { notFound: true, revalidate: 60 };

  return addApolloState(apolloClient, { props: { urlKey }, revalidate: 60 });
};

type ProductPageProps = InferGetStaticPropsType<typeof getStaticProps>;

export default function ProductPage({ urlKey }: ProductPageProps) {
  const { data } = useQuery(ProductDetailDocument, { variables: { urlKey } });
  const product = data?.products?.items?.[0];

  const [quantity, setQuantity] = React.useState(1);
  const [selectedOptions, setSelectedOptions] = React.useState<Record<string, string>>({});
  const [snackbarOpen, setSnackbarOpen] = React.useState(false);

  const isConfigurable = product?.__typename === "ConfigurableProduct";
  const configurableOptions = isConfigurable ? (product.configurable_options ?? []).filter(Boolean) : [];
  const variants = isConfigurable ? (product.variants ?? []).filter(Boolean) : [];

  const allOptionsSelected =
    !isConfigurable ||
    configurableOptions.every((opt) => opt?.attribute_code && selectedOptions[opt.attribute_code]);

  const selectedVariant = React.useMemo(() => {
    if (!isConfigurable || !allOptionsSelected) return null;
    return (
      variants.find((v) =>
        v?.attributes?.every((a) => a && selectedOptions[a.code ?? ""] === a.uid)
      ) ?? null
    );
  }, [isConfigurable, allOptionsSelected, variants, selectedOptions]);

  const displayPrice = selectedVariant?.product?.price_range ?? product?.price_range;
  const isInStock =
    selectedVariant
      ? selectedVariant.product?.stock_status === "IN_STOCK"
      : product?.stock_status === "IN_STOCK";

  if (!product) return null;

  const images = (product.media_gallery ?? [])
    .filter((item): item is NonNullable<typeof item> => Boolean(item?.url))
    .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
    .map((item) => ({ url: item.url as string, label: item.label }));

  const category = product.categories?.[0];
  const weight = "weight" in product ? product.weight : null;

  const priceValue =
    displayPrice?.minimum_price?.final_price?.value ??
    displayPrice?.minimum_price?.regular_price?.value ??
    0;
  const priceCurrency =
    displayPrice?.minimum_price?.final_price?.currency ??
    displayPrice?.minimum_price?.regular_price?.currency ??
    "USD";

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.sku,
    image: images.map((img) => img.url),
    description: product.short_description?.html?.replace(/<[^>]+>/g, "") ?? undefined,
    offers: {
      "@type": "Offer",
      price: priceValue.toFixed(2),
      priceCurrency,
      availability:
        product.stock_status === "IN_STOCK"
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      url: `${SITE_URL}/product/${urlKey}`,
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      ...(category
        ? [
            {
              "@type": "ListItem",
              position: 2,
              name: category.name,
              item: `${SITE_URL}/category/${category.url_key}`,
            },
            { "@type": "ListItem", position: 3, name: product.name },
          ]
        : [{ "@type": "ListItem", position: 2, name: product.name }]),
    ],
  };

  function handleOptionChange(code: string, uid: string) {
    setSelectedOptions((prev) => ({ ...prev, [code]: uid }));
  }

  function handleAddToCart() {
    if (!product || !isInStock || !allOptionsSelected) return;

    const optionLabels = isConfigurable
      ? configurableOptions
          .filter((opt) => opt?.attribute_code && selectedOptions[opt.attribute_code])
          .map((opt) => {
            const uid = selectedOptions[opt!.attribute_code!];
            const label = opt!.values?.find((v) => v?.uid === uid)?.label ?? uid;
            return `${opt!.label}: ${label}`;
          })
      : [];

    addToCart({
      sku: product.sku ?? "",
      variantSku: selectedVariant?.product?.sku ?? undefined,
      name: product.name ?? "",
      imageUrl: images[0]?.url ?? null,
      price: priceValue,
      currency: priceCurrency as string,
      quantity,
      optionLabels,
    });

    setSnackbarOpen(true);
    setQuantity(1);
  }

  return (
    <Container sx={{ py: { xs: 3, md: 5 } }}>
      <SeoHead
        title={`${product.name} | Storefront`}
        description={product.short_description?.html?.replace(/<[^>]+>/g, "")}
        image={images[0]?.url}
        canonical={`/product/${urlKey}`}
        type="product"
        jsonLd={[productJsonLd, breadcrumbJsonLd]}
      />

      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          ...(category
            ? [{ label: category.name ?? "", href: `/category/${category.url_key}` }]
            : []),
          { label: product.name ?? "" },
        ]}
      />

      <Grid container spacing={{ xs: 3, md: 6 }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <ProductGallery images={images} alt={product.name ?? ""} />
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Stack spacing={2.5}>
            <Box>
              <Typography variant="h1" sx={{ mb: 0.5 }}>
                {product.name}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                SKU: {selectedVariant?.product?.sku ?? product.sku}
              </Typography>
            </Box>

            {displayPrice && <ProductPrice priceRange={displayPrice} />}

            {isConfigurable && configurableOptions.length > 0 && (
              <ConfigurableOptions
                options={configurableOptions as NonNullable<typeof configurableOptions[number]>[]}
                variants={variants as NonNullable<typeof variants[number]>[]}
                selected={selectedOptions}
                onChange={handleOptionChange}
              />
            )}

            <Stack direction="row" spacing={2} sx={{ alignItems: "center", flexWrap: "wrap" }}>
              <QuantitySelector value={quantity} onChange={setQuantity} />
              <Button
                variant="contained"
                size="large"
                disabled={!isInStock || !allOptionsSelected}
                onClick={handleAddToCart}
                aria-label={
                  !isInStock
                    ? "Product out of stock"
                    : !allOptionsSelected
                    ? "Select all options before adding to cart"
                    : `Add ${product.name} to cart`
                }
                sx={{ flex: 1, minWidth: 160 }}
              >
                {!isInStock
                  ? "Out of Stock"
                  : !allOptionsSelected
                  ? "Select Options"
                  : "Add to Cart"}
              </Button>
            </Stack>

            {!allOptionsSelected && isConfigurable && (
              <Typography variant="caption" color="text.secondary" role="status">
                Please select all options before adding to cart.
              </Typography>
            )}

            <Divider />

            {product.short_description?.html && (
              <Box
                sx={{ color: "text.secondary", "& p": { m: 0 } }}
                dangerouslySetInnerHTML={{ __html: product.short_description.html }}
              />
            )}

            {product.description?.html && (
              <Box>
                <Typography variant="h6" component="h2" sx={{ fontWeight: 700, mb: 1 }}>
                  Description
                </Typography>
                <Box
                  sx={{ color: "text.secondary", "& p": { mt: 0 } }}
                  dangerouslySetInnerHTML={{ __html: product.description.html }}
                />
              </Box>
            )}

            <Divider />

            <ProductSpecs
              sku={product.sku}
              weight={weight}
              stockStatus={product.stock_status}
              categories={product.categories}
            />
          </Stack>
        </Grid>
      </Grid>

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={3000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          severity="success"
          onClose={() => setSnackbarOpen(false)}
          sx={{ width: "100%" }}
          role="status"
        >
          {product.name} added to cart!
        </Alert>
      </Snackbar>
    </Container>
  );
}
