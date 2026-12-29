import { TextLink } from "./Button";

/** Google's required notice where reCAPTCHA protects a form, in place of its floating badge (hidden in globals.css). */
export function RecaptchaNote() {
  return (
    <>
      Protected by reCAPTCHA. The Google{" "}
      <TextLink look="underlined" href="https://policies.google.com/privacy">
        Privacy Policy
      </TextLink>{" "}
      and{" "}
      <TextLink look="underlined" href="https://policies.google.com/terms">
        Terms of Service
      </TextLink>{" "}
      apply.
    </>
  );
}
