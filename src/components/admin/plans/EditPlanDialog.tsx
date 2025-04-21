import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../ui/dialog';
import { Button } from '../../ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../ui/tabs';
import BasicInfoStep from './steps/BasicInfoStep';
import PriceInfoStep from './steps/PriceInfoStep';
import FeaturesStep from './steps/FeaturesStep';

// Update the PlanFeature interface to include the 'included' property
interface PlanFeature {
  id: string;
  name: string;
  included: boolean;
}

interface Plan {
  id: string;
  name: string;
  description: string;
  price: number;
  interval: 'month' | 'year';
  is_popular: boolean;
  features: PlanFeature[];
}

interface EditPlanDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  plan?: Plan;
}

const EditPlanDialog = ({ open, onOpenChange, plan }: EditPlanDialogProps) => {
  const [currentPlan, setCurrentPlan] = React.useState<Plan>(
    plan || {
      id: '',
      name: '',
      description: '',
      price: 0,
      interval: 'month',
      is_popular: false,
      features: [],
    }
  );

  const handlePlanUpdate = (updatedPlan: Partial<Plan>) => {
    setCurrentPlan((prevPlan) => ({ ...prevPlan, ...updatedPlan }));
  };
  
  // Update any references to PlanFeature.enabled to use PlanFeature.included instead
  const handleFeatureChange = (featureId: string, included: boolean) => {
    setCurrentPlan((prevPlan) => ({
      ...prevPlan,
      features: prevPlan.features.map((feature) =>
        feature.id === featureId ? { ...feature, included: included } : feature
      ),
    }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{plan ? 'Edit Plan' : 'Create New Plan'}</DialogTitle>
        </DialogHeader>
        <Tabs defaultValue="basic" className="space-y-4">
          <TabsList>
            <TabsTrigger value="basic">Basic Info</TabsTrigger>
            <TabsTrigger value="price">Price Info</TabsTrigger>
            <TabsTrigger value="features">Features</TabsTrigger>
          </TabsList>
          <TabsContent value="basic">
            <BasicInfoStep plan={currentPlan} onPlanUpdate={handlePlanUpdate} />
          </TabsContent>
          <TabsContent value="price">
            <PriceInfoStep plan={currentPlan} onPlanUpdate={handlePlanUpdate} />
          </TabsContent>
          <TabsContent value="features">
            <FeaturesStep plan={currentPlan} onPlanUpdate={handlePlanUpdate} onFeatureChange={handleFeatureChange} />
          </TabsContent>
        </Tabs>
        <div className="flex justify-end space-x-2">
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button>Save</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EditPlanDialog;
