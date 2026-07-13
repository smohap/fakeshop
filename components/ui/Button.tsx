type Variant = 'primary' | 'secondary' | 'ghost'

const styles: Record<Variant, string> = {
  primary:
    'bg-ink text-paper hover:bg-intent-dark border border-transparent',
  secondary:
    'glass text-ink hover:brightness-105 border-0',
  ghost: 'bg-transparent text-ink-soft hover:text-ink border border-transparent',
}

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant
}

export function Button({ variant = 'primary', className = '', ...rest }: ButtonProps) {
  return (
    <button
      className={`rounded-xl px-4 py-2.5 text-sm font-bold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-intent ${styles[variant]} ${className}`}
      {...rest}
    />
  )
}
