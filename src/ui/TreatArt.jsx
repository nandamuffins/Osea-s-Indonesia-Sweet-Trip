// Stand-in art until the clay treat renders land on Day 5:
// a soft clay plate in the treat's own two colours.
export default function TreatArt({ colors, big }) {
  const [a, b] = colors;
  return (
    <div className={big ? 'art art-big' : 'art'} aria-hidden="true">
      <div className="plate">
        <div className="blob" style={{ '--a': a, '--b': b }} />
      </div>
    </div>
  );
}
