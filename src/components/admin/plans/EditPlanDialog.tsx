
import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../ui/dialog';
import { Button } from '../../ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../ui/tabs';
import { BasicInfoStep } from './steps/BasicInfoStep';
import { PriceInfoStep } from './steps/PriceInfoStep';
import { FeaturesStep } from './steps/FeaturesStep';
import { Plan, PlanFeature } from '@/types';
import { useForm } from 'react-hook-form';

interface EditPlanDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  plan?: Plan;
}

const EditPlanDialog = ({ open, onOpenChange, plan }: EditPlanDialogProps) => {
  const form = useForm({
    defaultValues: plan || {
      id: '',
      name: '',
      description: '',
      price: 0,
      interval: 'month',
      is_popular: false,
      features: [],
      type: '',
    }
  });

  const handlePlanUpdate = (updatedPlan: Partial<Plan>) => {
    Object.entries(updatedPlan).forEach(([key, value]) => {
      form.setValue(key as any, value);
    });
  };
  
  // Update any references to PlanFeature.enabled to use PlanFeature.included instead
  const handleFeatureChange = (featureId: string, included: boolean) => {
    const currentFeatures = form.getValues("features") || [];
    const updatedFeatures = currentFeatures.map((feature: PlanFeature) =>
      feature.id === featureId ? { ...feature, included } : feature
    );
    form.setValue("features", updatedFeatures);
  };

  const onSubmit = (data: any) => {
    console.log("Submitted plan data:", data);
    // Here you would handle saving the plan
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{plan ? 'Edit Plan' : 'Create New Plan'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <Tabs defaultValue="basic" className="space-y-4">
            <TabsList>
              <TabsTrigger value="basic">Basic Info</TabsTrigger>
              <TabsTrigger value="price">Price Info</TabsTrigger>
              <TabsTrigger value="features">Features</TabsTrigger>
            </TabsList>
            <TabsContent value="basic">
              <BasicInfoStep form={form} />
            </TabsContent>
            <TabsContent value="price">
              <PriceInfoStep form={form} />
            </TabsContent>
            <TabsContent value="features">
              <FeaturesStep form={form} onFeatureChange={handleFeatureChange} />
            </TabsContent>
          </Tabs>
          <div className="flex justify-end space-x-2 mt-6">
            <Button variant="secondary" onClick={() => onOpenChange(false)} type="button">
              Cancel
            </Button>
            <Button type="submit">Save</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditPlanDialog;
