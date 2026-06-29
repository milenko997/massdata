import { useRouter } from "next/router";
import Stack from "@mui/material/Stack";
import MuiPagination from "@mui/material/Pagination";

export default function Pagination({
  currentPage,
  totalPages,
}: {
  currentPage: number;
  totalPages: number;
}) {
  const router = useRouter();

  if (totalPages <= 1) return null;

  return (
    <Stack sx={{ alignItems: "center", mt: 4 }}>
      <MuiPagination
        page={currentPage}
        count={totalPages}
        color="primary"
        onChange={(_, page) => {
          router.push(
            { pathname: router.pathname, query: { ...router.query, page } },
            undefined,
            { shallow: true }
          );
        }}
      />
    </Stack>
  );
}
