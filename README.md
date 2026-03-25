# Puzzle Slider Captcha

A React component that provides a slider puzzle CAPTCHA for security verification. Users must slide a puzzle piece to match its target position to pass the verification.

![Puzzle Slider Captcha Demo](./demo.gif)

## Features

- 🧩 Interactive slider puzzle verification
- 🎨 Procedurally generated colorful backgrounds (no external images needed)
- 📱 Touch-friendly for mobile devices
- ✅ Visual feedback for success/error states
- 🔄 Refresh button to generate new puzzles
- 🎯 Configurable tolerance for matching
- 🚀 Lightweight with no external dependencies (except React and RizzUI)

## Installation

### Prerequisites

This component requires the following peer dependencies:

```bash
npm install react react-dom rizzui react-icons
# or
pnpm add react react-dom rizzui react-icons
# or
yarn add react react-dom rizzui react-icons
```

### Copy the Component

Copy the `puzzle-slider-captcha.tsx` file to your project's components directory.

## Usage

### Basic Usage

```tsx
import { useState } from "react";
import PuzzleSliderCaptcha from "@/components/ui/puzzle-slider-captcha";

export default function MyForm() {
  const [showCaptcha, setShowCaptcha] = useState(false);
  const [isVerified, setIsVerified] = useState(false);

  const handleSubmit = () => {
    if (!isVerified) {
      setShowCaptcha(true);
      return;
    }
    // Proceed with form submission
  };

  const handleCaptchaSuccess = () => {
    setIsVerified(true);
    // User passed the captcha verification
    console.log("Captcha verified successfully!");
  };

  return (
    <div>
      <button onClick={handleSubmit}>Submit</button>

      <PuzzleSliderCaptcha
        isOpen={showCaptcha}
        onClose={() => setShowCaptcha(false)}
        onSuccess={handleCaptchaSuccess}
      />
    </div>
  );
}
```

### With Form Validation

```tsx
import { useState } from "react";
import { Button } from "rizzui";
import PuzzleSliderCaptcha from "@/components/ui/puzzle-slider-captcha";

export default function ContactForm() {
  const [showCaptcha, setShowCaptcha] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "" });

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Show captcha before final submission
    setShowCaptcha(true);
  };

  const handleVerificationSuccess = async () => {
    // Captcha passed, now submit the form
    try {
      await fetch("/api/contact", {
        method: "POST",
        body: JSON.stringify(formData),
      });
      alert("Form submitted successfully!");
    } catch (error) {
      console.error("Submission failed:", error);
    }
  };

  return (
    <form onSubmit={handleFormSubmit}>
      <input
        type="text"
        placeholder="Name"
        value={formData.name}
        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
      />
      <input
        type="email"
        placeholder="Email"
        value={formData.email}
        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
      />
      <Button type="submit">Submit</Button>

      <PuzzleSliderCaptcha
        isOpen={showCaptcha}
        onClose={() => setShowCaptcha(false)}
        onSuccess={handleVerificationSuccess}
      />
    </form>
  );
}
```

## Props

| Prop        | Type         | Required | Description                                       |
| ----------- | ------------ | -------- | ------------------------------------------------- |
| `isOpen`    | `boolean`    | Yes      | Controls the visibility of the captcha modal      |
| `onClose`   | `() => void` | Yes      | Callback function when the modal is closed        |
| `onSuccess` | `() => void` | Yes      | Callback function when verification is successful |

## Configuration

You can customize the component by modifying the constants at the top of the file:

```tsx
const CANVAS_WIDTH = 320; // Width of the puzzle canvas
const CANVAS_HEIGHT = 180; // Height of the puzzle canvas
const PUZZLE_SIZE = 50; // Size of the puzzle piece
const TOLERANCE = 5; // Pixel tolerance for successful match
```

## How It Works

1. When opened, the component generates a procedural colorful background
2. A puzzle piece is extracted from a random position
3. A dark hole is drawn where the piece was extracted
4. User slides the puzzle piece to match the hole position
5. If within tolerance (default 5px), verification succeeds
6. If not, the slider resets and user can try again

## Styling

The component uses Tailwind CSS classes and can be customized:

- Primary color: `#49a785` (green)
- Hover/active color: `#3d8c70`
- Success: `green-500`
- Error: `red-500`

To change the theme colors, modify the color classes in the component.

## Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge
- Mobile browsers (iOS Safari, Chrome for Android)

## Dependencies

- React 18+
- RizzUI (for Modal, Button, Text, Title components)
- react-icons (for PiArrowsLeftRight, PiCheck, PiX, PiArrowClockwise)
- Tailwind CSS

## License

MIT License - feel free to use in personal and commercial projects.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Changelog

### v1.0.0

- Initial release
- Procedural background generation
- Touch support
- Success/error animations
