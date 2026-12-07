import { Link } from 'react-router-dom';

export default function Logo({ to = '/', dark = false, size = 'md' }) {
  const iconSize = size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';
  const textSize = size === 'sm' ? 'text-lg' : 'text-xl';

  return (
    <Link to={to} className="inline-flex items-center gap-2.5 group">
      <div
        className={`${iconSize} flex items-center justify-center rounded-xl ${
          dark ? 'bg-indigo-500 text-white' : 'bg-slate-900 text-white'
        } shadow-xs transition-transform duration-150 group-hover:scale-105`}
      >
        <svg
          className="h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
          <line x1="3" y1="6" x2="21" y2="6" />
          <path d="M16 10a4 4 0 0 1-8 0" />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`${textSize} font-display font-extrabold tracking-tight ${
            dark ? 'text-white' : 'text-slate-900'
          }`}
        >
          NOVA<span className="text-indigo-500">CART</span>
        </span>
        <span
          className={`text-[10px] font-medium tracking-widest uppercase ${
            dark ? 'text-slate-400' : 'text-slate-400'
          }`}
        >
          Curated Commerce
        </span>
      </div>
    </Link>
  );
}
