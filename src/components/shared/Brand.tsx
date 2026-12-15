import Image from "next/image";
import Link from "next/link";

export function Brand() {
  return (
    <Link href="/" className="inline-flex items-center gap-3 rounded-lg">
      <Image src="/brand/logo.png" alt="" width={44} height={44} className="size-11" priority />
      <span className="text-lg font-semibold leading-tight">Our Narayanganj</span>
    </Link>
  );
}
