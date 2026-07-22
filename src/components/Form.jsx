// AI-EDITABLE — form wrapper (handles submit) + FormRow for side-by-side fields.
export default function Form({ onSubmit, children, ...props }) {
  return (
    <form
      className="form"
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit?.(e)
      }}
      {...props}
    >
      {children}
    </form>
  )
}

export function FormRow({ children }) {
  return <div className="form-row">{children}</div>
}
