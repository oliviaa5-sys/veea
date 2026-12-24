// The left hand comes in two versions, drawn to the same size and position:
// "outline" is bold thick and thin lines with no shading, "shaded" is black and white steel.
const LEFT_HAND: "outline" | "shaded" = "outline";

/**
 * The picture in the hero: a robot hand and a human hand reaching for each other, in black and white.
 * A faint trace at rest. Hovering the section brings it up and the hands close the gap.
 * All of it is CSS: visibility, tilt, zoom and position are settings at the top of home.css.
 *
 * To change the right hand, replace public/hero/human.webp with another transparent image of the same shape (2250 x 863).
 */
export default function HeroHands() {
  return (
    <div className="fresco" role="img" aria-label="A robot hand and a human hand reaching toward each other, after Michelangelo's Creation of Adam">
      <div className="fresco-art">
        <img className="fresco-robot" src={`/hero/robot-${LEFT_HAND}.webp`} alt="" decoding="async" />
        <img className="fresco-human" src="/hero/human.webp" alt="" decoding="async" />
      </div>
    </div>
  );
}
