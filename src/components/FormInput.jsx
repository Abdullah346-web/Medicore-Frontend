const FormInput = ({ label, id, type = 'text', value, onChange, placeholder, required = false }) => (
  <label htmlFor={id} className="space-y-1">
    <span className="text-sm font-medium text-slate-700">{label}</span>
    <input
      id={id}
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      required={required}
      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
    />
  </label>
);

export default FormInput;
