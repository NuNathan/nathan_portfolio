// Renders a JSON-LD block. Callers build the schema.org object themselves.
// "<" is escaped so CMS text containing "</script>" can't end the tag early.
export default function StructuredData({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  );
}
