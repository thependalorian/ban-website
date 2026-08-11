import type { ApplicationTypeCode } from "./catalog";

export type CorporateAnswers = {
  yearEstablished?: string;
  businessAddress?: string;
  website?: string;
  entityType?: string;
  industry?: string;
  membershipCategory?: string;
  organisationDescription?: string;
  employeeCount?: string;
  geographicReach?: string;
  blockchainInvolved?: string;
  blockchainExplain?: string;
  licences?: string;
  whyJoinChoices?: string[];
  whyJoinOther?: string;
  contribute?: string[];
  contributeOther?: string;
  signatoryFirstName?: string;
  signatoryLastName?: string;
  signatoryPosition?: string;
  signatureDataUrl?: string;
  signedDate?: string;
};

export type AssociateAnswers = {
  idNumber?: string;
  residentialAddress?: string;
  academicQualification?: string;
  occupation?: string;
  nationality?: string;
  persona?: string;
  employer?: string;
  industry?: string;
  whyJoin?: string;
  learnGain?: string[];
  learnGainOther?: string;
  participation?: string[];
  participationOther?: string;
  blockchainInvolved?: string;
  blockchainExplain?: string;
  signatureDataUrl?: string;
  signedDate?: string;
};

export type ApplicationAnswers = CorporateAnswers & AssociateAnswers;

export type ApplicationPayload = {
  typeCode: ApplicationTypeCode;
  contactFirstName: string;
  contactLastName: string;
  contactEmail: string;
  contactPhone?: string;
  contactPosition?: string;
  legalName?: string;
  tradingName?: string;
  registrationNumber?: string;
  answers: ApplicationAnswers;
  declarationAccepted: boolean;
  signedName: string;
  signedAt?: string;
};
