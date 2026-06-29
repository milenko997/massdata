import { useMemo } from "react";
import { ApolloClient, HttpLink, InMemoryCache } from "@apollo/client";
import type { NormalizedCacheObject } from "@apollo/client/cache";

export const APOLLO_STATE_PROP_NAME = "__APOLLO_STATE__";

let apolloClient: ApolloClient | undefined;

function createApolloClient() {
  return new ApolloClient({
    ssrMode: typeof window === "undefined",
    link: new HttpLink({
      // SSR (Node) hits the Magento API directly. The browser goes through
      // our own /api/graphql proxy instead, because the backend doesn't
      // send Access-Control-Allow-Origin and blocks direct CSR requests.
      uri:
        typeof window === "undefined"
          ? process.env.NEXT_PUBLIC_GRAPHQL_ENDPOINT
          : "/api/graphql",
    }),
    cache: new InMemoryCache({
      // Magento's schema identifies entities via "uid", not the "id"/"_id"
      // fields Apollo looks for by default. Without this, same-typename
      // siblings (e.g. every SimpleProduct in a list) collapse into one
      // cache entry and their fields overwrite each other.
      dataIdFromObject(responseObject) {
        if (typeof responseObject.uid === "string") {
          return `${responseObject.__typename}:${responseObject.uid}`;
        }
        return undefined;
      },
      // Fragments spread on ProductInterface (e.g. ProductCard) only match
      // concrete results, and get their fields dropped during cache writes,
      // if the cache knows which types implement the interface.
      possibleTypes: {
        ProductInterface: [
          "SimpleProduct",
          "ConfigurableProduct",
          "BundleProduct",
          "DownloadableProduct",
          "GroupedProduct",
          "VirtualProduct",
        ],
      },
    }),
  });
}

export function initializeApollo(initialState?: NormalizedCacheObject | null) {
  const client = apolloClient ?? createApolloClient();
  const cache = client.cache as InMemoryCache;

  if (initialState) {
    cache.restore({ ...cache.extract(), ...initialState });
  }

  if (typeof window === "undefined") return client;

  apolloClient ??= client;

  return apolloClient;
}

export function addApolloState<P extends object, Extra extends object = object>(
  client: ApolloClient,
  pageProps: { props: P } & Extra
) {
  const props = pageProps.props as unknown as Record<string, unknown>;
  props[APOLLO_STATE_PROP_NAME] = client.cache.extract();
  return pageProps;
}

export function useApollo(pageProps: Record<string, unknown>) {
  const state = pageProps?.[APOLLO_STATE_PROP_NAME] as
    | NormalizedCacheObject
    | undefined;
  return useMemo(() => initializeApollo(state), [state]);
}
