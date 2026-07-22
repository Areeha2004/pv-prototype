// AI-EDITABLE — text/number input with optional label, hint and prefix (e.g. "$").
export default function Input({ label, hint, prefix, ...props }) {
  const control = prefix ? (
    <div className="input-group">
      <span className="input-prefix">{prefix}</span>
      <input className="input input-with-prefix" {...props} />
    </div>
  ) : (
    <input className="input" {...props} />
  )
  if (!label && !hint) return control
  return (
    <label className="field">
      {label && <span className="field-label">{label}</span>}
      {control}
      {hint && <span className="field-hint">{hint}</span>}
    </label>
  )
}
