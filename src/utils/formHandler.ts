/**
 * Weddings Planner Portugal - Form Submission Utility (PHP Version)
 * Sends data to our own PHP script for unlimited free emails.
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
    const endpoint =
      import.meta.env.VITE_FORM_ENDPOINT ||
      (import.meta.env.PROD ? "/send_email.php" : "/api/send_email.php");

    // Normalize values across different form variants before sending to PHP.
    const normalizedValues: FormValues = {
      ...values,
      preferred_date:
        values.preferred_date ??
        (values.arrival_date && values.departure_date
          ? `${values.arrival_date} to ${values.departure_date}`
          : values.arrival_date ?? ''),
      preferred_location: values.preferred_location ?? values.destinations_in_mind ?? '',
    };

    // In production use real PHP endpoint, in dev use Vite proxy fallback
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      // The thank-you email is written in the language the visitor is using.
      body: JSON.stringify({ ...normalizedValues, language: i18n.language }),
    });

    const result = await response.json();

    if (result.success) {
      return { success: true, message: "Emails sent successfully" };
    } else {
      throw new Error(result.message || "Server Error");
    }
  } catch (error) {
    console.error("PHP Submission Error:", error);
    const errorMessage =
      error instanceof Error
        ? error.message
        : "Your request could not be sent. Please try again.";
    return { success: false, error: errorMessage };
  }
};
