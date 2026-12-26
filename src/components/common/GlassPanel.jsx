import cn from '../../utils/cn'

/** Translucent glass surface with a gradient hairline border. */
export default function GlassPanel({ as: Comp = 'div', className, children, ...rest }) {
  return (
    <Comp className={cn('relative glass glass-edge rounded-[20px]', className)} {...rest}>
      {children}
    </Comp>
  )
}
