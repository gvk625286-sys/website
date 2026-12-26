import Link from 'next/link';
import { cn } from '@/lib/utils';

interface LogoProps {
  className?: string;
  light?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function Logo({ className, light = false, size = 'md' }: LogoProps) {
  const iconSize = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-11 w-11' : 'h-9 w-9';
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <Link href="/" className={cn('group inline-flex items-center gap-2.5', className)}>
      <span
        className={cn(
          'relative inline-flex items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-105',
          light ? 'bg-gold-400 text-navy-950' : 'bg-navy-900 text-gold-300 dark:bg-gold-400 dark:text-navy-950',
          iconSize
        )}
      >
        <svg viewBox="0 0 36 36" fill="none" className="h-[68%] w-[68%]" aria-hidden="true">
          <path
            d="M18 2.5L31.5 10.25V25.75L18 33.5L4.5 25.75V10.25L18 2.5Z"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path
            d="M12.5 12V24M23.5 12V24M12.5 18H23.5"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            'font-serif font-bold tracking-[0.16em]',
            light ? 'text-white' : 'text-navy-900 dark:text-white',
            textSize
          )}
        >
          HIVE
        </span>
        <span
          className={cn(
            'text-[9px] font-medium uppercase tracking-[0.22em]',
            light ? 'text-gold-300' : 'text-gold-600 dark:text-gold-300'
          )}
        >
          Real Estate
        </span>
      </span>
    </Link>
  );
}
