// Keep the main landmark inside the route boundary so a delayed error
// component cannot interrupt hydration between <main> and its children.
export default function PageTemplate({
  children,
}: {
  children: React.ReactNode;
}) {
  return <main id="main-content">{children}</main>;
}
