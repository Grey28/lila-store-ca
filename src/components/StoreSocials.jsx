import { STORE_SOCIALS } from "../data/store";
import { whatsappUrl } from "../lib/contact";

/* Redes de la tienda: los enlaces salen de src/data/store.js. */
export default function StoreSocials() {
  return (
    <div className="social">
      {STORE_SOCIALS.map((social) => {
        const external = social.whatsapp || /^https?:\/\//.test(social.href || "");
        return (
          <a
            key={social.id}
            href={social.whatsapp ? whatsappUrl() : social.href}
            aria-label={social.ariaLabel}
            {...(external ? { target: "_blank", rel: "noopener" } : {})}
          >
            {social.label}
          </a>
        );
      })}
    </div>
  );
}
