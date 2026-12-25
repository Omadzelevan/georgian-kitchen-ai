import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'link';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon' | 'iconSm';

const base =
  'inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-sm font-sans font-medium tracking-[0.01em] transition-colors duration-200 ease-editorial disabled:cursor-not-allowed disabled:opacity-55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-burgundy focus-visible:ring-offset-2 focus-visible:ring-offset-ivory';

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-burgundy text-ivory-50 hover:bg-burgundy-dark active:bg-burgundy-deep',
  secondary: 'bg-ink text-ivory-50 hover:bg-ink-soft active:bg-ink',
  outline: 'border border-ink/25 bg-transparent text-ink hover:border-ink hover:bg-ink hover:text-ivory-50',
  ghost: 'bg-transparent text-ink hover:bg-ink/[0.06]',
  danger: 'border border-burgundy/40 bg-transparent text-burgundy hover:bg-burgundy hover:text-ivory-50',
  link: 'bg-transparent text-burgundy underline-offset-4 hover:underline',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-[13px]',
  md: 'h-10 px-4 text-sm',
  lg: 'h-12 px-6 text-[15px]',
  icon: 'h-10 w-10',
  iconSm: 'h-8 w-8',
};

export function buttonClass(options: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
} = {}): string {
  const { variant = 'primary', size = 'md', fullWidth, className } = options;
  return cn(base, variants[variant], sizes[size], fullWidth && 'w-full', className);
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', loading = false, fullWidth = false, className, children, disabled, type = 'button', ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={buttonClass({ variant, size, fullWidth, className })}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
      {children}
    </button>
  );
});

export interface ButtonLinkProps extends LinkProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

export function ButtonLink({ variant = 'primary', size = 'md', fullWidth = false, className, ...props }: ButtonLinkProps) {
  return <Link className={buttonClass({ variant, size, fullWidth, className })} {...props} />;
}
