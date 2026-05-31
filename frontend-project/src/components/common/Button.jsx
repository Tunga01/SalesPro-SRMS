import React from 'react';

export const Button = ({
  children,
  type = 'button',
  variant = 'primary',
  isLoading = false,
  disabled = false,
  className = '',
  ...props
}) => {
  const baseStyles = 'px-5 py-2.5 rounded-xl font-medium text-sm transition-all focus:outline-none focus:ring-2 active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer';
  
  const variants = {
    primary: 'bg-primary-500 hover:bg-primary-600 text-white shadow-lg shadow-primary-500/20 focus:ring-primary-500/30',
    secondary: 'bg-slate-100 hover:bg-slate-200 text-slate-700 focus:ring-slate-200/50',
    danger: 'bg-danger-DEFAULT hover:bg-danger-dark text-white shadow-lg shadow-danger-DEFAULT/20 focus:ring-danger-DEFAULT/30',
    outline: 'border border-slate-200 hover:bg-slate-50 text-slate-700 focus:ring-slate-100/50'
  };

  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={`${baseStyles} ${variants[variant]} ${disabled || isLoading ? 'opacity-60 cursor-not-allowed active:scale-100 shadow-none' : ''} ${className}`}
      {...props}
    >
      {isLoading && (
        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      )}
      {children}
    </button>
  );
};

export default Button;
