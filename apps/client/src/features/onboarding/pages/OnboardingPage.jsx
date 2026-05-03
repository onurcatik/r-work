import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button, Card, Input, Select, Stepper, Textarea } from "@/shared/ui/index.js";
import { useUiStore } from "@/state/ui-store.js";

const onboardingSchema = z.object({
  headline: z.string().min(3),
  category: z.string().min(2),
  skills: z.string().min(2),
  portfolio: z.string().optional(),
  payoutMethod: z.string().min(2),
  bio: z.string().min(20)
});

const steps = ["Profile", "Trust", "Payments"];

export default function OnboardingPage() {
  const pushToast = useUiStore((state) => state.pushToast);
  const [currentStep, setCurrentStep] = useState(0);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      headline: "",
      category: "Web Development",
      skills: "",
      portfolio: "",
      payoutMethod: "Stripe Express",
      bio: ""
    }
  });

  const onSubmit = async () => {
    pushToast({
      title: "Onboarding saved",
      description: "Profile completion, portfolio and payment guidance flow are ready to extend.",
      tone: "success"
    });
  };

  return (
    <div className="feature-stack">
      <Card className="hero-card">
        <p className="eyebrow">Guided onboarding</p>
        <h2>Set up your marketplace profile</h2>
        <p className="lead">
          Multi-step onboarding supports profile completion, category selection,
          skill capture, portfolio direction and payment readiness.
        </p>
      </Card>

      <Stepper currentStep={currentStep} steps={steps} />

      <Card>
        <form className="form-grid" onSubmit={handleSubmit(onSubmit)}>
          <Input
            autoFocus
            error={errors.headline?.message}
            label="Headline"
            {...register("headline")}
          />
          <div className="form-row two-up">
            <Select error={errors.category?.message} label="Category" {...register("category")}>
              <option>Web Development</option>
              <option>Design & Creative</option>
              <option>Product & Design</option>
              <option>Marketing</option>
            </Select>
            <Input
              error={errors.skills?.message}
              label="Skills"
              placeholder="React, Node.js, Marketplace UX"
              {...register("skills")}
            />
          </div>
          <Textarea
            error={errors.bio?.message}
            label="Professional summary"
            rows={5}
            {...register("bio")}
          />
          <Input
            error={errors.portfolio?.message}
            helperText="Portfolio, company site or case study link"
            label="Portfolio URL"
            {...register("portfolio")}
          />
          <Select
            error={errors.payoutMethod?.message}
            label="Preferred payout path"
            {...register("payoutMethod")}
          >
            <option>Stripe Express</option>
            <option>Bank transfer</option>
            <option>Wallet transfer</option>
          </Select>
          <div className="inline-actions">
            <Button
              onClick={() => setCurrentStep((value) => Math.max(0, value - 1))}
              type="button"
              variant="secondary"
            >
              Previous
            </Button>
            <Button
              onClick={() => setCurrentStep((value) => Math.min(steps.length - 1, value + 1))}
              type="button"
              variant="ghost"
            >
              Next step
            </Button>
            <Button disabled={isSubmitting} type="submit">
              Save onboarding
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
