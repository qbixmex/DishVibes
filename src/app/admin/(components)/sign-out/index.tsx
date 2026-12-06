'use client';

import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { LogOut } from "lucide-react";

export const SignOut = () => {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="outline"
            size="icon"
            type="button"
            onClick={() => console.log('clicked')}
          >
            <LogOut />
          </Button>
        }
      />
      <TooltipContent side="left">
        <span>logout</span>
      </TooltipContent>
    </Tooltip>
  );
};
