import type { GetStaticPaths, GetStaticProps, InferGetStaticPropsType } from "next";
import { useRouter } from "next/router";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import Stack from "@mui/material/Stack";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import { useQuery } from "@apollo/client/react";
import Breadcrumbs from "../../components/common/Breadcrumbs";
import ProductGrid from "../../components/product/ProductGrid";
import Pagination from "../../components/common/Pagination";
import SeoHead, { SITE_URL } from "../../components/common/SeoHead";
import { initializeApollo, addApolloState } from "../../lib/apolloClient";
import {
  CategoryProductsDocument,
  CategoryUrlKeysDocument,
  type ProductAttributeSortInput,
} from "../../src/generated/graphql";

const PAGE_SIZE = 12;

const SORT_OPTIONS: { value: string; label: string; sort: ProductAttributeSortInput }[] = [
  { value: "position", label: "Best Match", sort: { position: "ASC" } },
  { value: "price_asc", label: "Price: Low to High", sort: { price: "ASC" } },
  { value: "price_desc", label: "Price: High to Low", sort: { price: "DESC" } },
  { value: "name", label: "Name: A-Z", sort: { name: "ASC" } },
];

export const getStaticPaths: GetStaticPaths = async () => {
  const apolloClient = initializeApollo();
  const { data } = await apolloClient.query({ query: CategoryUrlKeysDocument });

  const urlKeys: string[] = [];
  for (const top of data?.categories?.items ?? []) {
    if (!top) continue;
    if (top.url_key) urlKeys.push(top.url_key);
    for (const child of top.children ?? []) {
      if (child?.url_key) urlKeys.push(child.url_key);
    }
  }

  return {
    paths: urlKeys.map((urlKey) => ({ params: { urlKey } })),
    fallback: "blocking",
  };
};

export const getStaticProps: GetStaticProps<{ urlKey: string }> = async (context) => {
  const urlKey = context.params?.urlKey as string;
  const apolloClient = initializeApollo();

  const { data } = await apolloClient.query({
    query: CategoryProductsDocument,
    variables: { urlKey, pageSize: PAGE_SIZE, currentPage: 1, sort: SORT_OPTIONS[0].sort },
  });

  const category = data?.categories?.items?.[0];
  if (!category) return { notFound: true, revalidate: 60 };

  return addApolloState(apolloClient, { props: { urlKey }, revalidate: 60 });
};

type CategoryPageProps = InferGetStaticPropsType<typeof getStaticProps>;

export default function CategoryPage({ urlKey }: CategoryPageProps) {
  const router = useRouter();
  const page = Number(router.query.page ?? 1) || 1;
  const sortKey = typeof router.query.sort === "string" ? router.query.sort : SORT_OPTIONS[0].value;
  const sortOption = SORT_OPTIONS.find((o) => o.value === sortKey) ?? SORT_OPTIONS[0];

  const { data, loading } = useQuery(CategoryProductsDocument, {
    variables: { urlKey, pageSize: PAGE_SIZE, currentPage: page, sort: sortOption.sort },
  });

  const category = data?.categories?.items?.[0];
  const products = (category?.products?.items ?? []).filter((item) => item != null);
  const totalPages = category?.products?.page_info?.total_pages ?? 1;

  const firstProductImage = products[0]?.small_image?.url ?? null;

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      {
        "@type": "ListItem",
        position: 2,
        name: category?.name ?? urlKey,
        item: `${SITE_URL}/category/${urlKey}`,
      },
    ],
  };

  function handleSortChange(value: string) {
    router.push(
      { pathname: router.pathname, query: { ...router.query, sort: value, page: 1 } },
      undefined,
      { shallow: true }
    );
  }

  return (
    <Container sx={{ py: { xs: 3, md: 5 } }}>
      <SeoHead
        title={category?.name ? `${category.name} | Storefront` : "Category"}
        description={`Shop ${category?.name ?? ""} — browse our full selection.`}
        image={firstProductImage}
        canonical={`/category/${urlKey}`}
        jsonLd={breadcrumbJsonLd}
      />

      <Breadcrumbs
        items={[{ label: "Home", href: "/" }, { label: category?.name ?? "Category" }]}
      />

      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        sx={{ justifyContent: "space-between", alignItems: { sm: "center" }, mb: 3 }}
      >
        <Typography variant="h1">{category?.name}</Typography>

        <FormControl size="small" sx={{ minWidth: 200 }}>
          <InputLabel id="sort-label">Sort by</InputLabel>
          <Select
            labelId="sort-label"
            label="Sort by"
            value={sortOption.value}
            onChange={(e) => handleSortChange(e.target.value)}
          >
            {SORT_OPTIONS.map((o) => (
              <MenuItem key={o.value} value={o.value}>
                {o.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Stack>

      <ProductGrid
        products={products}
        emptyMessage={loading ? "Loading products..." : "No products in this category."}
      />

      <Pagination currentPage={page} totalPages={totalPages} />
    </Container>
  );
}
