import { logoSvg } from "../data/graphics";
import RawSvg from "./RawSvg";

export default function Logo({ className = "logo" }) {
  const markup = logoSvg.replace('class="logo"', `class="${className}"`);
  return <RawSvg markup={markup} />;
}
