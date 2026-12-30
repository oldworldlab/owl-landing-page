import Image from "next/image";
import Link from "next/link";
import owl from "../../../public/owl_light.png";

export function Logo({ lang }: { lang: string }) {
  return (
    <Link href={`/${lang}`} className="brand">
      <Image src={owl} sizes="100px" alt="" priority />
      Old World Labs
    </Link>
  );
}
