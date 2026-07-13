import { forwardRef } from 'react'

type GlassProps = React.HTMLAttributes<HTMLDivElement> & {
  strong?: boolean
  padded?: boolean
}

export const Glass = forwardRef<HTMLDivElement, GlassProps>(function Glass(
  { strong, padded, className = '', children, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      className={`${strong ? 'glass-strong' : 'glass'} rounded-2xl ${padded ? 'p-5' : ''} ${className}`}
      {...rest}
    >
      {children}
    </div>
  )
})
