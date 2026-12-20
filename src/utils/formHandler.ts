/**
 * Form submission utility.
 * Sends the form to the Cloudflare Pages Function in functions/api/contact.ts.
 */
import i18n from '../i18n';

interface FormValues {
  contact_name: string;
  contact_email: string;
  contact_phone?: string;
  service_type: string;
  preferred_date?: string;
  number_of_guests?: string;
  preferred_location?: string;
  estimated_budget?: string;
  arrival_date?: string;
  departure_date?: string;
  destinations_in_mind?: string;
  currency?: string;
  message: string;
}

export const submitForm = async (values: FormValues) => {
  try {
    // Normalize values across different form variants before sending.
    const normalizedValues: FormValues & { language: string } = {
      ...values,
      language: i18n.language,
      preferred_date:
        values.preferred_date ??
        (values.arrival_date && values.departure_date
          ? `${values.arrival_date} to ${values.departure_date}`
          : values.arrival_date ?? ''),
      preferred_location: values.preferred_location ?? values.destinations_in_mind ?? '',
    };

    const response = await fetch("/api/contact", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(normalizedValues),
    });

    const result = await response.json();

    if (result.success) {
      return { success: true, message: "Emails sent successfully" };
    } else {
      throw new Error(result.message || "Server Error");
    }
  } catch (error) {
    console.error("Form submission error:", error);
    const errorMessage =
      error instanceof Error
        ? error.message
        : "Your request could not be sent. Please try again.";
    return { success: false, error: errorMessage };
  }
};
