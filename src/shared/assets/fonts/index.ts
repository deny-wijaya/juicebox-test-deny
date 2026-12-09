import localFont from "next/font/local";

/** Display font: headings, prompts and walkthrough copy. */
export const bagoss = localFont({
  src: "./BagossTRIALVF.ttf",
  variable: "--font-bagoss",
  display: "swap",
  weight: "100 900",
});

/** Body font: buttons, inputs and captions. */
export const sohne = localFont({
  src: "./Sohne-Buch.otf",
  variable: "--font-sohne",
  display: "swap",
  weight: "400",
});
