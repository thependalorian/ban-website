"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/Icon";
import { applicationCopy } from "@/lib/copy/applications";
import { fieldKeyForApplicationError } from "@/lib/applications/validation";
import {
  documentKindsFor,
  documentLabel,
  isRequiredDocument,
  type ApplicationTypeCode,
  type DocumentKindCode,
} from "@/lib/applications/catalog";
import { FALLBACK_CATALOG, type ApplicationCatalog } from "@/lib/applications/catalogShape";
import { SignaturePad } from "./SignaturePad";
import { NationalityCombobox } from "./NationalityCombobox";

type Props = {
  typeCode: ApplicationTypeCode;
  defaultPersona?: string;
  catalog?: ApplicationCatalog;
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

export function MembershipApplicationForm({ typeCode, defaultPersona, catalog = FALLBACK_CATALOG }: Props) {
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

    const localErrors: Errors = {};
    if (data.get("declarationAccepted") !== "on") {
      localErrors.declarationAccepted = applicationCopy.errors.declaration;
    }
    if (!signatureDataUrl) localErrors.signatureDataUrl = applicationCopy.errors.signature;
    if (typeCode === "corporate") {
      if (whyJoinChoices.length === 0) localErrors.whyJoinChoices = applicationCopy.errors.whyJoinChoices;
      if (contribute.length === 0) localErrors.contribute = applicationCopy.errors.contribute;
    } else {
      if (learnGain.length === 0) localErrors.learnGain = applicationCopy.errors.learnGain;
      if (participation.length === 0) localErrors.participation = applicationCopy.errors.participation;
      if (!data.get("nationality")) localErrors.nationality = applicationCopy.errors.nationality;
    }
    const missingDocs = docs.filter((kind) => {
      if (!isRequiredDocument(typeCode, kind)) return false;
      const file = data.get(`doc_${kind}`);
      return !(file instanceof File) || file.size === 0;
    });
    if (missingDocs.length > 0) {
      localErrors.documents = applicationCopy.errors.documents;
    }
    if (Object.keys(localErrors).length > 0) {
      setErrors(localErrors);
      setSubmitError(Object.values(localErrors)[0] ?? null);
      document.getElementById(Object.keys(localErrors)[0] ?? "")?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/applications", { method: "POST", body });
      const json = (await res.json().catch(() => ({}))) as { error?: string; reference?: string };
      if (!res.ok) {
        throw new Error(json.error ?? applicationCopy.errors.submitFailed);
      }
      router.push(`/apply/received?ref=${encodeURIComponent(json.reference ?? "")}`);
    } catch (err) {
      const message = err instanceof Error ? err.message : applicationCopy.errors.submitFailed;
      const field = fieldKeyForApplicationError(message);
      setSubmitError(message);
      setErrors(field ? { [field]: message } : {});
      if (field) document.getElementById(field)?.focus();
    } finally {
      setSubmitting(false);
    }
  }

  const [step, setStep] = useState(0);
  const stepLabels = ["About you", "Documents", "Declaration"];

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-8">
      <input type="text" name="website_url" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      <ol className="flex flex-wrap gap-2 text-xs">
        {stepLabels.map((label, i) => (
          <li
            key={label}
            className={`rounded-full px-3 py-1 ${i === step ? "bg-primary text-primary-content" : i < step ? "bg-success/20 text-success" : "bg-base-200 text-base-content/60"}`}
          >
            {i + 1}. {label}
          </li>
        ))}
      </ol>

      <div className={step === 0 ? "grid gap-8" : "hidden"}>
      {typeCode === "corporate" ? (
        <CorporateFields
          catalog={catalog}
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
          catalog={catalog}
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
        <button type="button" className="btn btn-primary sticky bottom-4 z-10 shadow-lg" onClick={() => setStep(1)}>
          Continue to documents
        </button>
      </div>

      <div className={step === 1 ? "grid gap-8" : "hidden"}>
      <fieldset id="documents" tabIndex={-1} className="grid gap-4">
        <legend className="text-lg font-semibold">{applicationCopy.form.documents}</legend>
        <p className="text-sm text-base-content/70">{applicationCopy.fileHint}</p>
        {docs.map((kind) => {
          const required = isRequiredDocument(typeCode, kind);
          const label = documentLabel(typeCode, kind);
          return (
            <div key={kind} className="grid gap-2">
              <label htmlFor={`doc_${kind}`} className="text-sm font-medium">
                {label}
                {required ? applicationCopy.form.requiredSuffix : applicationCopy.form.optionalSuffix}
              </label>
              <input
                id={`doc_${kind}`}
                name={`doc_${kind}`}
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
                className={`file-input file-input-bordered w-full ${errors.documents ? "file-input-error" : ""}`}
                required={required && step === 1}
                aria-invalid={!!errors.documents}
              />
            </div>
          );
        })}
        {errors.documents ? (
          <p role="alert" className="text-sm text-error">
            {errors.documents}
          </p>
        ) : null}
      </fieldset>
        <div className="sticky bottom-4 z-10 flex flex-wrap gap-2">
          <button type="button" className="btn btn-ghost" onClick={() => setStep(0)}>
            Back
          </button>
          <button type="button" className="btn btn-primary shadow-lg" onClick={() => setStep(2)}>
            Continue to declaration
          </button>
        </div>
      </div>

      <div className={step === 2 ? "grid gap-8" : "hidden"}>
      <fieldset className="grid gap-4">
        <legend className="text-lg font-semibold">{applicationCopy.form.declaration}</legend>
        <p className="text-sm leading-relaxed text-base-content/80">{applicationCopy.declarationIntro}</p>
        {typeCode === "corporate" ? (
          <>
            <p className="text-sm font-medium">{applicationCopy.form.understandLead}</p>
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
          <input
            id="declarationAccepted"
            type="checkbox"
            name="declarationAccepted"
            className={`checkbox checkbox-primary ${errors.declarationAccepted ? "checkbox-error" : ""}`}
            required={step === 2}
            aria-invalid={!!errors.declarationAccepted}
          />
          <span className="label-text">{applicationCopy.form.confirmDeclaration}</span>
        </label>
        {errors.declarationAccepted ? (
          <p role="alert" className="text-sm text-error">
            {errors.declarationAccepted}
          </p>
        ) : null}

        {typeCode === "corporate" ? (
          <div className="grid gap-4">
            <p className="text-sm font-semibold">{applicationCopy.form.authorisedRep}</p>
            <div className="grid gap-4 md:grid-cols-2">
              <TextField name="signatoryFirstName" label={applicationCopy.form.firstName} autoComplete="given-name" required={step === 2} error={errors.signatoryFirstName} />
              <TextField name="signatoryLastName" label={applicationCopy.form.lastName} autoComplete="family-name" required={step === 2} error={errors.signatoryLastName} />
            </div>
            <TextField name="signatoryPosition" label={applicationCopy.form.position} autoComplete="organization-title" required={step === 2} error={errors.signatoryPosition} />
          </div>
        ) : null}

        <SignaturePad
          value={signatureDataUrl}
          onChange={setSignatureDataUrl}
          error={errors.signatureDataUrl}
        />
        <TextField name="signedDate" label={applicationCopy.form.signedDate} type="date" required={step === 2} defaultValue={todayIso()} error={errors.signedDate} />
        <p className="text-xs leading-relaxed text-base-content/70">{applicationCopy.notFinancialAdvice}</p>
      </fieldset>

      {submitError && (
        <div role="alert" className="alert alert-error text-sm">
          <Icon name="close" size={18} weight="bold" />
          <span>{submitError}</span>
        </div>
      )}

        <div className="sticky bottom-4 z-10 flex flex-wrap gap-2">
          <button type="button" className="btn btn-ghost" onClick={() => setStep(1)}>
            Back
          </button>
      <button type="submit" className="btn btn-primary shadow-lg" disabled={submitting}>
        {submitting ? <span className="loading loading-spinner loading-sm" /> : applicationCopy.form.submit}
      </button>
        </div>
      </div>
    </form>
  );
}

function CorporateFields({
  catalog,
  errors,
  blockchainInvolved,
  onBlockchainChange,
  whyJoinChoices,
  onToggleWhyJoin,
  contribute,
  onToggleContribute,
}: {
  catalog: ApplicationCatalog;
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
        <legend className="text-lg font-semibold">{applicationCopy.form.organisation}</legend>
        <TextField name="legalName" label={applicationCopy.form.legalName} required error={errors.legalName} />
        <TextField name="tradingName" label={applicationCopy.form.tradingName} />
        <div className="grid gap-4 md:grid-cols-2">
          <TextField name="registrationNumber" label={applicationCopy.form.registrationNumber} required error={errors.registrationNumber} />
          <TextField name="yearEstablished" label={applicationCopy.form.yearEstablished} inputMode="numeric" required error={errors.yearEstablished} />
        </div>
        <TextAreaField name="businessAddress" label={applicationCopy.form.businessAddress} required rows={3} error={errors.businessAddress} />
        <TextField name="website" label={applicationCopy.form.website} />
        <div className="grid gap-4 md:grid-cols-2">
          <SelectField name="entityType" label={applicationCopy.form.entityType} options={catalog.entityTypes} required error={errors.entityType} />
          <SelectField name="industry" label={applicationCopy.form.industry} options={catalog.industries} required error={errors.industry} />
        </div>
        <RadioGroup
          name="membershipCategory"
          legend={applicationCopy.form.membershipCategory}
          options={catalog.membershipCategories}
          required
          error={errors.membershipCategory}
        />
        <TextAreaField
          name="organisationDescription"
          label={applicationCopy.form.organisationDescription}
          required
          rows={5}
          error={errors.organisationDescription}
        />
        <RadioGroup name="employeeCount" legend={applicationCopy.form.employeeCount} options={catalog.employeeBands} required error={errors.employeeCount} />
        <RadioGroup name="geographicReach" legend={applicationCopy.form.geographicReach} options={catalog.geographicReach} required error={errors.geographicReach} />
        <RadioGroup
          name="blockchainInvolved"
          legend={applicationCopy.form.blockchainInvolved}
          options={catalog.yesNoExploring}
          value={blockchainInvolved}
          onChange={onBlockchainChange}
          required
          error={errors.blockchainInvolved}
        />
        {blockchainInvolved === "Yes" && (
          <TextField name="blockchainExplain" label={applicationCopy.form.blockchainExplain} required error={errors.blockchainExplain} />
        )}
        <TextAreaField
          name="licences"
          label={applicationCopy.form.licences}
          rows={3}
        />
        <CheckboxGroup
          name="whyJoinChoices"
          legend={applicationCopy.form.whyJoinChoices}
          options={catalog.corporateWhyJoin}
          selected={whyJoinChoices}
          onToggle={onToggleWhyJoin}
          error={errors.whyJoinChoices}
        />
        {whyJoinChoices.includes("other") && (
          <TextField name="whyJoinOther" label={applicationCopy.form.whyJoinOther} required error={errors.whyJoinOther} />
        )}
        <CheckboxGroup
          name="contribute"
          legend={applicationCopy.form.contribute}
          options={catalog.contribute}
          selected={contribute}
          onToggle={onToggleContribute}
          error={errors.contribute}
        />
        {contribute.includes("other") && (
          <TextField name="contributeOther" label={applicationCopy.form.contributeOther} required error={errors.contributeOther} />
        )}
      </fieldset>

      <fieldset className="grid gap-4">
        <legend className="text-lg font-semibold">{applicationCopy.form.representative}</legend>
        <div className="grid gap-4 md:grid-cols-2">
          <TextField name="contactFirstName" label={applicationCopy.form.firstName} autoComplete="given-name" required error={errors.contactFirstName} />
          <TextField name="contactLastName" label={applicationCopy.form.lastName} autoComplete="family-name" required error={errors.contactLastName} />
        </div>
        <TextField name="contactPosition" label={applicationCopy.form.position} autoComplete="organization-title" required error={errors.contactPosition} />
        <div className="grid gap-4 md:grid-cols-2">
          <TextField name="contactEmail" label={applicationCopy.form.email} type="email" autoComplete="email" required error={errors.contactEmail} />
          <TextField name="contactPhone" label={applicationCopy.form.phone} type="tel" autoComplete="tel" required error={errors.contactPhone} />
        </div>
      </fieldset>
    </>
  );
}

function AssociateFields({
  catalog,
  errors,
  defaultPersona,
  blockchainInvolved,
  onBlockchainChange,
  learnGain,
  onToggleLearnGain,
  participation,
  onToggleParticipation,
}: {
  catalog: ApplicationCatalog;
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
      <legend className="text-lg font-semibold">{applicationCopy.form.representative}</legend>
      <div className="grid gap-4 md:grid-cols-2">
        <TextField name="contactFirstName" label={applicationCopy.form.firstName} autoComplete="given-name" required error={errors.contactFirstName} />
        <TextField name="contactLastName" label={applicationCopy.form.lastName} autoComplete="family-name" required error={errors.contactLastName} />
      </div>
      <TextField name="idNumber" label={applicationCopy.form.idNumber} required error={errors.idNumber} />
      <div className="grid gap-4 md:grid-cols-2">
        <TextField name="contactEmail" label={applicationCopy.form.associateEmail} type="email" autoComplete="email" required error={errors.contactEmail} />
        <TextField name="contactPhone" label={applicationCopy.form.phone} type="tel" autoComplete="tel" required error={errors.contactPhone} />
      </div>
      <TextAreaField name="residentialAddress" label={applicationCopy.form.residentialAddress} required rows={3} error={errors.residentialAddress} />
      <div className="grid gap-4 md:grid-cols-2">
        <TextField name="academicQualification" label={applicationCopy.form.academicQualification} />
        <TextField name="occupation" label={applicationCopy.form.occupation} required error={errors.occupation} />
      </div>
      <NationalityCombobox
        name="nationality"
        label={applicationCopy.form.nationality}
        options={catalog.nationalities}
        required
        error={errors.nationality}
      />
      <TextField name="employer" label={applicationCopy.form.employer} />
      <div className="grid gap-4 md:grid-cols-2">
        <SelectField
          name="persona"
          label={applicationCopy.form.persona}
          options={catalog.personas}
          defaultValue={defaultPersona}
          required
          error={errors.persona}
        />
        <SelectField name="industry" label={applicationCopy.form.industry} options={catalog.industries} required error={errors.industry} />
      </div>
      <TextAreaField
        name="whyJoin"
        label={applicationCopy.form.whyJoin}
        required
        rows={4}
        error={errors.whyJoin}
      />
      <CheckboxGroup
        name="learnGain"
        legend={applicationCopy.form.learnGain}
        options={catalog.learnGain}
        selected={learnGain}
        onToggle={onToggleLearnGain}
        error={errors.learnGain}
      />
      {learnGain.includes("other") && (
        <TextField name="learnGainOther" label={applicationCopy.form.learnGainOther} required error={errors.learnGainOther} />
      )}
      <CheckboxGroup
        name="participation"
        legend={applicationCopy.form.participation}
        options={catalog.participation}
        selected={participation}
        onToggle={onToggleParticipation}
        error={errors.participation}
      />
      {participation.includes("other") && (
        <TextField name="participationOther" label={applicationCopy.form.participationOther} required error={errors.participationOther} />
      )}
      <RadioGroup
        name="blockchainInvolved"
        legend={applicationCopy.form.blockchainInvolved}
        options={catalog.yesNoExploring}
        value={blockchainInvolved}
        onChange={onBlockchainChange}
        required
        error={errors.blockchainInvolved}
      />
      {blockchainInvolved === "Yes" && (
        <TextField name="blockchainExplain" label={applicationCopy.form.blockchainExplain} required error={errors.blockchainExplain} />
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
  error,
}: {
  name: string;
  label: string;
  required?: boolean;
  rows?: number;
  error?: string;
}) {
  const errorId = `${name}-error`;
  return (
    <div className="grid gap-2">
      <label htmlFor={name} className="text-sm font-medium">
        {label}
      </label>
      <textarea
        id={name}
        name={name}
        required={required}
        rows={rows}
        aria-invalid={!!error}
        aria-describedby={error ? errorId : undefined}
        className={`textarea textarea-bordered w-full ${error ? "textarea-error" : ""}`}
      />
      <FieldError id={errorId} message={error} />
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
  error,
}: {
  name: string;
  label: string;
  options: readonly { code: string; label: string }[];
  required?: boolean;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  error?: string;
}) {
  const errorId = `${name}-error`;
  return (
    <div className="grid gap-2">
      <label htmlFor={name} className="text-sm font-medium">
        {label}
      </label>
      <select
        id={name}
        name={name}
        required={required}
        aria-invalid={!!error}
        aria-describedby={error ? errorId : undefined}
        className={`select select-bordered w-full ${error ? "select-error" : ""}`}
        value={value}
        defaultValue={value === undefined ? defaultValue ?? "" : undefined}
        onChange={onChange ? (e) => onChange(e.target.value) : undefined}
      >
        <option value="">{applicationCopy.form.pleaseSelect}</option>
        {options.map((o) => (
          <option key={o.code} value={o.code}>
            {o.label}
          </option>
        ))}
      </select>
      <FieldError id={errorId} message={error} />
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
  error,
}: {
  name: string;
  legend: string;
  options: readonly { code: string; label: string }[];
  required?: boolean;
  value?: string;
  onChange?: (value: string) => void;
  error?: string;
}) {
  const errorId = `${name}-error`;
  return (
    <fieldset id={name} tabIndex={-1} className="grid gap-2" aria-invalid={!!error} aria-describedby={error ? errorId : undefined}>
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
      <FieldError id={errorId} message={error} />
    </fieldset>
  );
}

function CheckboxGroup({
  name,
  legend,
  options,
  selected,
  onToggle,
  error,
}: {
  name: string;
  legend: string;
  options: readonly { code: string; label: string }[];
  selected: string[];
  onToggle: (code: string) => void;
  error?: string;
}) {
  const errorId = `${name}-error`;
  return (
    <fieldset
      id={name}
      tabIndex={-1}
      className="grid gap-2"
      aria-required="true"
      aria-invalid={!!error}
      aria-describedby={error ? errorId : undefined}
    >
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
      <FieldError id={errorId} message={error} />
    </fieldset>
  );
}

export type { DocumentKindCode };
