import { spriteSymbols } from "../data/graphics";

export default function Sprite() {
  return (
    <svg
      className="sprite"
      aria-hidden="true"
      focusable="false"
      xmlns="http://www.w3.org/2000/svg"
      dangerouslySetInnerHTML={{ __html: spriteSymbols.join("") }}
    />
  );
}
