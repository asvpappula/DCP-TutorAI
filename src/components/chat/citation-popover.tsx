import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";

interface CitationPopoverProps {
  timestamp: string;
  context: string;
}

export function CitationPopover({ timestamp, context }: CitationPopoverProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="link"
          className="mx-0.5 -my-1 h-auto p-0 text-[hsl(var(--accent))] hover:text-[hsl(var(--accent))] focus:text-[hsl(var(--accent))] font-semibold"
        >
          [{timestamp}]
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80">
        <div className="grid gap-4">
          <div className="space-y-2">
            <h4 className="font-headline font-medium leading-none">
              Transcript at {timestamp}
            </h4>
            <p className="text-sm text-muted-foreground">{context}</p>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
