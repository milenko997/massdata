import Grid from "@mui/material/Grid";
import CategoryCard from "./CategoryCard";
import type { CategoryCardFragment } from "../../src/generated/graphql";

export default function CategoryGrid({ categories }: { categories: CategoryCardFragment[] }) {
  return (
    <Grid container spacing={2}>
      {categories.map((category) => (
        <Grid key={category.uid} size={{ xs: 6, sm: 4, md: 3 }}>
          <CategoryCard category={category} />
        </Grid>
      ))}
    </Grid>
  );
}
