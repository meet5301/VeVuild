export default function CtaBand({ id, kicker, title, description, action }) {
  return (
    <section className="cta-band" aria-labelledby={id}>
      <div className="wrap cta-inner reveal">
        <div>
          <p className="kicker">{kicker}</p>
          <h2 id={id}>{title}</h2>
          <p>{description}</p>
        </div>
        <a className="btn" href={action.href}>
          {action.label}
        </a>
      </div>
    </section>
  );
}
