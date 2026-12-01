export default function PageIntro({ title, children }) {
  return (
    <main className="page-intro">
      <h1>{title}</h1>
      {children}
    </main>
  );
}
