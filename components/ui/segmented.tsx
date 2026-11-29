"use client";

type Option<T extends string> = {
  label: string;
  value: T;
};

export default function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: Option<T>[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex rounded-lg bg-gray-100 p-0.5 text-xs">
      {options.map((o) => (
        <button
          key={o.value} // Menggunakan o.value yang dijamin unik
          type="button"
          onClick={() => onChange(o.value)}
          className={`rounded-md px-3 py-1 font-medium transition ${
            value === o.value ? "bg-white text-gray-900 shadow-sm" : "text-gray-500"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}