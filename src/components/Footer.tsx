export default function Footer() {
  return (
    <footer className="border-t border-border/60 bg-background/60 px-5 py-8 backdrop-blur-md md:px-8">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-sm text-muted-foreground sm:flex-row">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-primary" />
          <span className="font-bold tracking-tight text-foreground">
            mystery<span className="text-primary">message</span>
          </span>
          <span className="text-border">·</span>
          <span>Anonymous, by design.</span>
        </div>
        <p className="font-mono text-xs text-muted-foreground">
          © {new Date().getFullYear()} Mystery Message
        </p>
      </div>
    </footer>
  );
}
