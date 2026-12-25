export default function RawSvg({ markup }) {
  return (
    <span
      className="svg-raw"
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  );
}
