import * as React from "react";
import NextLink from "next/link";
import { useRouter } from "next/router";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import Drawer from "@mui/material/Drawer";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemText from "@mui/material/ListItemText";
import Stack from "@mui/material/Stack";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import InputBase from "@mui/material/InputBase";
import Divider from "@mui/material/Divider";
import MenuIcon from "@mui/icons-material/Menu";
import SearchIcon from "@mui/icons-material/Search";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import PersonOutlineIcon from "@mui/icons-material/AccountCircleOutlined";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import CloseIcon from "@mui/icons-material/Close";
import Badge from "@mui/material/Badge";
import { useQuery, useReactiveVar } from "@apollo/client/react";
import { MainMenuDocument, type MainMenuQuery } from "../../src/generated/graphql";
import CartDrawer from "../cart/CartDrawer";
import { cartItemsVar } from "../../lib/cartVar";

type Category = NonNullable<NonNullable<MainMenuQuery["categories"]>["items"]>[number];

function hasChildren(category: Category) {
  return Boolean(category?.children?.some((child) => child != null));
}

export default function Header() {
  const router = useRouter();
  const { data } = useQuery(MainMenuDocument);
  const categories = (data?.categories?.items ?? []).filter(
    (item): item is NonNullable<Category> => item != null
  );

  const cartItems = useReactiveVar(cartItemsVar);
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [activeCategory, setActiveCategory] = React.useState<NonNullable<Category> | null>(null);
  const [cartOpen, setCartOpen] = React.useState(false);

  function handleCategoryClick(category: NonNullable<Category>) {
    if (hasChildren(category)) {
      setActiveCategory(category);
      setMobileMenuOpen(false);
    } else {
      setMobileMenuOpen(false);
      setActiveCategory(null);
      router.push(`/category/${category.url_key}`);
    }
  }

  return (
    <AppBar position="sticky" color="default" elevation={0} sx={{ borderBottom: "1px solid", borderColor: "divider" }}>
      <Toolbar sx={{ gap: 2 }}>
        <IconButton
          edge="start"
          aria-label="open navigation menu"
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-nav-drawer"
          onClick={() => setMobileMenuOpen(true)}
          sx={{ display: { xs: "inline-flex", md: "none" } }}
        >
          <MenuIcon />
        </IconButton>

        <Typography
          component={NextLink}
          href="/"
          variant="h6"
          sx={{ color: "inherit", textDecoration: "none", fontWeight: 700, whiteSpace: "nowrap" }}
        >
          {data?.storeConfig?.store_name ?? "Storefront"}
        </Typography>

        <Box
          sx={{
            display: { xs: "none", sm: "flex" },
            alignItems: "center",
            flexGrow: 1,
            maxWidth: 480,
            mx: { sm: 1, md: 3 },
            px: 1.5,
            py: 0.5,
            borderRadius: 1,
            bgcolor: "action.hover",
          }}
        >
          <SearchIcon fontSize="small" sx={{ color: "text.secondary", mr: 1 }} />
          <InputBase placeholder="Search products…" fullWidth inputProps={{ "aria-label": "search products" }} />
        </Box>

        <Stack direction="row" sx={{ ml: "auto" }}>
          <IconButton aria-label="search products" sx={{ display: { xs: "inline-flex", sm: "none" } }}>
            <SearchIcon />
          </IconButton>
          <IconButton aria-label="account">
            <PersonOutlineIcon />
          </IconButton>
          <IconButton aria-label="cart" onClick={() => setCartOpen(true)}>
            <Badge badgeContent={cartCount} color="primary" max={99}>
              <ShoppingBagOutlinedIcon />
            </Badge>
          </IconButton>
        </Stack>
      </Toolbar>

      <Toolbar
        component="nav"
        aria-label="Main navigation"
        variant="dense"
        sx={{
          display: { xs: "none", md: "flex" },
          gap: 1,
          minHeight: 44,
          borderTop: "1px solid",
          borderColor: "divider",
        }}
      >
        {categories.map((category) => {
          const isCurrent = router.asPath.startsWith(`/category/${category.url_key}`);
          return (
            <Button
              key={category.uid}
              onClick={() => handleCategoryClick(category)}
              aria-current={isCurrent ? "page" : undefined}
              sx={{
                color: "inherit",
                fontWeight: isCurrent ? 700 : 500,
                borderBottom: isCurrent ? "2px solid" : "2px solid transparent",
                borderRadius: 0,
              }}
            >
              {category.name}
            </Button>
          );
        })}
      </Toolbar>

      <Drawer
        id="mobile-nav-drawer"
        anchor="left"
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      >
        <Box component="nav" aria-label="Mobile navigation" sx={{ width: 280 }}>
          <Box sx={{ p: 2 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
              Menu
            </Typography>
          </Box>
          <Divider />
          <List>
            {categories.map((category) => (
              <ListItemButton key={category.uid} onClick={() => handleCategoryClick(category)}>
                <ListItemText primary={category.name} />
                {hasChildren(category) && <ChevronRightIcon fontSize="small" color="action" />}
              </ListItemButton>
            ))}
          </List>
        </Box>
      </Drawer>

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />

      <Drawer anchor="right" open={Boolean(activeCategory)} onClose={() => setActiveCategory(null)}>
        <Box sx={{ width: 300 }} role="presentation">
          <Box sx={{ p: 2, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
              {activeCategory?.name}
            </Typography>
            <IconButton aria-label="close" onClick={() => setActiveCategory(null)}>
              <CloseIcon />
            </IconButton>
          </Box>
          <Divider />
          <List>
            <ListItemButton
              component={NextLink}
              href={`/category/${activeCategory?.url_key}`}
              onClick={() => setActiveCategory(null)}
            >
              <ListItemText
                primary={`Shop all ${activeCategory?.name ?? ""}`}
                slotProps={{ primary: { sx: { fontWeight: 600 } } }}
              />
            </ListItemButton>
            <Divider />
            {activeCategory?.children
              ?.filter((child): child is NonNullable<typeof child> => child != null)
              .map((child) => (
                <ListItemButton
                  key={child.uid}
                  component={NextLink}
                  href={`/category/${child.url_key}`}
                  onClick={() => setActiveCategory(null)}
                >
                  <ListItemText primary={child.name} />
                </ListItemButton>
              ))}
          </List>
        </Box>
      </Drawer>
    </AppBar>
  );
}
