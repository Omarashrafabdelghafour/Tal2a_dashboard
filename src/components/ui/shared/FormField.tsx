type FormFieldProps = {
  label: React.ReactNode;
  htmlFor: string;
  hint?: string; // e.g. "(optional)"
  error?: string;
  className?: string;
  children: React.ReactNode;
};

export function FormField({ label, htmlFor, hint, error, className = "", children }: FormFieldProps) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={htmlFor} className="text-sm font-medium text-gray-900">
        {label} {hint && <span className="font-normal text-gray-400">{hint}</span>}
      </label>
      {children}
      {error && (
        <p id={`${htmlFor}-error`} role="alert" className="text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}