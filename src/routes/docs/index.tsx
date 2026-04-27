import { createFileRoute, redirect } from "@tanstack/react-router";
import { BOOKS } from "#/lib/docs";

export const Route = createFileRoute("/docs/")({
  loader: () => {
    const book = BOOKS[0];
    const slug = book.sections[0].pages[0].slug;
    throw redirect({ to: "/docs/$book/$slug", params: { book: book.id, slug } });
  },
  component: () => null,
});
