import { config as loadEnv } from "dotenv";
import type { CodegenConfig } from "@graphql-codegen/cli";

loadEnv({ path: ".env.local" });

const config: CodegenConfig = {
  overwrite: true,
  schema: process.env.NEXT_PUBLIC_GRAPHQL_ENDPOINT,
  documents: ["graphql/**/*.graphql"],
  generates: {
    "src/generated/graphql.ts": {
      plugins: ["typescript-operations", "typed-document-node"],
      config: {
        defaultScalarType: "unknown",
        nonOptionalTypename: true,
      },
    },
  },
};

export default config;
