import Icon from "./Icon";
import { whatsappUrl } from "../lib/contact";

export default function WaFloat() {
  return (
    <a
      className="wa-float"
      href={whatsappUrl()}
      target="_blank"
      rel="noopener"
      aria-label="Escríbenos por WhatsApp"
    >
      <Icon name="wa" />
    </a>
  );
}
