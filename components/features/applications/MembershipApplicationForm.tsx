"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/Icon";
import { applicationCopy } from "@/lib/copy/applications";
import {
  CONTRIBUTE_OPTIONS,
  CORPORATE_WHY_JOIN,
  EMPLOYEE_BANDS,
  ENTITY_TYPES,
  GEOGRAPHIC_REACH,
  INDUSTRIES,
  LEARN_GAIN_OPTIONS,
  MEMBERSHIP_CATEGORIES,
  NATIONALITIES,
  PARTICIPATION_OPTIONS,
  PERSONA_OPTIONS,
  YES_NO_EXPLORING,
  documentKindsFor,
  documentLabel,
  isRequiredDocument,
  type ApplicationTypeCode,
  type DocumentKindCode,
} from "@/lib/applications/catalog";
import { SignaturePad } from "./SignaturePad";

type Props = {
  typeCode: ApplicationTypeCode;
  defaultPersona?: string;
};

type Errors = Record<string, string>;

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="text-sm text-error">
      {message}
    </p>
  );
}

function todayIso(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export function MembershipApplicationForm({ typeCode, defaultPersona }: Props) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [blockchainInvolved, setBlockchainInvolved] = useState("");
  const [whyJoinChoices, setWhyJoinChoices] = useState<string[]>([]);
  const [contribute, setContribute] = useState<string[]>([]);
  const [learnGain, setLearnGain] = useState<string[]>([]);
  const [participation, setParticipation] = useState<string[]>([]);
  const [signatureDataUrl, setSignatureDataUrl] = useState("");

  const docs = useMemo(() => documentKindsFor(typeCode), [typeCode]);

  function toggle(list: string[], code: string, setter: (next: string[]) => void) {
    setter(list.includes(code) ? list.filter((c) => c !== code) : [...list, code]);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitError(null);
    setErrors({});
    const form = e.currentTarget;
    const data = new FormData(form);

    const answers =
      typeCode === "corporate"
        ? {
            yearEstablished: data.get("yearEstablished"),
            businessAddress: data.get("businessAddress"),
            website: data.get("website"),
            entityType: data.get("entityType"),
            industry: data.get("industry"),
            membershipCategory: data.get("membershipCategory"),
            organisationDescription: data.get("organisationDescription"),
            employeeCount: data.get("employeeCount"),
            geographicReach: data.get("geographicReach"),
            blockchainInvolved,
            blockchainExplain: data.get("blockchainExplain"),
            licences: data.get("licences"),
            whyJoinChoices,
            whyJoinOther: data.get("whyJoinOther"),
            contribute,
            contributeOther: data.get("contributeOther"),
            signatoryFirstName: data.get("signatoryFirstName"),
            signatoryLastName: data.get("signatoryLastName"),
            signatoryPosition: data.get("signatoryPosition"),
            signatureDataUrl,
            signedDate: data.get("signedDate"),
          }
        : {
            idNumber: data.get("idNumber"),
            residentialAddress: data.get("residentialAddress"),
            academicQualification: data.get("academicQualification"),
            occupation: data.get("occupation"),
            nationality: data.get("nationality"),
            persona: data.get("persona") || defaultPersona || "",
            employer: data.get("employer"),
            industry: data.get("industry"),
            whyJoin: data.get("whyJoin"),
            learnGain,
            learnGainOther: data.get("learnGainOther"),
            participation,
            participationOther: data.get("participationOther"),
            blockchainInvolved,
            blockchainExplain: data.get("blockchainExplain"),
            signatureDataUrl,
            signedDate: data.get("signedDate"),
          };

    const payload = {
      typeCode,
      contactFirstName: data.get("contactFirstName"),
      contactLastName: data.get("contactLastName"),
      contactEmail: data.get("contactEmail"),
      contactPhone: data.get("contactPhone"),
      contactPosition: data.get("contactPosition"),
      legalName: data.get("legalName"),
      tradingName: data.get("tradingName"),
      registrationNumber: data.get("registrationNumber"),
      declarationAccepted: data.get("declarationAccepted") === "on",
      answers,
      website_url: data.get("website_url"),
    };

    const body = new FormData();
    body.set("payload", JSON.stringify(payload));
    for (const kind of docs) {
      const file = data.get(`doc_${kind}`);
      if (file instanceof File && file.size > 0) {
        body.set(`doc_${kind}`, file);
      }
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/applications", { method: "POST", body });
      const json = (await res.json().catch(() => ({}))) as { error?: string; reference?: string };
      if (!res.ok) {
        throw new Error(json.error ?? "Could not submit the application. Please try again.");
      }
      router.push(`/apply/received?ref=${encodeURIComponent(json.reference ?? "")}`);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Could not submit the application.");
      setErrors({ form: "Please review the highlighted fields." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-8">
      <input type="text" name="website_url" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      {typeCode === "corporate" ? (
        <CorporateFields
          errors={errors}
          blockchainInvolved={blockchainInvolved}
          onBlockchainChange={setBlockchainInvolved}
          whyJoinChoices={whyJoinChoices}
          onToggleWhyJoin={(code) => toggle(whyJoinChoices, code, setWhyJoinChoices)}
          contribute={contribute}
          onToggleContribute={(code) => toggle(contribute, code, setContribute)}
        />
      ) : (
        <AssociateFields
          errors={errors}
          defaultPersona={defaultPersona}
          blockchainInvolved={blockchainInvolved}
          onBlockchainChange={setBlockchainInvolved}
          learnGain={learnGain}
          onToggleLearnGain={(code) => toggle(learnGain, code, setLearnGain)}
          participation={participation}
          onToggleParticipation={(code) => toggle(participation, code, setParticipation)}
        />
      )}

      <fieldset className="grid gap-4">
        <legend className="text-lg font-semibold">Supporting documents</legend>
        <p className="text-sm text-base-content/70">{applicationCopy.fileHint}</p>
        {docs.map((kind) => {
          const required = isRequiredDocument(typeCode, kind);
          const label = documentLabel(typeCode, kind);
          return (
            <div key={kind} className="grid gap-2">
              <label htmlFor={`doc_${kind}`} className="text-sm font-medium">
                {label}
                {required ? " (required)" : " (optional)"}
              </label>
              <input
                id={`doc_${kind}`}
                name={`doc_${kind}`}
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
                className="file-input file-input-bordered w-full"
                required={required}
              />
            </div>
          );
        })}
      </fieldset>

      <fieldset className="grid gap-4">
        <legend className="text-lg font-semibold">Declaration</legend>
        <p className="text-sm leading-relaxed text-base-content/80">{applicationCopy.declarationIntro}</p>
        {typeCode === "corporate" ? (
          <>
            <p className="text-sm font-medium">I understand that:</p>
            <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-base-content/80">
              {applicationCopy.corporateUnderstand.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </>
        ) : (
          <p className="text-sm leading-relaxed text-base-content/80">{applicationCopy.associateDeclaration}</p>
        )}
        <label className="label cursor-pointer justify-start gap-3">
          <input type="checkbox" name="declarationAccepted" className="checkbox checkbox-primary" required />
          <span className="label-text">I confirm the declaration above.</span>
        </label>

        {typeCode === "corporate" ? (
          <div className="grid gap-4">
            <p className="text-sm font-semibold">Name of Authorised Representative</p>
            <div className="grid gap-4 md:grid-cols-2">
              <TextField name="signatoryFirstName" label="First Name" autoComplete="given-name" required />
              <TextField name="signatoryLastName" label="Last Name" autoComplete="family-name" required />
            </div>
            <TextField name="signatoryPosition" label="Position" autoComplete="organization-title" required />
          </div>
        ) : null}

        <SignaturePad value={signatureDataUrl} onChange={setSignatureDataUrl} />
        <TextField name="signedDate" label="Date" type="date" required defaultValue={todayIso()} />
        <p className="text-xs leading-relaxed text-base-content/70">{applicationCopy.notFinancialAdvice}</p>
      </fieldset>

      {submitError && (
        <div role="alert" className="alert alert-error text-sm">
          <Icon name="close" size={18} weight="bold" />
          <span>{submitError}</span>
        </div>
      )}

      <button type="submit" className="btn btn-primary" disabled={submitting}>
        {submitting ? <span className="loading loading-spinner loading-sm" /> : "Submit Application"}
      </button>
    </form>
  );
}

function CorporateFields({
  errors,
  blockchainInvolved,
  onBlockchainChange,
  whyJoinChoices,
  onToggleWhyJoin,
  contribute,
  onToggleContribute,
}: {
  errors: Errors;
  blockchainInvolved: string;
  onBlockchainChange: (value: string) => void;
  whyJoinChoices: string[];
  onToggleWhyJoin: (code: string) => void;
  contribute: string[];
  onToggleContribute: (code: string) => void;
}) {
  return (
    <>
      <fieldset className="grid gap-4">
        <legend className="text-lg font-semibold">Organisation</legend>
        <TextField name="legalName" label="1. Legal Name of Entity" required error={errors.legalName} />
        <TextField name="tradingName" label="2. Trading Name (if different)" />
        <div className="grid gap-4 md:grid-cols-2">
          <TextField name="registrationNumber" label="3. Registration Number" required error={errors.registrationNumber} />
          <TextField name="yearEstablished" label="4. Year Established" inputMode="numeric" required />
        </div>
        <TextAreaField name="businessAddress" label="5. Business Address" required rows={3} />
        <TextField name="website" label="6. Website" />
        <div className="grid gap-4 md:grid-cols-2">
          <SelectField name="entityType" label="Type of Entity" options={ENTITY_TYPES} required />
          <SelectField name="industry" label="Industry/Sector" options={INDUSTRIES} required />
        </div>
        <RadioGroup
          name="membershipCategory"
          legend="Please indicate the membership category that best describes your organization"
          options={MEMBERSHIP_CATEGORIES}
          required
        />
        <TextAreaField
          name="organisationDescription"
          label="Briefly describe your organisation and its main activities"
          required
          rows={5}
        />
        <RadioGroup name="employeeCount" legend="Number of Employees" options={EMPLOYEE_BANDS} required />
        <RadioGroup name="geographicReach" legend="Geographic Reach" options={GEOGRAPHIC_REACH} required />
        <RadioGroup
          name="blockchainInvolved"
          legend="Blockchain/Digital Asset Involvement"
          options={YES_NO_EXPLORING}
          value={blockchainInvolved}
          onChange={onBlockchainChange}
          required
        />
        {blockchainInvolved === "Yes" && (
          <TextField name="blockchainExplain" label="If yes, briefly explain" required />
        )}
        <TextAreaField
          name="licences"
          label="If applicable, please provide details of relevant licenses, registrations or regulatory approvals"
          rows={3}
        />
        <CheckboxGroup
          legend="Why do you want to join BAN?"
          options={CORPORATE_WHY_JOIN}
          selected={whyJoinChoices}
          onToggle={onToggleWhyJoin}
        />
        {whyJoinChoices.includes("other") && (
          <TextField name="whyJoinOther" label="If other, briefly describe" required />
        )}
        <CheckboxGroup
          legend="How can your organization contribute?"
          options={CONTRIBUTE_OPTIONS}
          selected={contribute}
          onToggle={onToggleContribute}
        />
        {contribute.includes("other") && (
          <TextField name="contributeOther" label="If other, briefly describe how you would like to contribute" required />
        )}
      </fieldset>

      <fieldset className="grid gap-4">
        <legend className="text-lg font-semibold">Primary Representative</legend>
        <div className="grid gap-4 md:grid-cols-2">
          <TextField name="contactFirstName" label="First Name" autoComplete="given-name" required error={errors.contactFirstName} />
          <TextField name="contactLastName" label="Last Name" autoComplete="family-name" required error={errors.contactLastName} />
        </div>
        <TextField name="contactPosition" label="Position" autoComplete="organization-title" required error={errors.contactPosition} />
        <div className="grid gap-4 md:grid-cols-2">
          <TextField name="contactEmail" label="E-mail" type="email" autoComplete="email" required error={errors.contactEmail} />
          <TextField name="contactPhone" label="Phone Number" type="tel" autoComplete="tel" required error={errors.contactPhone} />
        </div>
      </fieldset>
    </>
  );
}

function AssociateFields({
  errors,
  defaultPersona,
  blockchainInvolved,
  onBlockchainChange,
  learnGain,
  onToggleLearnGain,
  participation,
  onToggleParticipation,
}: {
  errors: Errors;
  defaultPersona?: string;
  blockchainInvolved: string;
  onBlockchainChange: (value: string) => void;
  learnGain: string[];
  onToggleLearnGain: (code: string) => void;
  participation: string[];
  onToggleParticipation: (code: string) => void;
}) {
  return (
    <fieldset className="grid gap-4">
      <legend className="text-lg font-semibold">Primary Representative</legend>
      <div className="grid gap-4 md:grid-cols-2">
        <TextField name="contactFirstName" label="First Name" autoComplete="given-name" required error={errors.contactFirstName} />
        <TextField name="contactLastName" label="Last Name" autoComplete="family-name" required error={errors.contactLastName} />
      </div>
      <TextField name="idNumber" label="ID/Passport No" required error={errors.idNumber} />
      <div className="grid gap-4 md:grid-cols-2">
        <TextField name="contactEmail" label="Email Address" type="email" autoComplete="email" required error={errors.contactEmail} />
        <TextField name="contactPhone" label="Phone Number" type="tel" autoComplete="tel" required error={errors.contactPhone} />
      </div>
      <TextAreaField name="residentialAddress" label="Residential Address" required rows={3} />
      <div className="grid gap-4 md:grid-cols-2">
        <TextField name="academicQualification" label="Academic Qualification" />
        <TextField name="occupation" label="Occupation/Profession" required />
      </div>
      <SelectField name="nationality" label="Nationality" options={NATIONALITIES} required />
      <TextField name="employer" label="Organization/Employer" />
      <div className="grid gap-4 md:grid-cols-2">
        <SelectField
          name="persona"
          label="What best describes you?"
          options={PERSONA_OPTIONS}
          defaultValue={defaultPersona}
          required
        />
        <SelectField name="industry" label="Industry/Sector" options={INDUSTRIES} required />
      </div>
      <TextAreaField
        name="whyJoin"
        label="Why would you like to become a member of the Blockchain Association of Namibia?"
        required
        rows={4}
      />
      <CheckboxGroup
        legend="What would you like to learn or gain through the Association?"
        options={LEARN_GAIN_OPTIONS}
        selected={learnGain}
        onToggle={onToggleLearnGain}
      />
      {learnGain.includes("other") && (
        <TextField name="learnGainOther" label="If other, please specify" required />
      )}
      <CheckboxGroup
        legend="Participation"
        options={PARTICIPATION_OPTIONS}
        selected={participation}
        onToggle={onToggleParticipation}
      />
      {participation.includes("other") && (
        <TextField name="participationOther" label="If other, please specify" required />
      )}
      <RadioGroup
        name="blockchainInvolved"
        legend="Blockchain/Digital Asset Involvement"
        options={YES_NO_EXPLORING}
        value={blockchainInvolved}
        onChange={onBlockchainChange}
        required
      />
      {blockchainInvolved === "Yes" && (
        <TextField name="blockchainExplain" label="If yes, briefly explain" required />
      )}
    </fieldset>
  );
}

function TextField({
  name,
  label,
  type = "text",
  required,
  autoComplete,
  inputMode,
  error,
  defaultValue,
}: {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
  autoComplete?: string;
  inputMode?: "numeric" | "email" | "tel" | "text";
  error?: string;
  defaultValue?: string;
}) {
  const errorId = `${name}-error`;
  return (
    <div className="grid gap-2">
      <label htmlFor={name} className="text-sm font-medium">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        autoComplete={autoComplete}
        inputMode={inputMode}
        defaultValue={defaultValue}
        aria-invalid={!!error}
        aria-describedby={error ? errorId : undefined}
        className={`input input-bordered w-full ${error ? "input-error" : ""}`}
      />
      <FieldError id={errorId} message={error} />
    </div>
  );
}

function TextAreaField({
  name,
  label,
  required,
  rows = 4,
}: {
  name: string;
  label: string;
  required?: boolean;
  rows?: number;
}) {
  return (
    <div className="grid gap-2">
      <label htmlFor={name} className="text-sm font-medium">
        {label}
      </label>
      <textarea id={name} name={name} required={required} rows={rows} className="textarea textarea-bordered w-full" />
    </div>
  );
}

function SelectField({
  name,
  label,
  options,
  required,
  value,
  defaultValue,
  onChange,
}: {
  name: string;
  label: string;
  options: readonly { code: string; label: string }[];
  required?: boolean;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
}) {
  return (
    <div className="grid gap-2">
      <label htmlFor={name} className="text-sm font-medium">
        {label}
      </label>
      <select
        id={name}
        name={name}
        required={required}
        className="select select-bordered w-full"
        value={value}
        defaultValue={value === undefined ? defaultValue ?? "" : undefined}
        onChange={onChange ? (e) => onChange(e.target.value) : undefined}
      >
        <option value="">Please select</option>
        {options.map((o) => (
          <option key={o.code} value={o.code}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function RadioGroup({
  name,
  legend,
  options,
  required,
  value,
  onChange,
}: {
  name: string;
  legend: string;
  options: readonly { code: string; label: string }[];
  required?: boolean;
  value?: string;
  onChange?: (value: string) => void;
}) {
  return (
    <fieldset className="grid gap-2">
      <legend className="text-sm font-medium">{legend}</legend>
      <div className="grid gap-2">
        {options.map((o) => (
          <label key={o.code} className="label cursor-pointer justify-start gap-3 py-1">
            <input
              type="radio"
              name={name}
              value={o.code}
              required={required}
              className="radio radio-sm radio-primary"
              checked={value === undefined ? undefined : value === o.code}
              onChange={onChange ? () => onChange(o.code) : undefined}
            />
            <span className="label-text">{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function CheckboxGroup({
  legend,
  options,
  selected,
  onToggle,
}: {
  legend: string;
  options: readonly { code: string; label: string }[];
  selected: string[];
  onToggle: (code: string) => void;
}) {
  return (
    <fieldset className="grid gap-2">
      <legend className="text-sm font-medium">{legend}</legend>
      <div className="grid gap-2">
        {options.map((o) => (
          <label key={o.code} className="label cursor-pointer justify-start gap-3 py-1">
            <input
              type="checkbox"
              className="checkbox checkbox-sm checkbox-primary"
              checked={selected.includes(o.code)}
              onChange={() => onToggle(o.code)}
            />
            <span className="label-text">{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export type { DocumentKindCode };
