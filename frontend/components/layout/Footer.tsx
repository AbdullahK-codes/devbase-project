export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-zinc-200/80 bg-transparent">
      <div className="max-w-7xl mx-auto py-3 px-4 sm:px-6 lg:px-8 flex items-center justify-center gap-4 text-[11px] text-zinc-400">
        <span>&copy; {currentYear} DevBase</span>
        <span aria-hidden="true">·</span>
        <a href="#" className="hover:text-zinc-700 transition-colors">
          Support
        </a>
        <span aria-hidden="true">·</span>
        <a href="#" className="hover:text-zinc-700 transition-colors">
          API Docs
        </a>
      </div>
    </footer>
  );
}
