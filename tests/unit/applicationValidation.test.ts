import { describe, it, expect } from "vitest";
import { fieldKeyForApplicationError, validateApplicationPayload } from "@/lib/applications/validation";
import { filterNationalities, NATIONALITIES } from "@/lib/applications/nationalities";

const SIGNATURE =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

function signedDate() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function corporateBase() {
  return {
    typeCode: "corporate",
    contactFirstName: "Aminah",
    contactLastName: "Ndeulita",
    contactEmail: "aminah@example.com",
    contactPhone: "+264 81 000 0000",
    contactPosition: "Director",
    legalName: "Example Blockchain Pty Ltd",
    tradingName: "Example",
    registrationNumber: "2024/1234",
    declarationAccepted: true,
    answers: {
      yearEstablished: "2020",
      businessAddress: "123 Independence Avenue, Windhoek",
      website: "https://example.com",
      entityType: "Private Company",
      industry: "Fintech",
      membershipCategory: "Corporate Membership",
      organisationDescription: "We build payment software for Namibian merchants.",
      employeeCount: "11-50",
      geographicReach: "Namibia",
      blockchainInvolved: "No",
      whyJoinChoices: ["Industry networking & collaboration", "Policy & regulatory engagement"],
      contribute: ["Events/Speakers", "Industry Networks"],
      signatoryFirstName: "Aminah",
      signatoryLastName: "Ndeulita",
      signatoryPosition: "Director",
      signatureDataUrl: SIGNATURE,
      signedDate: signedDate(),
    },
  };
}

function associateBase() {
  return {
    typeCode: "associate",
    contactFirstName: "George",
    contactLastName: "Nekwaya",
    contactEmail: "george@example.com",
    contactPhone: "+264 81 111 1111",
    declarationAccepted: true,
    answers: {
      idNumber: "90010100123",
      residentialAddress: "45 Independence Avenue, Windhoek",
      occupation: "Product designer",
      nationality: "Namibia",
      persona: "Professional",
      industry: "Technology / Software",
      whyJoin: "To join the national community and contribute.",
      learnGain: ["Blockchain education and knowledge", "Networking and industry connections"],
      participation: ["Attend Association events and programs", "Support blockchain education"],
      blockchainInvolved: "Exploring",
      signatureDataUrl: SIGNATURE,
      signedDate: signedDate(),
    },
  };
}

describe("validateApplicationPayload", () => {
  it("accepts a complete corporate application with required documents", () => {
    const result = validateApplicationPayload(corporateBase(), ["company_registration", "identity"]);
    expect("value" in result).toBe(true);
    if ("value" in result) {
      expect(result.value.typeCode).toBe("corporate");
      expect(result.value.proposedAmount).toBe("1000.00");
      expect(result.value.contactEmail).toBe("aminah@example.com");
      expect(result.value.signedName).toBe("Aminah Ndeulita");
    }
  });

  it("rejects corporate applications missing company registration", () => {
    const result = validateApplicationPayload(corporateBase(), ["identity"]);
    expect("error" in result).toBe(true);
    if ("error" in result) expect(result.error).toMatch(/Company Registration/);
  });

  it("accepts an associate application and prices students at the student rate", () => {
    const payload = associateBase();
    (payload.answers as { persona: string }).persona = "Student";
    const result = validateApplicationPayload(payload, ["identity"]);
    expect("value" in result).toBe(true);
    if ("value" in result) expect(result.value.proposedAmount).toBe("150.00");
  });

  it("rejects an invalid email and an unsigned declaration", () => {
    const badEmail = validateApplicationPayload({ ...corporateBase(), contactEmail: "not-an-email" }, [
      "company_registration",
      "identity",
    ]);
    expect("error" in badEmail).toBe(true);

    const unsigned = validateApplicationPayload({ ...corporateBase(), declarationAccepted: false }, [
      "company_registration",
      "identity",
    ]);
    expect("error" in unsigned).toBe(true);
  });

  it("maps validation messages to the field that should receive focus", () => {
    expect(fieldKeyForApplicationError("Please draw your signature.")).toBe("signatureDataUrl");
    expect(fieldKeyForApplicationError("Please enter a valid signature date.")).toBe("signedDate");
    expect(fieldKeyForApplicationError("Please select at least one reason for joining BAN.")).toBe("whyJoinChoices");
    expect(fieldKeyForApplicationError("Reason for joining is required.")).toBe("whyJoin");
    expect(fieldKeyForApplicationError("Please select at least one way your organisation can contribute.")).toBe("contribute");
    expect(fieldKeyForApplicationError("Please select at least one learning or gain option.")).toBe("learnGain");
    expect(fieldKeyForApplicationError("Please select at least one participation option.")).toBe("participation");
    expect(fieldKeyForApplicationError("Authorised representative first name is required.")).toBe("signatoryFirstName");
    expect(fieldKeyForApplicationError("First name is required.")).toBe("contactFirstName");
    expect(fieldKeyForApplicationError("You must accept the declaration to submit.")).toBe("declarationAccepted");
    expect(fieldKeyForApplicationError("Please attach the required document(s): Identity.")).toBe("documents");
    expect(fieldKeyForApplicationError("An unexpected failure occurred.")).toBeNull();
  });

  it("filters the Jotform nationality list without dropping Namibia from an empty query", () => {
    expect(filterNationalities(NATIONALITIES, "")[0]?.code).toBe("Namibia");
    expect(filterNationalities(NATIONALITIES, "nam").some((o) => o.code === "Namibia")).toBe(true);
    expect(filterNationalities(NATIONALITIES, "zzzz").length).toBe(0);
  });

  it("rejects a missing drawn signature", () => {
    const payload = corporateBase();
    (payload.answers as { signatureDataUrl: string }).signatureDataUrl = "";
    const result = validateApplicationPayload(payload, ["company_registration", "identity"]);
    expect("error" in result).toBe(true);
    if ("error" in result) expect(result.error).toMatch(/signature/i);
  });
});
