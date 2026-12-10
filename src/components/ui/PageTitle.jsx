export default function PageTitle({ titulo, children }) {
  return (
    <header className="mb-8">
      <h1 className="text-3xl font-bold sm:text-4xl">{titulo}</h1>
      {children && <p className="mt-2 max-w-prose text-lg text-suave">{children}</p>}
    </header>
  );
}
