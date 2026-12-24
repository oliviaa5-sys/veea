/**
 * The picture in the hero: a robot hand and a human hand reaching for each other, in black and white.
 * A faint trace at rest. Hovering the section brings it up and the hands close the gap.
 * All of it is CSS: visibility, tilt, zoom and position are settings at the top of home.css.
 *
 * To change a hand, replace its file in public/hero with another transparent image of the same shape.
 */
export default function HeroHands() {
  return (
    <div className="fresco" role="img" aria-label="A robot hand and a human hand reaching toward each other, after Michelangelo's Creation of Adam">
      <div className="fresco-art">
        <img className="fresco-robot" src="/hero/robot-outline.webp" alt="" decoding="async" />
        <img className="fresco-human" src="/hero/human.webp" alt="" decoding="async" />
      </div>
    </div>
  );
}
