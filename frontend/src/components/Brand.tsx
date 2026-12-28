import Image from "next/image";

/** "LoanSense by Adwizr" lock-up used in the header and footer. */
export default function Brand() {
  return (
    <span className="flex items-center gap-2.5">
      <Image src="/adwizr-mark.png" alt="" width={40} height={40} priority />
      <span className="leading-none">
        <span className="block text-lg font-extrabold tracking-tight">LoanSense</span>
        <span className="mt-1 flex items-end gap-1 text-[11px] font-semibold text-muted">
          by
          <Image src="/adwizr-wordmark.png" alt="Adwizr" width={469} height={111} className="h-3 w-auto" priority />
        </span>
      </span>
    </span>
  );
}
