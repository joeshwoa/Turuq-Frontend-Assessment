"use client";

import { useMemo, useState } from "react";
import { Check, ChevronsUpDown, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { PRODUCT_VARIANTS } from "@/lib/types";

/**
 * Variant field for the product edit form: a searchable dropdown seeded
 * with the standard sizes, but a warehouse can always introduce a new
 * variant (a new size, a color, a bundle) — so typing something that isn't
 * in the list offers a "Create" option instead of forcing the user back to
 * a plain free-text field that's easy to typo.
 *
 * New values only exist for this form session — there's no variant-catalog
 * endpoint on the demo API to persist a growing list to, so this
 * intentionally doesn't try to sync back to the `/products` filter
 * dropdown's fixed option list. See docs/ARCHITECTURE.md.
 *
 * `shouldFilter={false}` on `<Command>` turns off cmdk's built-in fuzzy
 * filtering — this component filters the option list itself so it can also
 * decide when to offer the "Create" row, which cmdk has no concept of.
 */
export function VariantCombobox({
  id,
  value,
  onChange,
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [customOptions, setCustomOptions] = useState<string[]>(() =>
    value && !(PRODUCT_VARIANTS as readonly string[]).includes(value) ? [value] : []
  );

  const options = useMemo(
    () => [...PRODUCT_VARIANTS, ...customOptions.filter((o) => !(PRODUCT_VARIANTS as readonly string[]).includes(o))],
    [customOptions]
  );

  const trimmedQuery = query.trim();
  const filteredOptions = useMemo(() => {
    const q = trimmedQuery.toLowerCase();
    if (!q) return options;
    return options.filter((o) => o.toLowerCase().includes(q));
  }, [options, trimmedQuery]);
  const exactMatch = options.some((o) => o.toLowerCase() === trimmedQuery.toLowerCase());

  function selectValue(next: string) {
    onChange(next);
    if (!(PRODUCT_VARIANTS as readonly string[]).includes(next) && !customOptions.includes(next)) {
      setCustomOptions((prev) => [...prev, next]);
    }
    setOpen(false);
    setQuery("");
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between font-normal"
        >
          <span className={cn(!value && "text-muted-foreground")}>
            {value || "Select a variant…"}
          </span>
          <ChevronsUpDown className="ml-2 size-4 shrink-0 opacity-50" aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-(--radix-popover-trigger-width) p-0" align="start">
        <Command shouldFilter={false}>
          <CommandInput
            placeholder="Search or add a variant…"
            value={query}
            onValueChange={setQuery}
          />
          <CommandList>
            {filteredOptions.length === 0 && !trimmedQuery && (
              <CommandEmpty>No variants yet.</CommandEmpty>
            )}
            <CommandGroup>
              {filteredOptions.map((option) => (
                <CommandItem key={option} value={option} onSelect={() => selectValue(option)}>
                  <Check
                    className={cn("size-4", value === option ? "opacity-100" : "opacity-0")}
                    aria-hidden="true"
                  />
                  {option}
                </CommandItem>
              ))}
              {trimmedQuery && !exactMatch && (
                <CommandItem value={`__create__${trimmedQuery}`} onSelect={() => selectValue(trimmedQuery)}>
                  <Plus className="size-4" aria-hidden="true" />
                  Create &ldquo;{trimmedQuery}&rdquo;
                </CommandItem>
              )}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
