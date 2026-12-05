import React from 'react';

function Loader({ size = 'medium', text = '' }) {
  const sizeClasses = {
    small: 'w-6 h-6 border-2',
    medium: 'w-10 h-10 border-4',
    large: 'w-14 h-14 border-4',
  };

  return (
    <div className="flex flex-col items-center justify-center py-10 gap-3">
      <div
        className={`${sizeClasses[size] || sizeClasses.medium} border-blue-600 border-t-transparent rounded-full animate-spin`}
      />
      {text && <p className="text-xs font-semibold text-slate-400 animate-pulse">{text}</p>}
    </div>
  );
}

export default Loader;