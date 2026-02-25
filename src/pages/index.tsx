import { useEffect } from "react";
import { useRouter } from "next/router";

/** Redirect root to /students */
export default function Home() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/students");
  }, [router]);

  return null;
}
