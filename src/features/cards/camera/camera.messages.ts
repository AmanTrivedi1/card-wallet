export const CAMERA_MESSAGES = {
  continue: "Continue",
  scanLabel: "Scan with camera",
  title: "scan ",
  accent: "card",
  help: "Show the side with the card number. Keep all four corners inside the frame.",
  horizontal: "Horizontal",
  vertical: "Vertical",
  verticalHelp: "Hold the card upright. Fit all four rows of digits inside the frame.",
  hint: "Hold steady and avoid glare.",
  close: "Close camera",
  torch: "Flashlight",
  shutter: "Read card",
  reading: "Reading card…",
  manual: "Enter manually",
  retry: "Try again",
  settings: "Open settings",
  review: "Check the scanned details and complete any missing fields before saving.",
  permission: {
    title: "Use your camera",
    message:
      "Read the card number, expiry and name on this device. No photo is saved. Enter the CVV yourself.",
  },
  blocked: {
    title: "Camera access needed",
    message: "Allow camera access in your phone settings, then tap Scan again.",
  },
  failed: {
    title: "Couldn’t read card",
    message: "Check that all digits are visible and move away from reflections.",
  },
  unavailable: {
    title: "Camera unavailable",
    message: "Close other apps using the camera and try again.",
  },
} as const;
