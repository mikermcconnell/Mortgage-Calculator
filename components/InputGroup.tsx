import React, { useState, useEffect } from 'react';

interface InputGroupProps {
  label: string;
  value: number | string;
  onChange: (val: any) => void;
  type?: 'number' | 'date' | 'text';
  prefix?: string;
  suffix?: string;
  step?: string;
}

export const InputGroup: React.FC<InputGroupProps> = ({ 
  label, value, onChange, type = 'number', prefix, suffix, step
}) => {
  // Local state to handle the display string (e.g., "1,000.50")
  // Initialize with formatted value if it's a number
  const [displayValue, setDisplayValue] = useState(() => {
    if (type === 'number' && typeof value === 'number') {
      return value.toLocaleString('en-US', { maximumFractionDigits: 10 });
    }
    return String(value);
  });
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    // Only sync from props if we are NOT focused, OR if the values differ significantly.
    // This prevents the cursor from jumping around or decimals disappearing while typing.
    if (type === 'number' && typeof value === 'number') {
      const parsedDisplay = parseFloat(displayValue.replace(/,/g, ''));
      
      // If the underlying number has changed externally (or on load), update display
      if (parsedDisplay !== value) {
         // Special check: If user is typing "100." (parsed 100) and prop is 100, DON'T update.
         // We want to keep the trailing dot visible.
         const isTrailingFormatting = isFocused && !isNaN(parsedDisplay) && parsedDisplay === value;
         
         if (!isTrailingFormatting) {
             setDisplayValue(value.toLocaleString('en-US', { maximumFractionDigits: 10 }));
         }
      }
    } else {
      // For text/date inputs, simple sync
      setDisplayValue(String(value));
    }
  }, [value, type, isFocused]); 

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVal = e.target.value;
    setDisplayValue(newVal);

    if (type === 'number') {
      // Remove commas for parsing back to a real number
      const raw = newVal.replace(/,/g, '');
      
      if (raw === '') {
        onChange(0);
        return;
      }

      // Check for valid number before calling onChange
      // This allows "-" or "." to be typed without triggering NaN updates immediately
      if (!isNaN(Number(raw))) {
         onChange(parseFloat(raw));
      }
    } else {
      onChange(newVal);
    }
  };

  const handleBlur = () => {
    setIsFocused(false);
    // On blur, force a clean format (e.g., turn "1000" into "1,000")
    if (type === 'number' && typeof value === 'number') {
      setDisplayValue(value.toLocaleString('en-US', { maximumFractionDigits: 10 }));
    }
  };

  const handleFocus = () => {
    setIsFocused(true);
  };

  // We use 'text' type even for numbers to allow commas, but use inputMode for mobile keyboards
  const inputType = type === 'number' ? 'text' : type;

  return (
    <div className="flex flex-col gap-1">
      <label className="text-sm font-medium text-slate-600">{label}</label>
      <div className="relative rounded-md shadow-sm">
        {prefix && (
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <span className="text-slate-500 sm:text-sm">{prefix}</span>
          </div>
        )}
        <input
          type={inputType}
          inputMode={type === 'number' ? 'decimal' : undefined}
          value={displayValue}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          step={step}
          className={`block w-full rounded-md border-slate-300 py-2.5 text-slate-900 ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-emerald-600 sm:text-sm sm:leading-6 ${prefix ? 'pl-8' : 'pl-3'} ${suffix ? 'pr-8' : 'pr-3'}`}
        />
        {suffix && (
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
            <span className="text-slate-500 sm:text-sm">{suffix}</span>
          </div>
        )}
      </div>
    </div>
  );
};