import NextLink from "next/link";
import Card from "@mui/material/Card";
import CardActionArea from "@mui/material/CardActionArea";
import CardContent from "@mui/material/CardContent";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import type { CategoryCardFragment } from "../../src/generated/graphql";

export default function CategoryCard({ category }: { category: CategoryCardFragment }) {
  return (
    <Card elevation={0} sx={{ border: "1px solid", borderColor: "divider" }}>
      <CardActionArea component={NextLink} href={`/category/${category.url_key}`}>
        <Box
          sx={{
            width: "100%",
            aspectRatio: "4 / 3",
            bgcolor: "grey.200",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Typography variant="h6" color="text.secondary">
            {category.name}
          </Typography>
        </Box>
        <CardContent>
          <Typography variant="body2" color="text.secondary">
            {category.product_count ?? 0} products
          </Typography>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}
