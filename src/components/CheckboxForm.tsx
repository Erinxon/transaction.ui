import {
  Controller,
  type Control,
  type FieldError,
  type FieldValues,
  type Path,
} from "react-hook-form";

interface Props<T extends FieldValues> {
  name: Path<T>;
  control: Control<T>;
  label: string;
  error?: FieldError;
  className?: string;
  variant?: "checkbox" | "switch";
}

export const CheckboxForm = <T extends FieldValues>({
  name,
  control,
  label,
  error,
  className,
  variant = "checkbox",
}: Props<T>) => {
  return (
    <div className={className}>
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          variant === "switch" ? (
            <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-[#cedbd4] bg-[#fcfffd] px-4 py-3 transition-colors hover:border-emerald-300 has-[:checked]:border-emerald-300 has-[:checked]:bg-emerald-50/60">
              <span className="text-sm font-medium leading-tight text-gray-700">{label}</span>
              <span className="relative inline-flex shrink-0 items-center">
                <input
                  id={field.name}
                  name={field.name}
                  ref={field.ref}
                  type="checkbox"
                  role="switch"
                  aria-checked={Boolean(field.value)}
                  checked={Boolean(field.value)}
                  onBlur={field.onBlur}
                  onChange={(event) => field.onChange(event.target.checked)}
                  className="peer sr-only"
                />
                <span
                  aria-hidden="true"
                  className="h-6 w-11 rounded-full bg-gray-300 transition-colors after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:bg-emerald-600 peer-checked:after:translate-x-5 peer-focus-visible:outline-none peer-focus-visible:ring-4 peer-focus-visible:ring-emerald-200"
                />
              </span>
            </label>
          ) : (
            <label className="inline-flex cursor-pointer items-center space-x-2">
              <input
                type="checkbox"
                checked={field.value ?? false}
                onChange={(e) => field.onChange(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
              />
              <span className="ml-2 block text-sm text-gray-700 leading-tight">{label}</span>
            </label>
          )
        )}
      />
      {error && <p className="text-sm text-red-500 mt-1">{error.message}</p>}
    </div>
  );
};