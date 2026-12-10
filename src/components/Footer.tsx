export default function Footer() {
  return (
    <footer className="border-t border-border/70 px-5 py-7 text-center text-sm text-muted-foreground">
      <span className="font-semibold text-foreground">mysterymessage</span>
      <span className="mx-2 text-border">·</span>
      Anonymous, by design. © {new Date().getFullYear()}
    </footer>
  );
}
