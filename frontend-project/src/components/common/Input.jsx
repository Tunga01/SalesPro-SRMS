import React from 'react';

export const Input = ({
  label,
  id,
  type = 'text',
  error,
  className = '',
  ...props
}) => {
  return (
    <div className={`flex flex-col gap-1.5 w-full ${className}`}>
      {label && (
        <label htmlFor={id} className="text-xs font-semibold text-slate-600 tracking-wide uppercase">
          {label}
        </label>
      )}
      <input
        id={id}
        type={type}
        className={`px-4 py-2.5 rounded-xl border bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all text-sm ${
          error ? 'border-danger-DEFAULT ring-2 ring-danger-DEFAULT/10' : 'border-slate-200'
        }`}
        {...props}
      />
      {error && (
        <span className="text-xs text-danger-DEFAULT font-medium mt-0.5 animate-fadeIn">
          {error}
        </span>
      )}
    </div>
  );
};

export default Input;
