// AI-EDITABLE — select dropdown with optional label. `options`: [{ value, label }].
export default function Select({ label, options = [], ...props }) {
  const control = (
    <select className="input select" {...props}>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  )
  if (!label) return control
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      {control}
    </label>
  )
}
