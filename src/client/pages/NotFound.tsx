import { Head } from "@inertiajs/react";
import Layout from "../components/Layout";
import { NotFoundGlitch } from "@/components/motion/not-found/glitch";

export default function NotFound() {
  return (
    <Layout>
      <Head title="Not found" />
      <NotFoundGlitch
        code="404"
        title="Page not found"
        description="The page you are looking for does not exist."
        homeHref="/dashboard"
        homeLabel="Go to dashboard"
        browseHref="/"
        browseLabel="Home"
      />
    </Layout>
  );
}
