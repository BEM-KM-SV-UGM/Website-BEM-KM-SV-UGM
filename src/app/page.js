import HomePage from "@/features/home/components/HomePage";

export const revalidate = 60;

// Homepage: entry point saja, UI ada di feature home.

export default function Page() {
  return (
  <HomePage />
);
}
