import TreatArt from './TreatArt.jsx';

export default function TreatCards({ island, treats, onOpen }) {
  return (
    <div className="cards treats">
      {island.treats.map(id => {
        const t = treats[id];
        return (
          <article key={id} className="card treat" onClick={() => onOpen(id)}>
            <TreatArt colors={t.colors} />
            <h2>{t.name}</h2>
            <p className="tag">{t.story}</p>
            <button className={t.model ? "go alt" : "go"} onClick={e => { e.stopPropagation(); onOpen(id); }}>
              {t.model ? "Spin it in 3D" : "Find a recipe"}
            </button>
          </article>
        );
      })}
    </div>
  );
}
