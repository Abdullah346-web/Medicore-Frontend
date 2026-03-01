const AppButton = ({ type = 'button', disabled = false, children }) => (
  <button
    type={type}
    disabled={disabled}
    className="inline-flex w-full items-center justify-center rounded-lg bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-slate-400"
  >
    {children}
  </button>
);

export default AppButton;
