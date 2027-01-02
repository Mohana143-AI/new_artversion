import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftSlot?: React.ReactNode;
}

export function Input({
  label,
  error,
  helperText,
  leftSlot,
  className = '',
  id,
  ...rest
}: InputProps) {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-[#A1A1AA]">
          {label}
        </label>
      )}
      <div className="relative">
        {leftSlot && (
          <div className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-[#71717A]">
            {leftSlot}
          </div>
        )}
        <input
          id={inputId}
          className={`w-full h-11 rounded-lg bg-[#12121A] border ${
            error ? 'border-[#EF4444]' : 'border-[#2A2A35]'
          } ${leftSlot ? 'pl-10' : 'px-3.5'} pr-3.5 text-sm text-white placeholder-[#71717A] transition-colors focus:border-[#FF4FA3] focus:outline-none ${className}`}
          {...rest}
        />
      </div>
      {error && <p className="text-xs text-[#EF4444]">{error}</p>}
      {!error && helperText && <p className="text-xs text-[#71717A]">{helperText}</p>}
    </div>
  );
}

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export function Textarea({
  label,
  error,
  helperText,
  className = '',
  id,
  ...rest
}: TextareaProps) {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-[#A1A1AA]">
          {label}
        </label>
      )}
      <textarea
        id={inputId}
        className={`w-full rounded-lg bg-[#12121A] border ${
          error ? 'border-[#EF4444]' : 'border-[#2A2A35]'
        } p-3.5 text-sm text-white placeholder-[#71717A] transition-colors focus:border-[#FF4FA3] focus:outline-none ${className}`}
        {...rest}
      />
      {error && <p className="text-xs text-[#EF4444]">{error}</p>}
      {!error && helperText && <p className="text-xs text-[#71717A]">{helperText}</p>}
    </div>
  );
}

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: SelectOption[];
  error?: string;
}

export function Select({ label, options, error, className = '', id, ...rest }: SelectProps) {
  const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={selectId} className="block text-sm font-medium text-[#A1A1AA]">
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={`w-full h-11 rounded-lg bg-[#12121A] border ${
          error ? 'border-[#EF4444]' : 'border-[#2A2A35]'
        } px-3.5 text-sm text-white transition-colors focus:border-[#FF4FA3] focus:outline-none ${className}`}
        {...rest}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} className="bg-[#12121A] text-white">
            {opt.label}
          </option>
        ))}
      </select>
      {error && <p className="text-xs text-[#EF4444]">{error}</p>}
    </div>
  );
}
