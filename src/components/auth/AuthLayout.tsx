import type { ReactNode } from "react";
import Link from "next/link";
import { BoltIcon, ShieldIcon, TruckIcon, WhatsAppIcon } from "@/components/icons";

const FEATURES = [
  { icon: TruckIcon, text: "Envío a toda la República" },
  { icon: ShieldIcon, text: "Pago seguro con tarjeta u OXXO" },
  { icon: WhatsAppIcon, text: "Soporte directo por WhatsApp" },
];

// Shared by /cuenta/iniciar-sesion and /cuenta/registro — a bare centered
// form read as generic boilerplate, so both get the same branded split
// treatment as the home page's Hero instead. The brand panel is hidden
// below `lg` rather than squeezed in, same simplification the Hero itself
// doesn't need to make since it's never this tight on width.
export function AuthLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <main className="flex-1 px-5 py-10 sm:px-8 sm:py-14">
      <div className="mx-auto grid max-w-4xl grid-cols-1 overflow-hidden rounded-[20px] border border-line shadow-xl lg:grid-cols-2">
        <div className="brand-gradient hidden flex-col justify-between p-9 text-white lg:flex">
          <div>
            <Link href="/" className="flex items-center gap-2.5">
              <BoltIcon className="h-7 w-6 shrink-0" />
              <span className="font-display text-2xl font-extrabold italic">
                <span className="text-gold">Movi</span>
                <span className="text-white">Max</span>
              </span>
            </Link>
            <h2 className="mt-10 font-display text-2xl font-bold leading-snug">{title}</h2>
            <p className="mt-2 text-sm text-[#D2C4EC]">{subtitle}</p>
          </div>
          <ul className="flex flex-col gap-3.5">
            {FEATURES.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2.5 text-sm text-[#EFE7FA]">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/10">
                  <Icon className="h-3.5 w-3.5" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-paper-raised p-7 sm:p-10">{children}</div>
      </div>
    </main>
  );
}
