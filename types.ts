export interface PuzzleSliderCaptchaProps {
  /**
   * Controls the visibility of the captcha modal
   */
  isOpen: boolean;

  /**
   * Callback function when the modal is closed (via X button or clicking outside)
   */
  onClose: () => void;

  /**
   * Callback function when user successfully completes the puzzle verification
   */
  onSuccess: () => void;
}

export type CaptchaStatus = "idle" | "success" | "error";
