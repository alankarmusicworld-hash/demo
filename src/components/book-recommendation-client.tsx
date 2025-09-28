"use client";

import { useFormState, useFormStatus } from "react-dom";
import { Sparkles, LoaderCircle } from "lucide-react";
import { generateRecommendations } from "@/app/ai-recommendations/actions";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

const initialState = {
  message: "",
  recommendations: [],
  errors: undefined,
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full sm:w-auto">
      {pending ? (
        <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <Sparkles className="mr-2 h-4 w-4" />
      )}
      Generate Recommendations
    </Button>
  );
}

export function BookRecommendationClient() {
  const [state, formAction] = useFormState(generateRecommendations, initialState);
  const { toast } = useToast();

  useEffect(() => {
    if (state.message && state.message !== "success") {
      toast({
        variant: "destructive",
        title: "Error",
        description: state.message,
      });
    }
  }, [state, toast]);

  return (
    <div className="space-y-6">
      <form action={formAction} className="space-y-4">
        <Textarea
          name="borrowingHistory"
          placeholder="e.g., The Lord of the Rings, The Hobbit, The Silmarillion"
          className="min-h-[100px]"
          required
        />
        {state.errors?.borrowingHistory && (
            <p className="text-sm font-medium text-destructive">
            {state.errors.borrowingHistory[0]}
            </p>
        )}
        <SubmitButton />
      </form>

      {state.recommendations && state.recommendations.length > 0 && (
        <Card className="bg-muted/50 dark:bg-card">
          <CardHeader>
            <CardTitle>Here are your recommendations:</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc space-y-2 pl-5">
              {state.recommendations.map((book: string, index: number) => (
                <li key={index} className="text-base">{book}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
