import React from 'react';
import { Feature } from '../../types/feature';
import { CarePlanTranslatorWorkspace } from './Workflows/CarePlanTranslatorWorkspace';
import { MedicineLabelReaderWorkspace } from './Workflows/MedicineLabelReaderWorkspace';
import { CaregiverHandoffWorkspace } from './Workflows/CaregiverHandoffWorkspace';
import { ClinicPrepBuddyWorkspace } from './Workflows/ClinicPrepBuddyWorkspace';
import { FindFreeClinicWorkspace } from './Workflows/FindFreeClinicWorkspace';
import { FoodLabelDecoderWorkspace } from './Workflows/FoodLabelDecoderWorkspace';
import { AccessibleAppointmentWorkspace } from './Workflows/AccessibleAppointmentWorkspace';
import { HealthVisitNotesWorkspace } from './Workflows/HealthVisitNotesWorkspace';
import { StudyFromNotesWorkspace } from './Workflows/StudyFromNotesWorkspace';
import { DoubtMapWorkspace } from './Workflows/DoubtMapWorkspace';
import { ScholarshipNavigatorWorkspace } from './Workflows/ScholarshipNavigatorWorkspace';
import { CareerProofPortfolioWorkspace } from './Workflows/CareerProofPortfolioWorkspace';
import { StudyGroupMatcherWorkspace } from './Workflows/StudyGroupMatcherWorkspace';
import { TeacherResourceRemixerWorkspace } from './Workflows/TeacherResourceRemixerWorkspace';
import { LostInCollegeWorkspace } from './Workflows/LostInCollegeWorkspace';
import { JobPostingDecoderWorkspace } from './Workflows/JobPostingDecoderWorkspace';
import { BillBreakdownWorkspace } from './Workflows/BillBreakdownWorkspace';
import { BenefitsEligibilityWorkspace } from './Workflows/BenefitsEligibilityWorkspace';
import { PublicServiceAppointmentWorkspace } from './Workflows/PublicServiceAppointmentWorkspace';
import { RentDocumentOrganizerWorkspace } from './Workflows/RentDocumentOrganizerWorkspace';
import { SubscriptionSpotterWorkspace } from './Workflows/SubscriptionSpotterWorkspace';
import { PricePerUseWorkspace } from './Workflows/PricePerUseWorkspace';
import { PolicyFinderWorkspace } from './Workflows/PolicyFinderWorkspace';
import { CommunityToolLibraryWorkspace } from './Workflows/CommunityToolLibraryWorkspace';

interface FeatureWorkspaceRouterProps {
  feature: Feature;
  onBack: () => void;
}

export const FeatureWorkspaceRouter: React.FC<FeatureWorkspaceRouterProps> = ({
  feature,
  onBack,
}) => {
  switch (feature.slug) {
    // Health (1 - 8)
    case 'careplan-translator':
      return <CarePlanTranslatorWorkspace feature={feature} onBack={onBack} />;
    case 'medicine-label-reader':
      return <MedicineLabelReaderWorkspace feature={feature} onBack={onBack} />;
    case 'caregiver-handoff':
      return <CaregiverHandoffWorkspace feature={feature} onBack={onBack} />;
    case 'clinic-prep-buddy':
      return <ClinicPrepBuddyWorkspace feature={feature} onBack={onBack} />;
    case 'find-a-free-clinic':
      return <FindFreeClinicWorkspace feature={feature} onBack={onBack} />;
    case 'food-label-decoder':
      return <FoodLabelDecoderWorkspace feature={feature} onBack={onBack} />;
    case 'accessible-appointment-helper':
      return <AccessibleAppointmentWorkspace feature={feature} onBack={onBack} />;
    case 'health-visit-notes':
      return <HealthVisitNotesWorkspace feature={feature} onBack={onBack} />;

    // Education & Careers (9 - 16)
    case 'study-from-your-notes':
      return <StudyFromNotesWorkspace feature={feature} onBack={onBack} />;
    case 'doubt-map':
      return <DoubtMapWorkspace feature={feature} onBack={onBack} />;
    case 'scholarship-navigator':
      return <ScholarshipNavigatorWorkspace feature={feature} onBack={onBack} />;
    case 'career-proof-portfolio':
      return <CareerProofPortfolioWorkspace feature={feature} onBack={onBack} />;
    case 'study-group-matcher':
      return <StudyGroupMatcherWorkspace feature={feature} onBack={onBack} />;
    case 'teacher-resource-remixer':
      return <TeacherResourceRemixerWorkspace feature={feature} onBack={onBack} />;
    case 'lost-in-college-guide':
      return <LostInCollegeWorkspace feature={feature} onBack={onBack} />;
    case 'job-posting-decoder':
      return <JobPostingDecoderWorkspace feature={feature} onBack={onBack} />;

    // Money, Services & Community (17 - 24)
    case 'bill-breakdown':
      return <BillBreakdownWorkspace feature={feature} onBack={onBack} />;
    case 'benefits-eligibility-guide':
      return <BenefitsEligibilityWorkspace feature={feature} onBack={onBack} />;
    case 'public-service-appointment-prep':
      return <PublicServiceAppointmentWorkspace feature={feature} onBack={onBack} />;
    case 'rent-document-organizer':
      return <RentDocumentOrganizerWorkspace feature={feature} onBack={onBack} />;
    case 'subscription-spotter':
      return <SubscriptionSpotterWorkspace feature={feature} onBack={onBack} />;
    case 'price-per-use-comparator':
      return <PricePerUseWorkspace feature={feature} onBack={onBack} />;
    case 'plain-language-policy-finder':
      return <PolicyFinderWorkspace feature={feature} onBack={onBack} />;
    case 'community-tool-library':
      return <CommunityToolLibraryWorkspace feature={feature} onBack={onBack} />;

    default:
      return <CarePlanTranslatorWorkspace feature={feature} onBack={onBack} />;
  }
};
