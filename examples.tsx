"use client";

import { useState } from "react";
import { Button, Text, Title } from "rizzui";
import { PuzzleSliderCaptcha } from "./";

/**
 * Example 1: Basic Usage
 * Simple implementation showing captcha before form submission
 */
export function BasicExample() {
  const [showCaptcha, setShowCaptcha] = useState(false);
  const [isVerified, setIsVerified] = useState(false);

  const handleSubmitClick = () => {
    if (isVerified) {
      alert("Form submitted successfully!");
      return;
    }
    setShowCaptcha(true);
  };

  const handleCaptchaSuccess = () => {
    setIsVerified(true);
    alert("Verification successful! You can now submit the form.");
  };

  return (
    <div className="space-y-4 p-4">
      <Title as="h3">Basic Example</Title>
      <Text>Status: {isVerified ? "✅ Verified" : "❌ Not verified"}</Text>

      <Button onClick={handleSubmitClick}>
        {isVerified ? "Submit Form" : "Verify to Continue"}
      </Button>

      <PuzzleSliderCaptcha
        isOpen={showCaptcha}
        onClose={() => setShowCaptcha(false)}
        onSuccess={handleCaptchaSuccess}
      />
    </div>
  );
}

/**
 * Example 2: Form Protection
 * Using captcha to protect a contact form
 */
export function FormProtectionExample() {
  const [showCaptcha, setShowCaptcha] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Validate form first
    if (!formData.name || !formData.email || !formData.message) {
      alert("Please fill in all fields");
      return;
    }
    // Show captcha
    setShowCaptcha(true);
  };

  const handleCaptchaSuccess = async () => {
    setIsSubmitting(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));
      alert("Message sent successfully!");
      setFormData({ name: "", email: "", message: "" });
    } catch (error) {
      alert("Failed to send message");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md p-4">
      <Title as="h3" className="mb-4">
        Contact Form
      </Title>

      <form onSubmit={handleFormSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium">Name</label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="mt-1 w-full rounded border p-2"
            placeholder="Your name"
          />
        </div>

        <div>
          <label className="block text-sm font-medium">Email</label>
          <input
            type="email"
            value={formData.email}
            onChange={(e) =>
              setFormData({ ...formData, email: e.target.value })
            }
            className="mt-1 w-full rounded border p-2"
            placeholder="your@email.com"
          />
        </div>

        <div>
          <label className="block text-sm font-medium">Message</label>
          <textarea
            value={formData.message}
            onChange={(e) =>
              setFormData({ ...formData, message: e.target.value })
            }
            className="mt-1 w-full rounded border p-2"
            rows={4}
            placeholder="Your message..."
          />
        </div>

        <Button type="submit" disabled={isSubmitting} className="w-full">
          {isSubmitting ? "Sending..." : "Send Message"}
        </Button>
      </form>

      <PuzzleSliderCaptcha
        isOpen={showCaptcha}
        onClose={() => setShowCaptcha(false)}
        onSuccess={handleCaptchaSuccess}
      />
    </div>
  );
}

/**
 * Example 3: Login Protection
 * Using captcha to protect login after failed attempts
 */
export function LoginProtectionExample() {
  const [showCaptcha, setShowCaptcha] = useState(false);
  const [captchaVerified, setCaptchaVerified] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [credentials, setCredentials] = useState({
    username: "",
    password: "",
  });

  const MAX_ATTEMPTS_BEFORE_CAPTCHA = 2;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();

    // If too many failed attempts and captcha not verified, show captcha
    if (failedAttempts >= MAX_ATTEMPTS_BEFORE_CAPTCHA && !captchaVerified) {
      setShowCaptcha(true);
      return;
    }

    // Simulate login check (always fails in this example)
    const isValidLogin =
      credentials.username === "admin" && credentials.password === "password";

    if (isValidLogin) {
      alert("Login successful!");
      setFailedAttempts(0);
      setCaptchaVerified(false);
    } else {
      setFailedAttempts((prev) => prev + 1);
      setCaptchaVerified(false);
      alert(
        `Invalid credentials. Attempts: ${failedAttempts + 1}/${MAX_ATTEMPTS_BEFORE_CAPTCHA} before captcha required.`,
      );
    }
  };

  const handleCaptchaSuccess = () => {
    setCaptchaVerified(true);
    alert("Captcha verified! You can now try to login.");
  };

  return (
    <div className="mx-auto max-w-sm p-4">
      <Title as="h3" className="mb-4">
        Login
      </Title>

      {failedAttempts >= MAX_ATTEMPTS_BEFORE_CAPTCHA && (
        <div className="mb-4 rounded bg-yellow-50 p-3 text-yellow-800">
          Too many failed attempts. Please verify you are human.
        </div>
      )}

      <form onSubmit={handleLogin} className="space-y-4">
        <div>
          <label className="block text-sm font-medium">Username</label>
          <input
            type="text"
            value={credentials.username}
            onChange={(e) =>
              setCredentials({ ...credentials, username: e.target.value })
            }
            className="mt-1 w-full rounded border p-2"
            placeholder="Username"
          />
        </div>

        <div>
          <label className="block text-sm font-medium">Password</label>
          <input
            type="password"
            value={credentials.password}
            onChange={(e) =>
              setCredentials({ ...credentials, password: e.target.value })
            }
            className="mt-1 w-full rounded border p-2"
            placeholder="Password"
          />
        </div>

        <Button type="submit" className="w-full">
          {failedAttempts >= MAX_ATTEMPTS_BEFORE_CAPTCHA && !captchaVerified
            ? "Verify & Login"
            : "Login"}
        </Button>
      </form>

      <Text className="mt-4 text-xs text-gray-500">
        {'Hint: Try "admin" / "password" to login successfully'}
      </Text>

      <PuzzleSliderCaptcha
        isOpen={showCaptcha}
        onClose={() => setShowCaptcha(false)}
        onSuccess={handleCaptchaSuccess}
      />
    </div>
  );
}
