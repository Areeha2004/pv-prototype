// AI-EDITABLE — Button. Variants: primary | secondary | danger | ghost. Sizes: sm | md (default).
export default function Button({ variant = 'primary', size = 'md', children, ...props }) {
  return (
    <button className={`btn btn-${variant}${size === 'sm' ? ' btn-sm' : ''}`} {...props}>
      {children}
    </button>
  )
}
