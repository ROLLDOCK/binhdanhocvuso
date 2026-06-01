import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-2xl font-semibold transition-all active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none',
  {
    variants: {
      variant: {
        primary: 'bg-honey-500 text-white shadow-md hover:bg-honey-600',
        brand: 'bg-brand-500 text-white shadow-md hover:bg-brand-600',
        outline: 'border-2 border-honey-400 text-honey-700 bg-white hover:bg-honey-50 dark:bg-slate-800 dark:text-honey-200',
        ghost: 'text-slate-700 hover:bg-honey-100 dark:text-slate-200 dark:hover:bg-slate-800',
        success: 'bg-green-600 text-white shadow-md hover:bg-green-700',
        danger: 'bg-red-600 text-white shadow-md hover:bg-red-700',
      },
      size: {
        md: 'h-12 px-5 text-lg',
        lg: 'h-16 px-7 text-xl',
        xl: 'h-20 px-8 text-2xl',
        icon: 'h-12 w-12',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return <Comp ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
  },
);
Button.displayName = 'Button';
