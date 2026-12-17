import { useEffect, useRef } from 'react';

// Swipeable island cards. The card in the middle is the selected island,
// and tapping an island on the map scrolls its card into the middle.
export default function IslandCards({ islands, selected, onSelect, onVisit }) {
  const row = useRef();
  const fromScroll = useRef(false);

  useEffect(() => {
    const el = row.current;
    let t;
    const onScroll = () => {
      clearTimeout(t);
      t = setTimeout(() => {
        const mid = el.scrollLeft + el.clientWidth / 2;
        let best, bd = Infinity;
        for (const c of el.children) {
          const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid);
          if (d < bd) { bd = d; best = c; }
        }
        if (best && best.dataset.id !== selected) { fromScroll.current = true; onSelect(best.dataset.id); }
      }, 90);
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => { el.removeEventListener('scroll', onScroll); clearTimeout(t); };
  }, [selected, onSelect]);

  useEffect(() => {
    if (fromScroll.current) { fromScroll.current = false; return; }
    const card = row.current.querySelector(`[data-id="${selected}"]`);
    if (card) row.current.scrollTo({ left: card.offsetLeft - (row.current.clientWidth - card.offsetWidth) / 2, behavior: 'smooth' });
  }, [selected]);

  return (
    <div className="cards" ref={row}>
      {islands.map(isl => (
        <article key={isl.id} data-id={isl.id} className={`card${isl.id === selected ? ' on' : ''}${isl.open ? '' : ' soon'}`} onClick={() => onSelect(isl.id)}>
          <h2>{isl.name}</h2>
          <p className="tag">{isl.tagline}</p>
          <ul>{isl.facts.map(f => <li key={f}>{f}</li>)}</ul>
          {isl.open ? (
            <button className="go" onClick={e => { e.stopPropagation(); onVisit(isl.id); }}>
              Fly there · {isl.treats.length} treats
            </button>
          ) : (
            <span className="soon-badge">Coming soon</span>
          )}
        </article>
      ))}
    </div>
  );
}
